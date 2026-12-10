const fs = require('fs');
const path = require('path');
const { leerCatalogo, generarIndice } = require('../skills/ginyu/iconos-nuevos.js');

const raiz = path.join(__dirname, '..');
const destino = path.join(raiz, 'skills', 'ginyu');

const args = process.argv.slice(2);
const copiarIdx = args.indexOf('--copiar');
const carpetaCopia = copiarIdx !== -1 ? args.splice(copiarIdx, 2)[1] : null;
const fuente = args[0] || process.env.GINYU_ICONOS_FUENTE;

if (!fuente) {
  console.error('Uso: npm run iconos -- <ruta/al/ui-components/index.phtml> [--copiar <carpeta de la skill>]');
  console.error('También sirve la variable GINYU_ICONOS_FUENTE.');
  process.exit(1);
}

const texto = fs.readFileSync(fuente, 'utf8');
const inicio = texto.indexOf('const svgIconsList = [');
if (inicio === -1) {
  console.error('No se encontró "const svgIconsList = [" en ' + fuente);
  process.exit(1);
}

const cierre = texto.indexOf('\n    ];', inicio);
if (cierre === -1) {
  console.error('No se encontró el cierre "];" de svgIconsList.');
  process.exit(1);
}

const bloque = texto.slice(inicio, cierre + '\n    ];'.length).replace(/^const svgIconsList =/, 'return');
const lista = new Function(bloque)();

const ids = new Set();
lista.forEach((icono, i) => {
  ['id', 'name', 'category', 'tags', 'svg'].forEach(campo => {
    if (!icono[campo]) throw new Error('Ícono #' + i + ' sin "' + campo + '".');
  });
  if (ids.has(icono.id)) throw new Error('Id repetido: ' + icono.id);
  ids.add(icono.id);
  if (!/^<svg[\s>]/.test(icono.svg.trim())) throw new Error('El ícono "' + icono.id + '" no empieza con <svg>.');
});

const catalogo = leerCatalogo(destino);
lista.forEach(i => {
  const icono = { id: i.id, nombre: i.name, categoria: i.category, etiquetas: i.tags, svg: i.svg.trim() };
  const actual = catalogo.findIndex(c => c.id === icono.id);
  if (actual === -1) catalogo.push(icono);
  else catalogo[actual] = icono;
});
fs.writeFileSync(path.join(destino, 'iconos.json'), JSON.stringify(catalogo, null, 2) + '\n');
fs.writeFileSync(path.join(destino, 'iconos.md'), generarIndice(catalogo));

function buscarSkill(desde) {
  let dir = path.dirname(path.resolve(desde));
  while (true) {
    const candidata = path.join(dir, '.claude', 'skills', 'ginyu');
    if (fs.existsSync(candidata)) return candidata;
    const padre = path.dirname(dir);
    if (padre === dir) return null;
    dir = padre;
  }
}

const copia = carpetaCopia ? path.resolve(carpetaCopia) : buscarSkill(fuente);
if (copia && fs.existsSync(copia)) {
  ['iconos.json', 'iconos.md'].forEach(f => fs.copyFileSync(path.join(destino, f), path.join(copia, f)));
  console.log('Copiado a ' + copia);
}

console.log(lista.length + ' íconos leídos. El catálogo tiene ' + catalogo.length + '.');
console.log('Falta commitear y subir skills/ginyu/iconos.json e iconos.md.');
