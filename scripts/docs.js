const fs = require('fs');
const path = require('path');
const http = require('http');

const raiz = path.join(__dirname, '..');
const docs = path.join(raiz, 'docs');
const leer = (...ruta) => fs.readFileSync(path.join(raiz, ...ruta), 'utf8');

const tipos = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

const generados = {
  'index.html': () => leer('docs', 'index.html').replaceAll('{{version}}', JSON.parse(leer('package.json')).version),
  'ginyu.css': () => leer('src', 'css', 'index.txt')
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean)
    .map(f => leer('src', 'css', f))
    .join(''),
  'ginyu.js': () => leer('src', 'js', 'ginyu.js'),
  'iconos.json': () => leer('skills', 'ginyu', 'iconos.json')
};

const clasesDeJs = /^gyu-((seleccion|autocompletar|fecha)(-.+)?|input-hora|abierto|activo|placeholder|deshabilitado)$/;

function revisar() {
  const html = leer('docs', 'index.html');
  const usadas = new Set((html + leer('docs', 'docs.js')).match(/(?<![-\w])gyu-[a-z0-9-]+/g));
  for (const [, base, sufijos] of html.matchAll(/`(gyu-[a-z0-9-]+)`((?:, `-[a-z0-9-]+`)+)/g)) {
    const partes = base.split('-');
    for (const [, sufijo] of sufijos.matchAll(/`(-[a-z0-9-]+)`/g)) {
      for (let n = partes.length; n > 1; n--) usadas.add(partes.slice(0, n).join('-') + sufijo);
    }
  }
  const existentes = new Set(generados['ginyu.css']().match(/(?<=\.)gyu-[a-z0-9-]+/g));
  const faltan = [...existentes].filter(c => !usadas.has(c) && !clasesDeJs.test(c));
  const prefijo = process.env.GITHUB_ACTIONS ? '::warning::' : '';
  if (faltan.length) console.log(prefijo + 'Clases sin documentar en docs/index.html: ' + faltan.join(', '));
  else console.log('Todas las clases están documentadas.');
}

function armar(destino) {
  fs.rmSync(destino, { recursive: true, force: true });
  fs.cpSync(docs, destino, { recursive: true });
  for (const [nombre, contenido] of Object.entries(generados)) {
    fs.writeFileSync(path.join(destino, nombre), contenido());
  }
  console.log('Página armada en ' + destino);
}

function servir(puerto) {
  http.createServer((peticion, respuesta) => {
    try {
      const nombre = decodeURIComponent(peticion.url.split('?')[0]).slice(1) || 'index.html';
      const archivo = path.join(docs, nombre);
      const generado = Object.hasOwn(generados, nombre);
      if (!generado && !(archivo.startsWith(docs + path.sep) && fs.existsSync(archivo) && fs.statSync(archivo).isFile())) {
        respuesta.writeHead(404).end();
        return;
      }
      const cuerpo = generado ? generados[nombre]() : fs.readFileSync(archivo);
      respuesta.writeHead(200, {
        'content-type': tipos[path.extname(nombre)] || 'application/octet-stream',
        'cache-control': 'no-store'
      }).end(cuerpo);
    } catch (error) {
      console.error(error.message);
      respuesta.writeHead(500).end();
    }
  }).on('error', error => {
    console.error('No se pudo usar el puerto ' + puerto + ': ' + error.message);
    console.error('Prueba con otro: npm run docs -- 8792');
    process.exit(1);
  }).listen(puerto, '127.0.0.1', () => console.log('Página en http://localhost:' + puerto));
}

revisar();
if (process.argv[2] === '--armar') armar(path.join(raiz, '_sitio'));
else servir(Number(process.argv[2]) || 8791);
