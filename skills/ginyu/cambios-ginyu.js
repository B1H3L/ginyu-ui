const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { REPO, MAXIMO_URL, haySesionGh, quien, publicarPullRequest } = require('./iconos-nuevos.js');

const RAW = 'https://raw.githubusercontent.com/' + REPO + '/main/';
const CDN = 'https://cdn.jsdelivr.net/gh/' + REPO + '@v';
const MAXIMO_CAMBIOS = 30;
const MAXIMO_LINEAS = 200;
const MAXIMO_LINEA = 600;
const MAXIMO_TEXTO = 40000;
const MAXIMO_COMPONENTES = 5;
const MAXIMO_CSS = 8000;
const INDICE_CSS = 'src/css/index.txt';
const COMPONENTES_MD = 'skills/ginyu/componentes.md';
const NUEVOS_MD = 'skills/ginyu/componentes/nuevos.md';
const ENCABEZADO_NUEVOS = '# Componentes nuevos\n\nComponentes agregados por propuestas. Clases con prefijo `gyu-`; índice general en `../componentes.md`.\n';
const RUTA_SRC = /^src\/(css\/_[a-z0-9-]+\.css|js\/ginyu\.js)$/;
const OMITIDAS = new Set(['node_modules', 'vendor', '.git']);
const MAXIMO_ARCHIVO = 2 * 1024 * 1024;
const AJENO = /https?:\/\/(?!(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\b)\S+|[\w.+-]+@[\w-]+\.[\w.-]+|\b[A-Za-z]:\\|\/Users\/|\/home\//;

class ErrorPropuesta extends Error {}

function lineas(texto) {
  const l = texto.replace(/\r\n/g, '\n').split('\n');
  if (/^\/\*! Ginyu UI v[\d.]+ \*\/$/.test(l[0])) l.shift();
  if (l.length && l[l.length - 1] === '') l.pop();
  return l;
}

// Las copias se reconocen por lo que definen, no por su nombre: cada proyecto puede llamarlas como quiera.
function clasificar(nombre, texto) {
  const extension = path.extname(nombre).toLowerCase();
  const css = extension === '.css' && /--gyu-alto-(input|control)\s*:/.test(texto) && /\.gyu-btn-solid\s*[,{:]/.test(texto);
  const js = extension === '.js' && /\.fn\.gyuSeleccion\s*=\s*function/.test(texto);
  if (!css && !js) return null;
  const tipo = css ? 'css' : 'js';
  const min = /\.min\./i.test(path.basename(nombre)) || texto.split('\n').length < 20;
  return { tipo, min, canonico: 'ginyu' + (min ? '.min.' : '.') + tipo };
}

function buscarCopias(carpeta) {
  const halladas = [];
  const pendientes = [carpeta];
  while (pendientes.length) {
    const actual = pendientes.pop();
    for (const e of fs.readdirSync(actual, { withFileTypes: true })) {
      const ruta = path.join(actual, e.name);
      if (e.isDirectory()) {
        if (!OMITIDAS.has(e.name)) pendientes.push(ruta);
      } else if (e.isFile() && /\.(css|js)$/i.test(e.name) && fs.statSync(ruta).size <= MAXIMO_ARCHIVO) {
        const copia = clasificar(e.name, fs.readFileSync(ruta, 'utf8'));
        if (copia) halladas.push({ ruta, tipo: copia.tipo, min: copia.min });
      }
    }
  }
  return halladas.sort((a, b) => a.ruta.localeCompare(b.ruta));
}

async function descargar(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status + ' ' + url);
  return r.text();
}

function porVersion(a, b) {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return y[i] - x[i];
  return 0;
}

function distancia(a, b) {
  const cuenta = new Map();
  for (const l of a) cuenta.set(l, (cuenta.get(l) || 0) + 1);
  let comunes = 0;
  for (const l of b) {
    const n = cuenta.get(l);
    if (n) { comunes++; cuenta.set(l, n - 1); }
  }
  return a.length + b.length - 2 * comunes;
}

function diferencias(a, b) {
  let ini = 0;
  while (ini < a.length && ini < b.length && a[ini] === b[ini]) ini++;
  let fa = a.length;
  let fb = b.length;
  while (fa > ini && fb > ini && a[fa - 1] === b[fb - 1]) { fa--; fb--; }
  const n = fa - ini;
  const m = fb - ini;
  if (!n && !m) return [];
  if ((n + 1) * (m + 1) > 40e6) return null;

  const ancho = m + 1;
  const t = new Uint16Array((n + 1) * ancho);
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      t[i * ancho + j] = a[ini + i] === b[ini + j]
        ? t[(i + 1) * ancho + j + 1] + 1
        : Math.max(t[(i + 1) * ancho + j], t[i * ancho + j + 1]);
    }
  }

  const hunks = [];
  let actual = null;
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[ini + i] === b[ini + j]) {
      if (actual) { hunks.push(actual); actual = null; }
      i++;
      j++;
      continue;
    }
    if (!actual) actual = { a0: ini + i, b0: ini + j };
    if (j < m && (i === n || t[i * ancho + j + 1] >= t[(i + 1) * ancho + j])) j++;
    else i++;
    actual.a1 = ini + i;
    actual.b1 = ini + j;
  }
  if (actual) hunks.push(actual);
  return hunks;
}

