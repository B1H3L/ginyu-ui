#!/usr/bin/env node
// Busca íconos en iconos.json sin cargar el catálogo en el contexto.
// Uso:
//   node icono.js <id|término> [...]   un id exacto imprime su SVG; un término lista candidatos (id, nombre, etiquetas)
//   node icono.js --lista [categoría]  lista id y nombre, sin SVG
const fs = require('fs');
const path = require('path');

const catalogo = JSON.parse(fs.readFileSync(path.join(__dirname, 'iconos.json'), 'utf8'));
const MAXIMO = 8;

const normalizar = t => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const linea = i => i.id + ' | ' + i.nombre + ' | ' + i.etiquetas;

function puntaje(icono, palabras) {
  const id = normalizar(icono.id);
  const nombre = normalizar(icono.nombre);
  const etiquetas = normalizar(icono.etiquetas).split(/\s+/);
  let total = 0;
  for (const p of palabras) {
    let mejor = 0;
    if (id === p) mejor = 10;
    else if (etiquetas.includes(p)) mejor = 6;
    else if (id.includes(p)) mejor = 4;
    else if (nombre.includes(p) || etiquetas.some(e => e.includes(p))) mejor = 2;
    if (!mejor) return 0;
    total += mejor;
  }
  return total;
}

function buscar(consulta) {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  return catalogo
    .map(i => ({ i, p: puntaje(i, palabras) }))
    .filter(r => r.p > 0)
    .sort((a, b) => b.p - a.p)
    .map(r => r.i);
}

const args = process.argv.slice(2);
if (!args.length) {
  console.error('Uso: node icono.js <id|término> [...]  |  node icono.js --lista [categoría]');
  process.exit(1);
}

if (args[0] === '--lista') {
  const categoria = args[1] ? normalizar(args[1]) : null;
  if (!categoria) {
    const cuentas = {};
    catalogo.forEach(i => { cuentas[i.categoria] = (cuentas[i.categoria] || 0) + 1; });
    Object.keys(cuentas).forEach(c => console.log(c + ' (' + cuentas[c] + ')'));
  } else {
    catalogo.filter(i => normalizar(i.categoria) === categoria).forEach(i => console.log(i.id + ' | ' + i.nombre));
  }
  process.exit(0);
}

let sinResultado = 0;
for (const consulta of args) {
  const exacto = catalogo.find(i => i.id === consulta);
  if (exacto) {
    console.log('## ' + exacto.id + ' — ' + exacto.nombre);
    console.log(exacto.svg);
    const variantes = catalogo.filter(i => i.id !== exacto.id && i.id.startsWith(exacto.id + '-'));
    if (variantes.length) console.log('Variantes: ' + variantes.map(i => i.id).join(', '));
    continue;
  }
  const hallados = buscar(consulta);
  if (!hallados.length) {
    console.log('## ' + consulta + ': sin resultados. Si no existe en el catálogo, avisar al usuario.');
    sinResultado++;
    continue;
  }
  console.log('## ' + consulta + ': candidatos (repetir con el id exacto para obtener el SVG)');
  hallados.slice(0, MAXIMO).forEach(i => console.log(linea(i)));
  if (hallados.length > MAXIMO) console.log('… y ' + (hallados.length - MAXIMO) + ' más: afinar el término.');
}
process.exit(sinResultado ? 2 : 0);
