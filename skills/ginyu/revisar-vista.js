const fs = require('fs');
const path = require('path');

const REPO = 'B1H3L/ginyu-ui';
const EXTENSIONES = /\.(phtml|html?|php|cshtml|jsp|vue|js)$/i;
const VACIOS = new Set(['input', 'br', 'hr', 'img', 'meta', 'link', 'source', 'col', 'area', 'base', 'embed', 'param', 'track', 'wbr']);
const COMPONENTE = /^gyu-(btn|btn-solid|btn-outline|btn-subtle|btn-text|btn-link|input|select|textarea|label|cabecera|badge|buscar|conteo|modal-titulo)$/;
const PROPIEDAD_DE_GINYU = /^(color|background(-.+)?|height|min-height|font(-.+)?|border(-.+)?|padding(-.+)?|box-shadow|line-height)$/;

function leerArchivos(rutas) {
  const lista = [];
  const agregar = ruta => {
    if (fs.statSync(ruta).isDirectory()) {
      for (const nombre of fs.readdirSync(ruta)) {
        if (nombre !== 'node_modules') agregar(path.join(ruta, nombre));
      }
    } else if (EXTENSIONES.test(ruta)) {
      lista.push({ ruta, texto: fs.readFileSync(ruta, 'utf8').replace(/\r\n/g, '\n') });
    }
  };
  rutas.forEach(agregar);
  return lista;
}

function enBlanco(texto) {
  return texto.replace(/[^\n]/g, ' ');
}

