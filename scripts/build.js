const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const raiz = path.join(__dirname, '..');
const srcCss = path.join(raiz, 'src', 'css');
const dist = path.join(raiz, 'dist');

const version = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8')).version;
const novedades = fs.readFileSync(path.join(raiz, 'skills', 'ginyu', 'NOVEDADES.md'), 'utf8').split(/\r?\n/);
const inicio = novedades.findIndex(l => l.trim() === '## ' + version);
const seccion = inicio < 0 ? [] : novedades.slice(inicio + 1);
const fin = seccion.findIndex(l => l.startsWith('## '));

if (!seccion.slice(0, fin < 0 ? seccion.length : fin).some(l => l.startsWith('- '))) {
  console.error('Faltan las novedades de ' + version + ': agrega «## ' + version + '» con sus viñetas en skills/ginyu/NOVEDADES.md.');
  process.exit(1);
}

fs.mkdirSync(dist, { recursive: true });

const archivos = fs.readFileSync(path.join(srcCss, 'index.txt'), 'utf8')
  .split(/\r?\n/)
  .map(l => l.trim())
  .filter(Boolean);

const sello = '/*! Ginyu UI v' + version + ' */' + String.fromCharCode(10);

const css = sello + archivos
  .map(f => fs.readFileSync(path.join(srcCss, f), 'utf8'))
  .join('');

const js = sello + fs.readFileSync(path.join(raiz, 'src', 'js', 'ginyu.js'), 'utf8');

fs.writeFileSync(path.join(dist, 'ginyu.css'), css);
fs.writeFileSync(path.join(dist, 'ginyu.js'), js);

const cssMin = esbuild.transformSync(css, { loader: 'css', minify: true }).code;
const jsMin = esbuild.transformSync(js, { loader: 'js', minify: true }).code;

fs.writeFileSync(path.join(dist, 'ginyu.min.css'), cssMin);
fs.writeFileSync(path.join(dist, 'ginyu.min.js'), jsMin);

fs.writeFileSync(path.join(raiz, 'skills', 'ginyu', 'VERSION'), version + '\n');

const kb = f => (fs.statSync(path.join(dist, f)).size / 1024).toFixed(1) + ' KB';
['ginyu.css', 'ginyu.min.css', 'ginyu.js', 'ginyu.min.js'].forEach(f => console.log(f.padEnd(15), kb(f)));
