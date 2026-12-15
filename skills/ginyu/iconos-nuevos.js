const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const REPO = 'B1H3L/ginyu-ui';
const CATALOGO_PUBLICADO = 'https://raw.githubusercontent.com/' + REPO + '/main/skills/ginyu/iconos.json';
const MAXIMO_ICONOS = 20;
const MAXIMO_SVG = 15000;
const MAXIMO_URL = 7500;

const ELEMENTOS = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'defs', 'clipPath', 'mask', 'linearGradient', 'radialGradient', 'stop']);

const ATRIBUTOS = new Set(['xmlns', 'viewBox', 'width', 'height', 'id', 'd', 'points', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'fx', 'fy', 'transform', 'opacity', 'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-opacity', 'clip-path', 'clip-rule', 'clipPathUnits', 'mask', 'maskUnits', 'offset', 'stop-color', 'stop-opacity', 'gradientUnits', 'gradientTransform']);

const GEOMETRIA = {
  path: ['d'],
  circle: ['cx', 'cy', 'r'],
  ellipse: ['cx', 'cy', 'rx', 'ry'],
  rect: ['x', 'y', 'width', 'height', 'rx', 'ry'],
  line: ['x1', 'y1', 'x2', 'y2'],
  polyline: ['points'],
  polygon: ['points']
};