function agrupar(hunks, contexto) {
  const grupos = [];
  for (const h of hunks) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && h.a0 - ultimo.a1 <= 2 * contexto) {
      ultimo.a1 = h.a1;
      ultimo.b1 = h.b1;
    } else {
      grupos.push({ ...h });
    }
  }
  return grupos;
}

function ubicar(archivos, bloque) {
  const donde = [];
  for (const [ruta, ls] of Object.entries(archivos)) {
    for (let i = 0; i + bloque.length <= ls.length; i++) {
      let igual = true;
      for (let k = 0; k < bloque.length; k++) {
        if (ls[i + k] !== bloque[k]) { igual = false; break; }
      }
      if (igual) donde.push({ ruta, indice: i });
    }
  }
  return donde;
}

function formatoDiff(cambio) {
  const { antes, despues } = cambio;
  let ini = 0;
  while (ini < antes.length && ini < despues.length && antes[ini] === despues[ini]) ini++;
  let fin = 0;
  while (fin < antes.length - ini && fin < despues.length - ini && antes[antes.length - 1 - fin] === despues[despues.length - 1 - fin]) fin++;
  return [].concat(
    antes.slice(0, ini).map(l => '  ' + l),
    antes.slice(ini, antes.length - fin).map(l => '- ' + l),
    despues.slice(ini, despues.length - fin).map(l => '+ ' + l),
    antes.slice(antes.length - fin).map(l => '  ' + l)
  );
}

function ubicarCambios(copia, base, principal) {
  const hunks = diferencias(base, copia);
  if (!hunks) throw new ErrorPropuesta('La copia cambió demasiado para compararla.');
  const grupos = agrupar(hunks, 3);
  const cambios = [];
  const noAplican = [];

  grupos.forEach((h, idx) => {
    const previo = idx ? grupos[idx - 1].a1 : 0;
    const siguiente = idx < grupos.length - 1 ? grupos[idx + 1].a0 : base.length;
    let encontrado = null;
    let motivo = '';

    const bloque = contexto => {
      const ini = Math.max(h.a0 - contexto, previo);
      const fin = Math.min(h.a1 + contexto, siguiente);
      const antes = base.slice(ini, h.a0).concat(base.slice(h.a0, h.a1), base.slice(h.a1, fin));
      const despues = base.slice(ini, h.a0).concat(copia.slice(h.b0, h.b1), base.slice(h.a1, fin));
      return { antes, despues, tope: ini === previo && fin === siguiente };
    };

    for (const contexto of [3, 5, 8, 12]) {
      const { antes, despues, tope } = bloque(contexto);
      const donde = antes.length ? ubicar(principal, antes) : [];
      if (donde.length === 1) {
        encontrado = { archivo: donde[0].ruta, antes, despues };
        break;
      }
      if (donde.length === 0) {
        motivo = ubicar(principal, despues).length
          ? 'Ese cambio ya está en Ginyu.'
          : 'El código de Ginyu cambió desde esa versión y ya no se encuentra donde estaba.';
        break;
      }
      motivo = 'El fragmento aparece en varios lugares de Ginyu.';
      if (tope) break;
    }

    if (!encontrado && motivo.startsWith('El código')) {
      for (const contexto of [2, 1, 0]) {
        const { antes, despues } = bloque(contexto);
        const donde = antes.length ? ubicar(principal, antes) : [];
        if (donde.length === 1) {
          encontrado = { archivo: donde[0].ruta, antes, despues };
          break;
        }
      }
    }

    if (encontrado) cambios.push(encontrado);
    else noAplican.push({ motivo, diff: formatoDiff(bloque(3)) });
  });

  return { cambios, noAplican };
}