// Deja el texto de translate() y cambia el resto del PHP por una marca, sin mover las líneas.
function sinPhp(texto) {
  return texto.replace(/<\?(php|=)[\s\S]*?(\?>|$)/g, bloque => {
    const traducido = bloque.match(/translate\(\s*(["'])((?:\\.|(?!\1).)*)\1/);
    let marca = traducido ? traducido[2] : 'PHP';
    // inlineScript()->captureStart() hace de <script>, y headStyle() de <style>.
    const captura = bloque.match(/(Script|Style)\(\)[\s\S]*?->\s*capture(Start|End)\b/);
    if (captura) marca = '<' + (captura[2] === 'End' ? '/' : '') + captura[1].toLowerCase() + '>';
    return marca + '\n'.repeat(bloque.split('\n').length - 1);
  });
}

function sinComentarios(codigo) {
  return codigo
    .replace(/<!--[\s\S]*?-->/g, enBlanco)
    .replace(/\/\*[\s\S]*?\*\//g, enBlanco)
    .replace(/^[ \t]*\/\/.*$/gm, enBlanco);
}

function contadorDeLineas(texto) {
  const saltos = [];
  for (let i = texto.indexOf('\n'); i >= 0; i = texto.indexOf('\n', i + 1)) saltos.push(i);
  return indice => {
    let bajo = 0;
    let alto = saltos.length;
    while (bajo < alto) {
      const medio = (bajo + alto) >> 1;
      if (saltos[medio] < indice) bajo = medio + 1;
      else alto = medio;
    }
    return bajo + 1;
  };
}

function leerAtributos(cadena) {
  const atributos = {};
  for (const m of cadena.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=>`]+)))?/g)) {
    atributos[m[1].toLowerCase()] = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] || '';
  }
  return atributos;
}

function clasesDe(valor) {
  return (valor || '').split(/\s+/).filter(Boolean);
}

function analizar(archivo) {
  const limpio = sinComentarios(sinPhp(archivo.texto));
  const linea = contadorDeLineas(limpio);
  const esJs = /\.js$/i.test(archivo.ruta);
  const estilos = [];
  const scripts = [];
  let html = limpio;

  if (esJs) {
    scripts.push({ texto: limpio, indice: 0 });
    html = enBlanco(limpio);
  } else {
    html = limpio.replace(/(<(style|script)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, (todo, abre, etiqueta, cuerpo, cierra, indice) => {
      (etiqueta.toLowerCase() === 'style' ? estilos : scripts).push({ texto: cuerpo, indice: indice + abre.length });
      return abre + enBlanco(cuerpo) + cierra;
    });
  }

  const raiz = { etiqueta: '', atributos: {}, clases: [], hijos: [], texto: '', linea: 1 };
  const nodos = [];
  const pila = [raiz];
  let ultimo = 0;
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g)) {
    pila[pila.length - 1].texto += html.slice(ultimo, m.index);
    ultimo = m.index + m[0].length;
    const etiqueta = m[2].toLowerCase();
    if (m[1]) {
      for (let i = pila.length - 1; i > 0; i--) {
        if (pila[i].etiqueta === etiqueta) { pila.length = i; break; }
      }
      continue;
    }
    const atributos = leerAtributos(m[3]);
    const nodo = { etiqueta, atributos, clases: clasesDe(atributos.class), hijos: [], texto: '', linea: linea(m.index), padre: pila[pila.length - 1] };
    nodo.padre.hijos.push(nodo);
    nodos.push(nodo);
    if (!VACIOS.has(etiqueta) && !/\/\s*$/.test(m[3])) pila.push(nodo);
  }

  return { ruta: archivo.ruta, limpio, linea, nodos, estilos, scripts, codigo: scripts.map(s => s.texto).join('\n') };
}

function textoDe(nodo) {
  return nodo.texto + nodo.hijos.map(textoDe).join(' ');
}

function descendientes(nodo) {
  return nodo.hijos.flatMap(h => [h].concat(descendientes(h)));
}

function declaraciones(cuerpo) {
  return cuerpo.split(';').map(d => {
    const i = d.indexOf(':');
    return i < 0 ? null : { propiedad: d.slice(0, i).trim().toLowerCase(), valor: d.slice(i + 1).trim() };
  }).filter(d => d && d.propiedad);
}

function reglasCss(vista) {
  const reglas = [];
  for (const estilo of vista.estilos) {
    for (const m of estilo.texto.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selector = m[1].trim();
      if (!selector || selector.startsWith('@')) continue;
      reglas.push({ selector, declaraciones: declaraciones(m[2]), linea: vista.linea(estilo.indice + m.index + m[1].length) });
    }
  }
  return reglas;
}

// Texto entre el paréntesis que abre en «desde» y el que lo cierra, sin contar los que van dentro de cadenas.
function argumentos(codigo, desde) {
  let nivel = 0;
  let comilla = '';
  for (let i = desde; i < codigo.length; i++) {
    const c = codigo[i];
    if (comilla) {
      if (c === '\\') i++;
      else if (c === comilla || (c === '\n' && comilla !== '`')) comilla = '';
    } else if (c === '"' || c === "'" || c === '`') comilla = c;
    else if (c === '(') nivel++;
    else if (c === ')' && --nivel === 0) return codigo.slice(desde + 1, i);
  }
  return codigo.slice(desde + 1);
}

function objetivo(codigo, punto) {
  const antes = codigo.slice(Math.max(0, punto - 120), punto);
  const m = antes.match(/(\$\(\s*([^()]*(?:\([^()]*\))?[^()]*)\)|[$\w.]+)\s*$/);
  if (!m) return '';
  return (m[2] !== undefined ? m[2] : m[1]).replace(/["'\s]/g, '');
}

function llamadas(codigo, plugin) {
  const halladas = [];
  const patron = new RegExp('\\.' + plugin + '\\s*\\(', 'g');
  for (const m of codigo.matchAll(patron)) {
    halladas.push({ objetivo: objetivo(codigo, m.index), args: argumentos(codigo, m.index + m[0].length - 1), indice: m.index });
  }
  return halladas;
}

function revisar(vistas, conocidas) {
  const hallazgos = [];
  const anotar = (tipo, vista, linea, regla, mensaje) => hallazgos.push({ tipo, ruta: vista.ruta, linea, regla, mensaje });

  const codigoTotal = vistas.map(v => v.codigo).join('\n');
  const conVacio = new Set(llamadas(codigoTotal, 'ginyuEmptyState').map(l => l.objetivo));
  const conSeleccion = llamadas(codigoTotal, 'gyuSeleccion').map(l => l.objetivo);
  const reglasVista = vistas.flatMap(reglasCss);
  const clasesPropias = new Set();
  const filas = new Set(['gyu-fila', 'row', 'gyu-listado-acciones', 'form-inline']);

  for (const r of reglasVista) {
    for (const m of r.selector.matchAll(/\.([a-zA-Z_][\w-]*)/g)) clasesPropias.add(m[1]);
    const valor = nombre => (r.declaraciones.find(d => d.propiedad === nombre) || {}).valor || '';
    if (/flex/.test(valor('display')) && !/column/.test(valor('flex-direction') + valor('flex-flow'))) {
      const ultima = r.selector.match(/\.([\w-]+)[^\s.>]*$/);
      if (ultima) filas.add(ultima[1]);
    }
  }

  const esFila = nodo => {
    const estilo = nodo.atributos.style || '';
    if (/display\s*:\s*(inline-)?flex/.test(estilo)) return !/flex-direction\s*:\s*column/.test(estilo);
    return nodo.clases.some(c => filas.has(c));
  };
  const esCampo = n => n.etiqueta === 'select' || n.etiqueta === 'textarea' ||
    (n.etiqueta === 'input' && !/^(hidden|checkbox|radio|button|submit|file)$/i.test(n.atributos.type || '')) ||
    n.clases.some(c => c === 'gyu-buscar' || c === 'gyu-conteo' || c === 'gyu-select-jqx');

  const propiasDeComponentes = new Set();
  let cabeceras = 0;

  for (const vista of vistas) {
    const texto = vista.limpio;

    for (const nodo of vista.nodos) {
      const { clases, atributos, etiqueta, linea } = nodo;
      const componente = clases.some(c => COMPONENTE.test(c));
      if (componente) clases.filter(c => !c.startsWith('gyu-')).forEach(c => propiasDeComponentes.add(c));

      const viejas = clases.filter(c => c === 'btn' || /^btn-/.test(c) || c === 'form-control' || /^ginyu-/.test(c));
      if (viejas.length) anotar('ERROR', vista, linea, 16, 'Clases del sistema anterior: ' + viejas.join(' '));

      if (etiqueta === 'select' && !clases.includes('gyu-select')) anotar('ERROR', vista, linea, 12, 'select sin gyu-select' + (atributos.id ? ' (#' + atributos.id + ')' : ''));
      if (etiqueta === 'select' && clases.includes('gyu-select') && atributos.id && !conSeleccion.some(o => !/^[#.\w]/.test(o) || /^\$|^[a-zA-Z]/.test(o) || o.split(',').some(s => s === '#' + atributos.id || (s.startsWith('.') && clases.includes(s.slice(1))) || s === 'select'))) {
        anotar('AVISO', vista, linea, 12, 'select #' + atributos.id + ' sin llamada a gyuSeleccion');
      }

      if (clases.includes('gyu-btn-icon') && !atributos['aria-label']) anotar('ERROR', vista, linea, 1, 'Botón de solo ícono sin aria-label' + (atributos.id ? ' (#' + atributos.id + ')' : ''));

      const boton = etiqueta === 'button' || (etiqueta === 'a' && clases.some(c => /^gyu-btn/.test(c))) || (etiqueta === 'input' && /^(button|submit|reset)$/i.test(atributos.type || ''));
      if (boton) {
        // Solo el texto visible: el title de un botón de ícono (la X) no cuenta.
        const rotulo = (textoDe(nodo).replace(/\s+/g, ' ').trim() || atributos.value || '').trim();
        if (/^(cancelar|cerrar|salir)$/i.test(rotulo)) anotar('ERROR', vista, linea, 21, 'Botón «' + rotulo + '»: los modales se cierran con la X');
        if (/^(guardar|grabar)/i.test(rotulo) && clases.some(c => /^gyu-btn-/.test(c))) {
          if (!clases.includes('gyu-btn-solid') || clases.some(c => c.startsWith('gyu-theme-'))) anotar('AVISO', vista, linea, 10, 'El botón Guardar de un modal es gyu-btn-solid sin theme');
        }
      }

      if (clases.includes('gyu-btn-lg')) {
        let actual = nodo;
        for (let nivel = 0; nivel < 3 && actual.padre && actual.padre.etiqueta; nivel++) {
          actual = actual.padre;
          if (descendientes(actual).some(esCampo)) {
            if (esFila(actual)) anotar('ERROR', vista, linea, 1, 'gyu-btn-lg junto a un campo: quitar el tamaño (letra y relleno mayores que los del campo)');
            break;
          }
        }
      }

      if (clases.includes('gyu-cabecera')) {
        cabeceras++;
        if (cabeceras > 1) anotar('ERROR', vista, linea, 4, 'Más de una gyu-cabecera');
        const extra = nodo.hijos.filter(h => h.etiqueta !== 'h4' && !h.clases.includes('gyu-ruta'));
        if (extra.length) anotar('AVISO', vista, extra[0].linea, 11, 'La cabecera solo lleva un h4 y un gyu-ruta');
      }

      if (clases.includes('gyu-badge') && descendientes(nodo).some(h => h.etiqueta === 'i' || h.etiqueta === 'svg')) anotar('ERROR', vista, linea, 25, 'El badge de estado va solo con texto');

      if (componente && atributos.style) {
        const malas = declaraciones(atributos.style).filter(d => PROPIEDAD_DE_GINYU.test(d.propiedad))
          .filter(d => !(d.propiedad === 'padding-right' && /^(date|datetime-local|time)$/.test(atributos.type || '')))
          .filter(d => !(etiqueta === 'textarea' && /height/.test(d.propiedad)));
        if (malas.length) anotar('ERROR', vista, linea, 16, 'style="" cambia un componente de Ginyu: ' + malas.map(d => d.propiedad).join(', '));
        if (/--gyu-c(-hover|-soft|-ink|-contrast)?\s*:/.test(atributos.style)) anotar('AVISO', vista, linea, 7, 'Color inline en un componente: usar un theme (gyu-theme-*)');
      }

      const botones = nodo.hijos.filter(h => h.etiqueta === 'button');
      const elimina = b => /elimin|borrar|delete|remove/i.test([b.atributos.id, b.atributos.title, b.atributos['aria-label'], b.atributos.class, textoDe(b)].join(' '));
      const primero = botones.findIndex(elimina);
      if (primero >= 0 && botones.slice(primero + 1).some(b => !elimina(b))) anotar('AVISO', vista, botones[primero].linea, 20, 'Eliminar no está al final de la barra (preguntar antes de moverlo)');
    }

    for (const m of texto.matchAll(/(?:class\s*=\s*\\?|addClass\(\s*)(["'])((?:\\.|(?!\1)[^\n\\])*)\1/g)) {
      for (const clase of m[2].split(/\s+/)) {
        if (!/^gyu-[a-z0-9-]*[a-z0-9]$/.test(clase) || !conocidas || conocidas.has(clase)) continue;
        const propia = clasesPropias.has(clase);
        anotar(propia ? 'AVISO' : 'ERROR', vista, vista.linea(m.index), 2, propia ? 'La clase propia «' + clase + '» no debe usar el prefijo gyu-' : 'La clase «' + clase + '» no existe en Ginyu');
      }
    }

    for (const g of llamadas(texto, 'jqxGrid').concat(llamadas(texto, 'jqxDataTable'))) {
      if (!/\bcolumns\s*:/.test(g.args)) continue;
      const linea = vista.linea(g.indice);
      if (!conVacio.has(g.objetivo)) {
        const generico = [...conVacio].some(o => /^[A-Za-z_$][\w$]*\.[\w$]+$/.test(o));
        anotar(generico ? 'AVISO' : 'ERROR', vista, linea, 19, 'La grilla ' + (g.objetivo || '(sin identificar)') + ' no llama a ginyuEmptyState' + (generico ? ' directamente: comprobar la función genérica' : ''));
      }
      if (/cellsrenderer[\s\S]{0,500}?(eliminar|delete|fa-trash|papelera)|text\s*:\s*[^,]*Eliminar/i.test(g.args)) {
        anotar('AVISO', vista, linea, 20, 'Parece haber un eliminar por fila en la grilla ' + g.objetivo + ' (preguntar antes de cambiarlo)');
      }
    }

    const porPatron = (patron, tipo, regla, mensaje) => {
      for (const m of texto.matchAll(patron)) anotar(tipo, vista, vista.linea(m.index), regla, mensaje);
    };
    porPatron(/(id\s*=\s*["']#?no-data|#no-data\b|No data to display)/gi, 'ERROR', 19, 'Estado vacío propio: usar solo ginyuEmptyState');
    porPatron(/jqxDateTimeInput/g, 'ERROR', 14, 'No usar jqxDateTimeInput: <input type="date" class="gyu-input">');
    porPatron(/transition\s*:\s*all\b|transition\s*:\s*[\d.]+m?s\b/gi, 'ERROR', 22, 'transition sin propiedades nombradas (o all)');
    porPatron(/(?<![\w-])ease-in(?![\w-])/g, 'ERROR', 22, 'No usar ease-in');
    porPatron(/scale\(\s*0\s*\)/g, 'ERROR', 22, 'No animar desde scale(0)');
    porPatron(/gyu-badge[^>\n]*>[^<\n]*<(i|svg)\b/g, 'ERROR', 25, 'El badge de estado va solo con texto');
  }

  for (const vista of vistas) {
    for (const r of reglasCss(vista)) {
      const afectadas = r.declaraciones.filter(d => PROPIEDAD_DE_GINYU.test(d.propiedad) || /!important/.test(d.valor));
      if (!afectadas.length) continue;
      const lista = afectadas.map(d => d.propiedad).join(', ');
      for (const selector of r.selector.split(',').map(s => s.trim())) {
        const compuesto = selector.split(/[\s>+~]+/).pop();
        const clases = [...compuesto.matchAll(/\.([\w-]+)/g)].map(m => m[1]);
        if (clases.some(c => COMPONENTE.test(c) || propiasDeComponentes.has(c))) {
          anotar('ERROR', vista, r.linea, 16, '«' + selector + '» reestiliza un componente de Ginyu: ' + lista);
          break;
        }
        if (/\.jqx-|\.btn\b|\.form-control|^(html|body)\b|\.gyu-/.test(selector)) {
          anotar('AVISO', vista, r.linea, 16, '«' + selector + '» puede repetir o pisar estilos de Ginyu: ' + lista);
          break;
        }
      }
    }
  }

  return hallazgos;
}

// Lo que una vista necesita para seguir funcionando.
function inventario(vistas) {
  const i = { ids: new Set(), names: new Set(), urls: new Set(), eventos: new Set(), funciones: new Set(), datos: new Set(), textos: new Set(), usados: new Set() };
  for (const v of vistas) {
    for (const m of v.limpio.matchAll(/(?<![\w-])id\s*=\s*\\?["']([A-Za-z][\w-]*)\\?["']|\bid\s*:\s*["']([A-Za-z][\w-]*)["']|attr\(\s*["']id["']\s*,\s*["']([\w-]+)["']/g)) i.ids.add(m[1] || m[2] || m[3]);
    for (const m of v.limpio.matchAll(/(?<![\w-])name\s*=\s*\\?["']([\w\[\]-]+)\\?["']/g)) i.names.add(m[1]);
    for (const m of v.limpio.matchAll(/(?:url\s*:|\$\.(?:post|get|getJSON|ajax)\(|\.load\(|action\s*=)\s*(["'])([^"'\n]*\/[^"'\n]*)\1/g)) {
      i.urls.add(m[2].split('?')[0].split('/').filter(Boolean).slice(-2).join('/'));
    }
    for (const m of v.codigo.matchAll(/\$\(\s*["'](#[\w-]+)["']\s*\)\s*\.\s*(on|click|change|submit|keyup|keydown|keypress|dblclick|bind)\s*\(\s*(?:["']([\w. ]+)["'])?/g)) {
      i.eventos.add(m[1] + ' ' + (m[2] === 'on' || m[2] === 'bind' ? m[3] || '' : m[2]));
    }
    for (const m of v.codigo.matchAll(/\.on\(\s*["']([\w.]+)["']\s*,\s*["']([^"']+)["']\s*,/g)) i.eventos.add(m[2] + ' ' + m[1]);
    for (const m of v.codigo.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g)) i.funciones.add(m[1]);
    for (const m of v.codigo.matchAll(/data[fF]ield\s*:\s*["']([\w.]+)["']/g)) i.datos.add(m[1]);
    for (const m of v.codigo.matchAll(/\$\(\s*["']#([\w-]+)["']/g)) i.usados.add(m[1]);
  }
  return i;
}

function textosTraducidos(archivos) {
  const textos = new Set();
  for (const a of archivos) {
    for (const m of sinComentarios(a.texto).matchAll(/translate\(\s*(["'])((?:\\.|(?!\1).)*)\1/g)) textos.add(m[2]);
  }
  return textos;
}

function comparar(originales, nuevos, archivosOriginales, archivosNuevos) {
  const antes = inventario(originales);
  const ahora = inventario(nuevos);
  antes.textos = textosTraducidos(archivosOriginales);
  ahora.textos = textosTraducidos(archivosNuevos);

  const hallazgos = [];
  const faltan = clave => [...antes[clave]].filter(x => !ahora[clave].has(x)).sort();
  const anotar = (tipo, mensaje) => hallazgos.push({ tipo, ruta: 'comparación', linea: 0, regla: 0, mensaje });
  const lista = (tipo, clave, titulo) => {
    const f = faltan(clave);
    if (f.length) anotar(tipo, titulo + ' (' + f.length + '): ' + f.slice(0, 30).join(', ') + (f.length > 30 ? ', …' : ''));
  };

  for (const id of faltan('ids')) {
    if (ahora.usados.has(id)) anotar('ERROR', 'El código usa #' + id + ' y ese id ya no existe');
  }
  const perdidos = faltan('ids').filter(id => !ahora.usados.has(id));
  if (perdidos.length) anotar('AVISO', 'ids que ya no están (' + perdidos.length + '): ' + perdidos.slice(0, 30).join(', '));
  lista('ERROR', 'names', 'Campos name perdidos');
  lista('ERROR', 'urls', 'Llamadas al servidor perdidas');
  lista('ERROR', 'eventos', 'Eventos perdidos');
  lista('AVISO', 'funciones', 'Funciones JS que ya no están');
  lista('AVISO', 'datos', 'Columnas o datafields que ya no están');
  lista('AVISO', 'textos', 'Textos que ya no están');
  return hallazgos;
}

async function clasesDeGinyu(rutas) {
  let textos;
  if (rutas.length) {
    textos = rutas.map(r => fs.readFileSync(r, 'utf8'));
  } else {
    const version = fs.readFileSync(path.join(__dirname, 'VERSION'), 'utf8').trim();
    textos = await Promise.all(['ginyu.css', 'ginyu.js'].map(async nombre => {
      const r = await fetch('https://cdn.jsdelivr.net/gh/' + REPO + '@v' + version + '/dist/' + nombre);
      if (!r.ok) throw new Error(r.status);
      return r.text();
    }));
  }
  const clases = new Set();
  for (const t of textos) for (const m of t.matchAll(/gyu-[a-z0-9-]*[a-z0-9]/g)) clases.add(m[0]);
  return clases;
}

function informe(hallazgos) {
  const orden = [...hallazgos].sort((a, b) => (a.tipo === b.tipo ? 0 : a.tipo === 'ERROR' ? -1 : 1) || a.ruta.localeCompare(b.ruta) || a.linea - b.linea);
  const vistos = new Set();
  const salida = [];
  for (const h of orden) {
    const donde = h.linea ? path.relative(process.cwd(), h.ruta) + ':' + h.linea : h.ruta;
    const texto = h.tipo + '  ' + donde + (h.regla ? '  [regla ' + h.regla + ']' : '') + '  ' + h.mensaje;
    if (!vistos.has(texto)) { vistos.add(texto); salida.push(texto); }
  }
  const errores = salida.filter(l => l.startsWith('ERROR')).length;
  salida.push('', errores + ' errores, ' + (salida.length - errores) + ' avisos.');
  return { texto: salida.join('\n'), errores };
}

async function principal() {
  const nuevas = [];
  const originales = [];
  const css = [];
  let destino = nuevas;
  let soloInventario = false;
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--inventario') soloInventario = true;
    else if (args[i] === '--original') destino = originales;
    else if (args[i] === '--css') css.push(args[++i]);
    else destino.push(args[i]);
  }
  if (!nuevas.length) {
    console.error('Uso:\n  node revisar-vista.js <vista o carpeta> [...] [--original <vista o carpeta> ...] [--css <ginyu.css>] [--css <ginyu.js>]\n  node revisar-vista.js --inventario <vista o carpeta> [...]');
    process.exitCode = 2;
    return;
  }

  // Solo lo que la vista necesita para seguir funcionando, sin revisarla.
  if (soloInventario) {
    const archivos = leerArchivos(nuevas);
    const inv = inventario(archivos.map(analizar));
    inv.textos = textosTraducidos(archivos);
    const titulos = { ids: 'ids', names: 'Campos name', urls: 'Llamadas al servidor', eventos: 'Eventos', funciones: 'Funciones JS', datos: 'Columnas o datafields', textos: 'Textos traducidos' };
    console.log('Archivos: ' + archivos.map(a => path.relative(process.cwd(), a.ruta)).join(', '));
    for (const clave of Object.keys(titulos)) {
      const valores = [...inv[clave]].sort();
      console.log(titulos[clave] + ' (' + valores.length + '): ' + (valores.length ? valores.join(', ') : '-'));
    }
    return;
  }

  let conocidas = null;
  try {
    conocidas = await clasesDeGinyu(css);
  } catch (e) {
    console.log('Aviso: no se pudieron leer las clases de Ginyu; no se revisa la regla 2.');
  }

  const archivos = leerArchivos(nuevas);
  const vistas = archivos.map(analizar);
  let hallazgos = revisar(vistas, conocidas);
  if (originales.length) {
    const previos = leerArchivos(originales);
    hallazgos = hallazgos.concat(comparar(previos.map(analizar), vistas, previos, archivos));
  }

  const { texto, errores } = informe(hallazgos);
  console.log(texto);
  if (errores) process.exitCode = 1;
}

module.exports = { analizar, revisar, comparar, informe, sinPhp };

if (require.main === module) {
  principal().catch(e => {
    console.error('Error: ' + e.message);
    process.exitCode = 2;
  });
}