function limpiarSvg(svg) {
  const sinTexto = svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(title|desc)\b[^>]*>[\s\S]*?<\/\1>/gi, '');

  const limpio = sinTexto.replace(/<([A-Za-z][\w-]*)((?:\s+[^\s=<>\/"']+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>/g, (todo, elemento, atributos, cierre) => {
    let salida = '';
    for (const a of atributos.matchAll(/([^\s=<>\/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g)) {
      const nombre = a[1];
      const valor = a[2] !== undefined ? a[2] : (a[3] !== undefined ? a[3] : '');
      if (/^(class|focusable|role|version|xml:space|xmlns:xlink)$|^(aria|data)-/.test(nombre)) continue;
      if (elemento === 'svg' && (nombre === 'id' || nombre === 'style')) continue;
      salida += ' ' + nombre + '="' + valor.replace(/\s+/g, ' ').trim() + '"';
    }
    return '<' + elemento + salida + cierre + '>';
  });

  return limpio.replace(/>\s+</g, '><').trim();
}

function problemaSvg(svg) {
  if (typeof svg !== 'string' || !svg.startsWith('<svg')) return 'no empieza con <svg>';
  if (svg.length > MAXIMO_SVG) return 'pesa más de ' + MAXIMO_SVG + ' caracteres';

  const etiqueta = /\s*<(\/?)([A-Za-z]\w*)((?:\s+[A-Za-z_:][\w:.-]*="[^"<>]*")*)\s*(\/?)>\s*/y;
  const abiertas = [];
  let posicion = 0;

  while (posicion < svg.length) {
    etiqueta.lastIndex = posicion;
    const m = etiqueta.exec(svg);
    if (!m) return 'tiene texto o código que no se permite';
    const [, esCierre, elemento, atributos, solo] = m;

    if (!ELEMENTOS.has(elemento)) return 'usa el elemento <' + elemento + '>, que no se permite';
    if (posicion > 0 && !abiertas.length) return 'tiene contenido después de </svg>';

    if (esCierre) {
      if (atributos || abiertas.pop() !== elemento) return 'tiene etiquetas mal cerradas';
    } else {
      for (const [, nombre, valor] of atributos.matchAll(/([A-Za-z_:][\w:.-]*)="([^"<>]*)"/g)) {
        if (!ATRIBUTOS.has(nombre)) return 'usa el atributo "' + nombre + '", que no se permite';
        if (/[&\\]|javascript:|data:/i.test(valor)) return 'el atributo "' + nombre + '" tiene un valor que no se permite';
        if (/url\s*\(/i.test(valor) && !/^url\(#[\w-]+\)$/.test(valor)) return 'enlaza algo fuera del dibujo';
        if (nombre === 'xmlns' && valor !== 'http://www.w3.org/2000/svg') return 'tiene un xmlns que no es el de SVG';
      }
      if (!solo) abiertas.push(elemento);
    }

    posicion = etiqueta.lastIndex;
  }

  return abiertas.length ? 'tiene etiquetas sin cerrar' : null;
}

function firma(svg) {
  const partes = [];
  for (const m of svg.matchAll(/<(path|circle|ellipse|rect|line|polyline|polygon)\b([^>]*)>/g)) {
    const valores = GEOMETRIA[m[1]].map(nombre => {
      const a = m[2].match(new RegExp('(?:^|\\s)' + nombre + '="([^"]*)"'));
      if (!a) return '';
      return (a[1].match(/[A-Za-z]|-?(?:\d*\.\d+|\d+)/g) || [])
        .map(t => /[A-Za-z]/.test(t) ? t : String(Math.round(Number(t) * 100) / 100))
        .join(' ');
    });
    partes.push(m[1] + ':' + valores.join('|'));
  }
  return partes.sort().join(';');
}

function leerCatalogo(carpeta) {
  return JSON.parse(fs.readFileSync(path.join(carpeta, 'iconos.json'), 'utf8'));
}

function generarIndice(catalogo) {
  let md = '# Íconos SVG de Ginyu\n\n' +
    'Colección de íconos vectoriales de uso real en Cubicol. El código de cada uno está en `iconos.json` (`id`, `nombre`, `categoria`, `etiquetas`, `svg`). Buscar por `id` o por etiqueta y pegar el `svg` tal cual.\n\n' +
    'Reglas:\n\n' +
    '- Usar solo estos íconos. No inventar ni redibujar SVG; si falta uno, avisar al usuario.\n' +
    '- Los que usan `currentColor` toman el color del texto del elemento; los demás traen su color propio.\n' +
    '- El tamaño se ajusta con `width` y `height` del `<svg>`.\n' +
    '- Los íconos de acciones comunes (agregar, guardar, eliminar, exportar) van dentro de un botón `gyu-btn-*` con su texto.\n\n';

  [...new Set(catalogo.map(i => i.categoria))].forEach(categoria => {
    md += '## ' + categoria + '\n\n| `id` | Nombre | Etiquetas |\n|---|---|---|\n';
    catalogo.filter(i => i.categoria === categoria).forEach(i => {
      md += '| `' + i.id + '` | ' + i.nombre + ' | ' + i.etiquetas + ' |\n';
    });
    md += '\n';
  });

  return md.trimEnd() + '\n';
}

function archivosConIconos(catalogo, nuevos) {
  const lista = catalogo.slice();
  nuevos.forEach(icono => {
    const ultimo = lista.map(i => i.categoria).lastIndexOf(icono.categoria);
    lista.splice(ultimo + 1, 0, icono);
  });

  const archivos = {
    'skills/ginyu/iconos.json': JSON.stringify(lista, null, 2) + '\n',
    'skills/ginyu/iconos.md': generarIndice(lista)
  };
  nuevos.forEach(icono => {
    const svg = /<svg[^>]*\sxmlns=/.test(icono.svg) ? icono.svg : icono.svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    archivos['docs/img/iconos/' + icono.id + '.svg'] = svg + '\n';
  });
  return archivos;
}

function revisarPropuesta(propuesta, catalogo) {
  if (!Array.isArray(propuesta) || !propuesta.length) throw new Error('La propuesta debe ser una lista con al menos un ícono.');
  if (propuesta.length > MAXIMO_ICONOS) throw new Error('Máximo ' + MAXIMO_ICONOS + ' íconos por propuesta.');

  const categorias = [...new Set(catalogo.map(i => i.categoria))];
  const ids = new Set(catalogo.map(i => i.id));
  const firmas = new Map(catalogo.map(i => [firma(limpiarSvg(i.svg)), i.id]));

  return propuesta.map((icono, n) => {
    const quien = 'Ícono ' + (n + 1) + ': ';
    const texto = campo => typeof icono[campo] === 'string' ? icono[campo].trim() : '';
    const id = texto('id');
    const nombre = texto('nombre');
    const categoria = texto('categoria');
    const etiquetas = texto('etiquetas');

    if (id.length > 40 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) throw new Error(quien + '"id" debe ir en minúsculas, con guiones y hasta 40 caracteres.');
    if (ids.has(id)) throw new Error(quien + 'el id "' + id + '" ya existe.');
    if (!/^[\p{L}\p{N} ()\/.,+-]{1,60}$/u.test(nombre)) throw new Error(quien + '"nombre" falta o tiene caracteres que no se permiten.');
    if (!categorias.includes(categoria)) throw new Error(quien + '"categoria" debe ser una de: ' + categorias.join(', ') + '.');
    if (!/^[\p{L}\p{N} ,-]{1,150}$/u.test(etiquetas)) throw new Error(quien + '"etiquetas" falta o tiene caracteres que no se permiten.');

    const svg = limpiarSvg(texto('svg'));
    const problema = problemaSvg(svg);
    if (problema) throw new Error(quien + 'el SVG ' + problema + '.');
    const huella = firma(svg);
    if (!huella) throw new Error(quien + 'el SVG no dibuja nada.');
    if (firmas.has(huella)) throw new Error(quien + 'ese dibujo ya está en el catálogo como "' + firmas.get(huella) + '".');

    ids.add(id);
    firmas.set(huella, id);
    return { id, nombre, categoria, etiquetas, svg };
  });
}

function extraerSvg(contenido) {
  const texto = contenido
    .replace(/\\(["'\/])/g, '$1')
    .replace(/(['"`])\s*\+\s*\1/g, '');

  return [...texto.matchAll(/<svg\b[\s\S]*?<\/svg>/gi)].map(m => ({
    svg: m[0],
    linea: texto.slice(0, m.index).split('\n').length
  }));
}

async function catalogoCompleto() {
  const local = leerCatalogo(__dirname);
  try {
    const respuesta = await fetch(CATALOGO_PUBLICADO, { signal: AbortSignal.timeout(5000) });
    if (!respuesta.ok) return local;
    const publicado = await respuesta.json();
    const ids = new Set(publicado.map(i => i.id));
    return publicado.concat(local.filter(i => !ids.has(i.id)));
  } catch (e) {
    return local;
  }
}

async function buscar(archivos) {
  const catalogo = await catalogoCompleto();
  const conocidas = new Set(catalogo.map(i => firma(limpiarSvg(i.svg))));
  const carpetaComponentes = path.join(__dirname, 'componentes');
  const documentos = [path.join(__dirname, 'componentes.md')].concat(
    fs.existsSync(carpetaComponentes) ? fs.readdirSync(carpetaComponentes).filter(f => f.endsWith('.md')).map(f => path.join(carpetaComponentes, f)) : []
  );
  documentos.filter(d => fs.existsSync(d)).forEach(d => {
    extraerSvg(fs.readFileSync(d, 'utf8')).forEach(s => conocidas.add(firma(limpiarSvg(s.svg))));
  });

  const nuevos = new Map();
  const sinRevisar = [];

  archivos.forEach(archivo => {
    extraerSvg(fs.readFileSync(archivo, 'utf8')).forEach(({ svg, linea }) => {
      if (/<\?|\$\{|\{\{/.test(svg)) {
        sinRevisar.push({ archivo, linea, motivo: 'el SVG se arma con código' });
        return;
      }
      const limpio = limpiarSvg(svg);
      const huella = firma(limpio);
      if (!huella || conocidas.has(huella)) return;
      const problema = problemaSvg(limpio);
      if (problema) {
        sinRevisar.push({ archivo, linea, motivo: 'el SVG ' + problema });
        return;
      }
      if (nuevos.has(huella)) nuevos.get(huella).veces++;
      else nuevos.set(huella, { archivo, linea, veces: 1, svg: limpio });
    });
  });

  return {
    nuevos: [...nuevos.values()],
    sinRevisar,
    categorias: [...new Set(catalogo.map(i => i.categoria))]
  };
}

function haySesionGh() {
  try {
    execFileSync('gh', ['auth', 'status'], { stdio: 'ignore' });
    return true;
  } catch (e) {
    return false;
  }
}

function apiGh(metodo, ruta, datos) {
  const argumentos = ['api', '--method', metodo, ruta];
  if (datos) argumentos.push('--input', '-');
  return JSON.parse(execFileSync('gh', argumentos, {
    encoding: 'utf8',
    input: datos ? JSON.stringify(datos) : '',
    maxBuffer: 10 * 1024 * 1024,
    stdio: ['pipe', 'pipe', 'pipe']
  }));
}

// Quién usa la sesión de gh y si puede escribir en el repositorio de Ginyu.
function quien(api = apiGh) {
  const permisos = api('GET', 'repos/' + REPO).permissions;
  return !!(permisos && permisos.push);
}

// Con opciones.directo se hace commit en main, sin pull request: solo si el usuario lo eligió.
// opciones.preparar(leer) recibe una función que lee un archivo de main y devuelve { archivos: { ruta: contenido }, nombre }.
async function publicarPullRequest(opciones, api = apiGh, pausa = 3000) {
  const propietario = quien(api);
  if (opciones.directo && !propietario) throw new Error('Tu cuenta no puede escribir en ' + REPO + ': propónlo como pull request.');
  const destino = propietario ? REPO : api('POST', 'repos/' + REPO + '/forks').full_name;

  const base = api('GET', 'repos/' + REPO + '/git/ref/heads/main').object.sha;
  const arbolBase = api('GET', 'repos/' + REPO + '/git/commits/' + base).tree.sha;
  const leer = ruta => Buffer.from(api('GET', 'repos/' + REPO + '/contents/' + ruta + '?ref=' + base).content, 'base64').toString('utf8');
  const preparado = opciones.preparar(leer);
  const titulo = opciones.titulo;
  const cambios = Object.entries(preparado.archivos)
    .map(([ruta, contenido]) => ({ path: ruta, mode: '100644', type: 'blob', content: contenido }));

  let arbol;
  for (let intento = 1; !arbol; intento++) {
    try {
      arbol = api('POST', 'repos/' + destino + '/git/trees', { base_tree: arbolBase, tree: cambios }).sha;
    } catch (e) {
      if (intento === 5) throw e;
      await new Promise(seguir => setTimeout(seguir, pausa));
    }
  }

  const commit = api('POST', 'repos/' + destino + '/git/commits', { message: titulo, tree: arbol, parents: [base] }).sha;
  if (opciones.directo) {
    api('PATCH', 'repos/' + REPO + '/git/refs/heads/main', { sha: commit, force: false });
    return 'https://github.com/' + REPO + '/commit/' + commit;
  }

  const rama = opciones.prefijo + '/' + preparado.nombre + '-' + commit.slice(0, 7);
  api('POST', 'repos/' + destino + '/git/refs', { ref: 'refs/heads/' + rama, sha: commit });

  return api('POST', 'repos/' + REPO + '/pulls', {
    title: titulo,
    base: 'main',
    head: destino === REPO ? rama : destino.split('/')[0] + ':' + rama,
    body: opciones.cuerpo
  }).html_url;
}

function crearPullRequest(propuesta, titulo, api = apiGh, pausa = 3000, directo = false) {
  return publicarPullRequest({
    titulo,
    directo,
    prefijo: 'iconos',
    cuerpo: 'Propuesta de íconos para el catálogo de Ginyu. Los dibujos se ven en la pestaña «Files changed», en docs/img/iconos.',
    preparar: leer => {
      const catalogo = JSON.parse(leer('skills/ginyu/iconos.json'));
      const nuevos = revisarPropuesta(propuesta, catalogo);
      return { archivos: archivosConIconos(catalogo, nuevos), nombre: nuevos[0].id };
    }
  }, api, pausa);
}

async function proponer(archivo, soloProbar, directo) {
  const propuesta = revisarPropuesta(JSON.parse(fs.readFileSync(archivo, 'utf8')), await catalogoCompleto());
  const titulo = '[icono] ' + propuesta.map(i => i.id).join(', ').slice(0, 180);
  const cuerpo = 'Propuesta de íconos para el catálogo de Ginyu.\n\n```json\n' + JSON.stringify(propuesta, null, 1) + '\n```\n';

  if (soloProbar) {
    console.log(titulo + '\n\n' + cuerpo);
    return;
  }

  if (directo) {
    console.log('Aplicado en main: ' + await crearPullRequest(propuesta, titulo, apiGh, 3000, true));
    return;
  }

  const temporal = path.join(os.tmpdir(), 'ginyu-propuesta-' + Date.now() + '.md');
  fs.writeFileSync(temporal, cuerpo);

  if (haySesionGh()) {
    try {
      const url = await crearPullRequest(propuesta, titulo);
      fs.unlinkSync(temporal);
      console.log('Pull request creado: ' + url);
      return;
    } catch (e) {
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

  if (accion === 'buscar' && archivos.length) {
    console.log(JSON.stringify(await buscar(archivos), null, 2));
  } else if (accion === 'proponer' && archivos.length === 1) {
    await proponer(archivos[0], soloProbar, directo);
  } else {
    console.error('Uso:\n  node iconos-nuevos.js buscar <vista> [más archivos]\n  node iconos-nuevos.js proponer <propuesta.json> [--probar | --directo]');
    process.exitCode = 1;
  }
}

module.exports = { REPO, MAXIMO_URL, limpiarSvg, problemaSvg, firma, leerCatalogo, generarIndice, revisarPropuesta, extraerSvg, archivosConIconos, haySesionGh, quien, publicarPullRequest, crearPullRequest };

if (require.main === module) {
  principal().catch(e => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
