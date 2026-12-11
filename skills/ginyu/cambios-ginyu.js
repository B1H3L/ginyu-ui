const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { REPO, MAXIMO_URL, haySesionGh, publicarPullRequest } = require('./iconos-nuevos.js');

const RAW = 'https://raw.githubusercontent.com/' + REPO + '/main/';
const CDN = 'https://cdn.jsdelivr.net/gh/' + REPO + '@v';
const MAXIMO_CAMBIOS = 30;
const MAXIMO_LINEAS = 200;
const MAXIMO_LINEA = 600;
const MAXIMO_TEXTO = 40000;
const RUTA_SRC = /^src\/(css\/_[a-z0-9-]+\.css|js\/ginyu\.js)$/;
const COPIAS = { 'ginyu.css': 'css', 'ginyu.js': 'js', 'ginyu.min.css': 'css', 'ginyu.min.js': 'js' };
const AJENO = /https?:\/\/(?!(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\b)\S+|[\w.+-]+@[\w-]+\.[\w.-]+|\b[A-Za-z]:\\|\/Users\/|\/home\//;

class ErrorPropuesta extends Error {}

function lineas(texto) {
  const l = texto.replace(/\r\n/g, '\n').split('\n');
  if (/^\/\*! Ginyu UI v[\d.]+ \*\/$/.test(l[0])) l.shift();
  if (l.length && l[l.length - 1] === '') l.pop();
  return l;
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

function revisarPropuesta(p) {
  const falla = texto => { throw new ErrorPropuesta('Propuesta no válida: ' + texto); };
  if (!p || typeof p !== 'object') falla('no es un objeto');
  if (typeof p.titulo !== 'string' || p.titulo.length < 5 || p.titulo.length > 100 || /[\r\n]/.test(p.titulo)) falla('titulo debe tener de 5 a 100 caracteres en una línea');
  if (typeof p.descripcion !== 'string' || !p.descripcion.trim() || p.descripcion.length > 1500) falla('descripcion debe tener hasta 1500 caracteres');
  if (!Array.isArray(p.cambios) || !p.cambios.length || p.cambios.length > MAXIMO_CAMBIOS) falla('cambios debe tener de 1 a ' + MAXIMO_CAMBIOS + ' elementos');

  let total = 0;
  p.cambios.forEach((c, i) => {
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

  return { titulo: p.titulo.trim(), descripcion: p.descripcion.trim(), cambios: p.cambios.map(c => ({ archivo: c.archivo, antes: c.antes, despues: c.despues })) };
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
  const versiones = publicado.versions.map(v => v.version).sort(porVersion);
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

  candidatas.forEach(c => { c.distancia = distancia(copia, c.lineas); });
  candidatas.sort((x, y) => x.distancia - y.distancia || porVersion(x.version, y.version));
  if (!candidatas[0].distancia) {
    return { version: candidatas[0].version, lineas: candidatas[0].lineas, iguales: candidatas.filter(c => !c.distancia).map(c => c.version) };
  }

  const finalistas = candidatas.slice(0, 6);
  for (const c of finalistas) {
    const hunks = diferencias(c.lineas, copia);
    c.tamano = hunks ? hunks.reduce((suma, h) => suma + (h.a1 - h.a0) + (h.b1 - h.b0), 0) : Infinity;
  }
  finalistas.sort((x, y) => x.tamano - y.tamano || porVersion(x.version, y.version));
  const mejor = finalistas[0];
  return { version: mejor.version, lineas: mejor.lineas, iguales: [mejor.version] };
}

async function revisar(rutas) {
  const salida = [];
  let principal = null;
  let id = 0;

  for (const ruta of rutas) {
    const nombre = path.basename(ruta);
    const tipo = COPIAS[nombre];
    if (!tipo) {
      salida.push({ copia: ruta, nota: 'Nombre no reconocido: se esperaba ginyu.css, ginyu.js, ginyu.min.css o ginyu.min.js.' });
      continue;
    }

    const copia = lineas(fs.readFileSync(ruta, 'utf8'));
    const base = await detectarBase(nombre, copia);

    if (!distancia(copia, base.lineas)) {
      salida.push({ copia: ruta, igual: true, versiones: base.iguales });
      continue;
    }

    if (/\.min\./.test(nombre)) {
      salida.push({ copia: ruta, version: base.version, nota: 'Copia minificada con cambios: no se puede ubicar en src/. Si hay una copia sin minificar (ginyu.css o ginyu.js), usarla; si no, describir el cambio con el usuario.' });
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

function cuerpoPropuesta(p) {
  const archivos = [...new Set(p.cambios.map(c => c.archivo))].map(a => '`' + a + '`').join(', ');
  const diff = p.cambios.map(c => '// ' + c.archivo + '\n' + formatoDiff(c).join('\n')).join('\n\n');
  return p.descripcion + '\n\nArchivos: ' + archivos + '.\n\n' +
    'Propuesto desde un proyecto que usa una copia de Ginyu con cambios. Los cambios están en `src/`; `dist/` se regenera con `npm run build` al publicar.\n\n' +
    '```diff\n' + diff + '\n```\n';
}

function nombreRama(titulo) {
  return titulo.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30).replace(/-+$/, '') || 'cambio';
}

async function proponer(archivo, soloProbar) {
  const propuesta = revisarPropuesta(JSON.parse(fs.readFileSync(archivo, 'utf8')));
  const titulo = '[mejora] ' + propuesta.titulo;
  const cuerpo = cuerpoPropuesta(propuesta);
  const rutas = [...new Set(propuesta.cambios.map(c => c.archivo))];

  aplicar(await archivosPrincipal(rutas), propuesta.cambios);

  if (soloProbar) {
    console.log('Los cambios se aplican a la versión actual de Ginyu.\n\n' + titulo + '\n\n' + cuerpo);
    return;
  }

  const temporal = path.join(os.tmpdir(), 'ginyu-mejora-' + Date.now() + '.md');
  fs.writeFileSync(temporal, cuerpo);

  if (haySesionGh()) {
    try {
      const url = await publicarPullRequest({
        titulo,
        prefijo: 'mejoras',
        cuerpo,
        preparar: leer => {
          const contenidos = {};
          for (const ruta of rutas) contenidos[ruta] = leer(ruta);
          return { archivos: aplicar(contenidos, propuesta.cambios), nombre: nombreRama(propuesta.titulo) };
        }
      });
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
  const archivos = resto.filter(a => a !== '--probar');

  if (accion === 'revisar' && archivos.length) {
    console.log(JSON.stringify(await revisar(archivos), null, 2));
  } else if (accion === 'proponer' && archivos.length === 1) {
    await proponer(archivos[0], soloProbar);
  } else {
    console.error('Uso:\n  node cambios-ginyu.js revisar <ginyu.css> [ginyu.js ...]\n  node cambios-ginyu.js proponer <propuesta.json> [--probar]');
    process.exitCode = 1;
  }
}

module.exports = { lineas, distancia, diferencias, agrupar, ubicarCambios, formatoDiff, revisarPropuesta, aplicar, cuerpoPropuesta, nombreRama };

if (require.main === module) {
  principal().catch(e => {
    console.error(e instanceof ErrorPropuesta ? e.message : 'Error: ' + e.message);
    process.exitCode = 1;
  });
}