// Un componente nuevo solo puede definir sus propias clases: no debe cambiar nada de lo que ya existe.
function revisarComponente(c, falla) {
  if (!c || !/^[a-z][a-z0-9-]{1,30}$/.test(c.nombre)) falla('el nombre del componente va en minúsculas, sin el prefijo gyu-');
  const donde = 'componente ' + c.nombre + ': ';
  const texto = (campo, maximo) => {
    if (typeof c[campo] !== 'string' || !c[campo].trim() || c[campo].length > maximo) falla(donde + campo + ' debe tener hasta ' + maximo + ' caracteres');
    if (c[campo].includes('\`\`\`') || c[campo].includes('<!--') || /<script/i.test(c[campo])) falla(donde + campo + ' no admite bloques de código, comentarios ni scripts');
    return c[campo].replace(/\r\n/g, '\n').trim();
  };
  const uso = texto('uso', 600);
  const ejemplo = texto('ejemplo', 3000);
  if (typeof c.css !== 'string' || !c.css.trim() || c.css.length > MAXIMO_CSS) falla(donde + 'css debe tener hasta ' + MAXIMO_CSS + ' caracteres');
  const css = c.css.replace(/\r\n/g, '\n').trim();
  const limpio = css.replace(/\/\*[\s\S]*?\*\//g, '');
  if (/@import|@font-face|url\s*\(|expression\s*\(|javascript:|<|\\/i.test(limpio)) falla(donde + 'css no admite @import, url(), escapes ni HTML');
  if (limpio.split('{').length !== limpio.split('}').length) falla(donde + 'css tiene llaves sin cerrar');

  const propia = new RegExp('\\.gyu-' + c.nombre + '(?![a-z0-9])');
  for (const m of limpio.matchAll(/([^{};]+)\{/g)) {
    const selector = m[1].trim();
    if (selector.startsWith('@') || /^(from|to|[\d.]+%)(\s*,\s*(from|to|[\d.]+%))*$/.test(selector)) continue;
    for (const parte of selector.split(',')) {
      if (!propia.test(parte)) falla(donde + 'el selector «' + parte.trim() + '» debe incluir .gyu-' + c.nombre);
    }
  }
  return { nombre: c.nombre, uso, ejemplo, css };
}

// Archivos que agregan los componentes nuevos: su CSS, el índice de la librería y su referencia de clases.
// La referencia va en componentes/nuevos.md para que el índice componentes.md no crezca. Si el índice de main aún no
// lo enlaza (estructura anterior), se escribe en componentes.md como antes.
function agregarComponentes(leer, componentes) {
  if (!componentes.length) return {};
  const archivos = {};
  const indice = leer(INDICE_CSS).replace(/\r\n/g, '\n').split('\n').filter(Boolean);
  const normalizar = texto => texto.replace(/\r\n/g, '\n').replace(/\n*$/, '\n');
  const indiceMd = normalizar(leer(COMPONENTES_MD));
  const usaNuevos = indiceMd.includes('componentes/nuevos.md');
  let nuevosMd = null;
  if (usaNuevos) {
    let actual = null;
    try { actual = leer(NUEVOS_MD); } catch (e) { actual = null; }
    nuevosMd = actual ? normalizar(actual) : ENCABEZADO_NUEVOS;
  }
  let referencia = usaNuevos ? nuevosMd : indiceMd;

  for (const c of componentes) {
    const archivo = '_' + c.nombre + '.css';
    const usado = indice.includes(archivo) || new RegExp('gyu-' + c.nombre + '(?![a-z0-9])').test((usaNuevos ? indiceMd : '') + referencia);
    if (usado) throw new ErrorPropuesta('Ginyu ya tiene algo llamado «' + c.nombre + '»: proponlo como cambio o usa otro nombre.');
    const antesDe = indice.indexOf('_utilities.css');
    indice.splice(antesDe < 0 ? indice.length : antesDe, 0, archivo);
    archivos['src/css/' + archivo] = c.css + '\n';
    referencia += '\n## Componente `gyu-' + c.nombre + '`\n\n' + c.uso + '\n\n```html\n' + c.ejemplo + '\n```\n';
  }

  archivos[INDICE_CSS] = indice.join('\n') + '\n';
  archivos[usaNuevos ? NUEVOS_MD : COMPONENTES_MD] = referencia;
  return archivos;
}

function revisarPropuesta(p) {
  const falla = texto => { throw new ErrorPropuesta('Propuesta no válida: ' + texto); };
  if (!p || typeof p !== 'object') falla('no es un objeto');
  if (typeof p.titulo !== 'string' || p.titulo.length < 5 || p.titulo.length > 100 || /[\r\n]/.test(p.titulo)) falla('titulo debe tener de 5 a 100 caracteres en una línea');
  if (typeof p.descripcion !== 'string' || !p.descripcion.trim() || p.descripcion.length > 1500) falla('descripcion debe tener hasta 1500 caracteres');
  const cambios = p.cambios || [];
  const componentes = p.componentes || [];
  if (!Array.isArray(cambios) || cambios.length > MAXIMO_CAMBIOS) falla('cambios debe tener hasta ' + MAXIMO_CAMBIOS + ' elementos');
  if (!Array.isArray(componentes) || componentes.length > MAXIMO_COMPONENTES) falla('componentes debe tener hasta ' + MAXIMO_COMPONENTES + ' elementos');
  if (!cambios.length && !componentes.length) falla('no hay cambios ni componentes');
  if (new Set(componentes.map(c => c && c.nombre)).size !== componentes.length) falla('hay componentes repetidos');

  let total = 0;
  cambios.forEach((c, i) => {
    const donde = 'cambios[' + i + '].';
    if (!c || !RUTA_SRC.test(c.archivo)) falla(donde + 'archivo debe ser un archivo de src/css o src/js/ginyu.js');
    for (const campo of ['antes', 'despues']) {
      const ls = c[campo];
      if (!Array.isArray(ls) || ls.length > MAXIMO_LINEAS || !ls.every(l => typeof l === 'string' && l.length <= MAXIMO_LINEA && !/[\r\n\0]/.test(l))) {
        falla(donde + campo + ' debe ser una lista de hasta ' + MAXIMO_LINEAS + ' líneas de hasta ' + MAXIMO_LINEA + ' caracteres');
      }
      total += ls.join('\n').length;
    }
    if (!c.antes.length) falla(donde + 'antes no puede estar vacío');
    if (c.antes.join('\n') === c.despues.join('\n')) falla(donde + 'no cambia nada');
  });
  if (total > MAXIMO_TEXTO) falla('los cambios son demasiado grandes');

  return {
    titulo: p.titulo.trim(),
    descripcion: p.descripcion.trim(),
    cambios: cambios.map(c => ({ archivo: c.archivo, antes: c.antes, despues: c.despues })),
    componentes: componentes.map(c => revisarComponente(c, falla))
  };
}

function aplicar(contenidos, cambios) {
  const actuales = {};
  const fin = {};
  for (const [ruta, texto] of Object.entries(contenidos)) {
    fin[ruta] = /\r\n/.test(texto) ? '\r\n' : '\n';
    actuales[ruta] = texto.replace(/\r\n/g, '\n').split('\n');
  }

  cambios.forEach((c, i) => {
    if (!actuales[c.archivo]) throw new ErrorPropuesta('Falta el archivo ' + c.archivo + '.');
    const donde = ubicar({ [c.archivo]: actuales[c.archivo] }, c.antes);
    if (donde.length !== 1) {
      throw new ErrorPropuesta('El cambio ' + (i + 1) + ' no se puede aplicar a ' + c.archivo + ': ' + (donde.length ? 'el fragmento aparece en varios lugares.' : 'el fragmento ya no está en Ginyu.'));
    }
    actuales[c.archivo].splice(donde[0].indice, c.antes.length, ...c.despues);
  });

  const resultado = {};
  for (const ruta of new Set(cambios.map(c => c.archivo))) resultado[ruta] = actuales[ruta].join(fin[ruta]);
  return resultado;
}

async function archivosPrincipal(rutas) {
  const lista = rutas || [];
  if (!rutas) {
    const indice = await descargar(RAW + 'src/css/index.txt');
    for (const f of indice.split(/\r?\n/).map(l => l.trim()).filter(Boolean)) lista.push('src/css/' + f);
    lista.push('src/js/ginyu.js');
  }
  const contenidos = {};
  await Promise.all(lista.map(async ruta => { contenidos[ruta] = await descargar(RAW + ruta); }));
  return contenidos;
}

async function detectarBase(nombre, copia) {
  const publicado = JSON.parse(await descargar('https://data.jsdelivr.com/v1/packages/gh/' + REPO));
  // La lista de jsDelivr puede tardar en ver una versión recién publicada: se suma la del repositorio.
  const delRepo = (await descargar(RAW + 'skills/ginyu/VERSION')).trim();
  const versiones = [...new Set(publicado.versions.map(v => v.version).concat(delRepo))].sort(porVersion);
  const candidatas = [];
  let siguiente = 0;
  const trabajar = async () => {
    while (siguiente < versiones.length) {
      const version = versiones[siguiente++];
      try {
        candidatas.push({ version, lineas: lineas(await descargar(CDN + version + '/dist/' + nombre)) });
      } catch (e) {
        // versión sin ese archivo
      }
    }
  };
  await Promise.all([1, 2, 3, 4, 5, 6].map(trabajar));
  if (!candidatas.length) throw new Error('No se pudieron descargar las versiones publicadas.');
  const ultima = versiones[0];

  // Solo es «igual» si el texto coincide: contar líneas no ve las que cambiaron de sitio.
  const exacto = copia.join('\n');
  candidatas.forEach(c => { c.distancia = c.lineas.join('\n') === exacto ? 0 : Math.max(1, distancia(copia, c.lineas)); });
  candidatas.sort((x, y) => x.distancia - y.distancia || porVersion(x.version, y.version));
  if (!candidatas[0].distancia) {
    return { ultima, version: candidatas[0].version, lineas: candidatas[0].lineas, iguales: candidatas.filter(c => !c.distancia).map(c => c.version) };
  }

  const finalistas = candidatas.slice(0, 6);
  for (const c of finalistas) {
    const hunks = diferencias(c.lineas, copia);
    c.tamano = hunks ? hunks.reduce((suma, h) => suma + (h.a1 - h.a0) + (h.b1 - h.b0), 0) : Infinity;
  }
  finalistas.sort((x, y) => x.tamano - y.tamano || porVersion(x.version, y.version));
  const mejor = finalistas[0];
  return { ultima, version: mejor.version, lineas: mejor.lineas, iguales: [mejor.version] };
}

async function revisar(rutas) {
  const salida = [];
  let principal = null;
  let id = 0;

  for (const ruta of rutas) {
    const texto = fs.readFileSync(ruta, 'utf8');
    const clase = clasificar(ruta, texto);
    if (!clase) {
      salida.push({ copia: ruta, nota: 'No parece una copia de Ginyu (.css o .js).' });
      continue;
    }

    const { tipo } = clase;
    const copia = lineas(texto);
    const base = await detectarBase(clase.canonico, copia);

    if (copia.join('\n') === base.lineas.join('\n')) {
      salida.push({ copia: ruta, igual: true, versiones: base.iguales, ultima: base.ultima, alDia: base.iguales.includes(base.ultima) });
      continue;
    }

    if (clase.min) {
      salida.push({ copia: ruta, ultima: base.ultima, nota: 'Copia minificada con cambios: no se puede ubicar en src/. Si hay una copia sin minificar, usarla; si no, describir el cambio con el usuario.' });
      continue;
    }

    if (!principal) {
      const contenidos = await archivosPrincipal();
      principal = {};
      for (const [r, t] of Object.entries(contenidos)) principal[r] = t.replace(/\r\n/g, '\n').split('\n');
    }
    const propios = {};
    for (const [r, ls] of Object.entries(principal)) if (tipo === 'js' ? r.endsWith('.js') : r.endsWith('.css')) propios[r] = ls;

    const { cambios, noAplican } = ubicarCambios(copia, base.lineas, propios);
    salida.push({
      copia: ruta,
      version: base.version,
      ultima: base.ultima,
      cambios: cambios.map(c => ({
        id: ++id,
        archivo: c.archivo,
        antes: c.antes,
        despues: c.despues,
        diff: formatoDiff(c),
        avisos: c.despues.filter(l => !c.antes.includes(l) && AJENO.test(l))
      })),
      noAplican
    });
  }
  return salida;
}

// Reemplaza copias atrasadas por la última versión publicada. Nunca toca una con cambios propios.
async function actualizar(rutas, soloProbar) {
  const resultados = [];
  for (const ruta of rutas) {
    const texto = fs.readFileSync(ruta, 'utf8');
    const clase = clasificar(ruta, texto);
    if (!clase) {
      resultados.push(ruta + ': no parece una copia de Ginyu; no se toca.');
      continue;
    }
    const copia = lineas(texto);
    const base = await detectarBase(clase.canonico, copia);
    if (copia.join('\n') !== base.lineas.join('\n')) {
      resultados.push(ruta + ': tiene cambios propios; no se sobrescribe.');
      continue;
    }
    if (base.iguales.includes(base.ultima)) {
      resultados.push(ruta + ': ya está al día (' + base.ultima + ').');
      continue;
    }
    const nuevo = await descargar(CDN + base.ultima + '/dist/' + clase.canonico);
    const comprobado = clasificar(ruta, nuevo);
    if (!comprobado || comprobado.tipo !== clase.tipo) throw new Error('La descarga de ' + clase.canonico + ' no es la esperada.');
    if (!soloProbar) fs.writeFileSync(ruta, /\r\n/.test(texto) ? nuevo.replace(/\r?\n/g, '\r\n') : nuevo);
    resultados.push(ruta + ': ' + (soloProbar ? 'se actualizaría' : 'actualizado') + ' de ' + base.version + ' a ' + base.ultima + '.');
  }
  return resultados;
}

function cuerpoPropuesta(p) {
  const componentes = p.componentes || [];
  const archivos = [...new Set(p.cambios.map(c => c.archivo).concat(componentes.map(c => 'src/css/_' + c.nombre + '.css')))].map(a => '`' + a + '`').join(', ');
  const diff = p.cambios.map(c => '// ' + c.archivo + '\n' + formatoDiff(c).join('\n'))
    .concat(componentes.map(c => '// componente nuevo: src/css/_' + c.nombre + '.css\n' + c.css.split('\n').map(l => '+ ' + l).join('\n')))
    .join('\n\n');
  return p.descripcion + '\n\nArchivos: ' + archivos + '.\n\n' +
    'Propuesto desde un proyecto que usa Ginyu. Los cambios están en `src/`; `dist/` se regenera con `npm run build` al publicar.\n\n' +
    '```diff\n' + diff + '\n```\n';
}

function nombreRama(titulo) {
  return titulo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/, '') || 'cambio';
}

async function proponer(archivo, soloProbar, directo) {
  const propuesta = revisarPropuesta(JSON.parse(fs.readFileSync(archivo, 'utf8')));
  const titulo = '[mejora] ' + propuesta.titulo;
  const cuerpo = cuerpoPropuesta(propuesta);
  const rutas = [...new Set(propuesta.cambios.map(c => c.archivo))];

  const armar = leer => {
    const contenidos = {};
    for (const ruta of rutas) contenidos[ruta] = leer(ruta);
    return Object.assign(aplicar(contenidos, propuesta.cambios), agregarComponentes(leer, propuesta.componentes));
  };
  // Comprobar contra main antes de publicar nada.
  const actuales = await archivosPrincipal(rutas.concat(propuesta.componentes.length ? [INDICE_CSS, COMPONENTES_MD] : []));
  if (propuesta.componentes.length) actuales[NUEVOS_MD] = await descargar(RAW + NUEVOS_MD).catch(() => null);
  armar(ruta => actuales[ruta]);
  const publicacion = {
    titulo,
    prefijo: 'mejoras',
    cuerpo,
    directo,
    preparar: leer => ({ archivos: armar(leer), nombre: nombreRama(propuesta.titulo) })
  };

  if (soloProbar) {
    console.log('Los cambios se aplican a la versión actual de Ginyu.\n\n' + titulo + '\n\n' + cuerpo);
    return;
  }

  if (directo) {
    console.log('Aplicado en main, sin publicar versión: ' + await publicarPullRequest(publicacion));
    return;
  }

  const temporal = path.join(os.tmpdir(), 'ginyu-mejora-' + Date.now() + '.md');
  fs.writeFileSync(temporal, cuerpo);

  if (haySesionGh()) {
    try {
      const url = await publicarPullRequest(publicacion);
      fs.unlinkSync(temporal);
      console.log('Pull request creado: ' + url);
      return;
    } catch (e) {
      if (e instanceof ErrorPropuesta) throw e;
      console.log('No se pudo crear el pull request. Se intenta enviar como issue.');
    }
    try {
      const url = execFileSync('gh', ['issue', 'create', '--repo', REPO, '--title', titulo, '--body-file', temporal], { encoding: 'utf8' }).trim();
      fs.unlinkSync(temporal);
      console.log('Issue creado: ' + url);
      return;
    } catch (e) {
      console.log('No se pudo enviar con gh. Usa el enlace.');
    }
  }

  const base = 'https://github.com/' + REPO + '/issues/new?title=' + encodeURIComponent(titulo);
  const completa = base + '&body=' + encodeURIComponent(cuerpo);

  if (completa.length <= MAXIMO_URL) {
    fs.unlinkSync(temporal);
    console.log('Abre este enlace y pulsa «Submit new issue» (o «Create»):\n' + completa);
  } else {
    console.log('La propuesta no cabe en el enlace. Abre este enlace, pega en la descripción el contenido de ' + temporal + ' y envíala:\n' + base);
  }
}

async function principal() {
  const [accion, ...resto] = process.argv.slice(2);
  const soloProbar = resto.includes('--probar');
  const directo = resto.includes('--directo');
  const archivos = resto.filter(a => a !== '--probar' && a !== '--directo');

  if (accion === 'quien') {
    console.log(JSON.stringify(haySesionGh() ? { sesion: true, propietario: quien() } : { sesion: false, propietario: false }));
  } else if (accion === 'buscar' && archivos.length === 1) {
    console.log(JSON.stringify(buscarCopias(archivos[0]), null, 2));
  } else if (accion === 'revisar' && archivos.length) {
    console.log(JSON.stringify(await revisar(archivos), null, 2));
  } else if (accion === 'actualizar' && archivos.length) {
    console.log((await actualizar(archivos, soloProbar)).join('\n'));
  } else if (accion === 'proponer' && archivos.length === 1) {
    await proponer(archivos[0], soloProbar, directo);
  } else {
    console.error('Uso:\n  node cambios-ginyu.js buscar <carpeta del proyecto>\n  node cambios-ginyu.js revisar <copia.css> [copia.js ...]\n  node cambios-ginyu.js proponer <propuesta.json> [--probar | --directo]\n  node cambios-ginyu.js actualizar <copia.css> [copia.js ...] [--probar]\n  node cambios-ginyu.js quien');
    process.exitCode = 1;
  }
}

module.exports = { revisarComponente, agregarComponentes, clasificar, buscarCopias, lineas, distancia, diferencias, agrupar, ubicarCambios, formatoDiff, revisarPropuesta, aplicar, cuerpoPropuesta, nombreRama };

if (require.main === module) {
  principal().catch(e => {
    console.error(e instanceof ErrorPropuesta ? e.message : 'Error: ' + e.message);
    process.exitCode = 1;
  });
}
