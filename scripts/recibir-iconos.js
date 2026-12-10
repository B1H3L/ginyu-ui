const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const skill = path.join(raiz, 'skills', 'ginyu');
const vistas = path.join(raiz, 'docs', 'img', 'iconos');
const { leerCatalogo, generarIndice, revisarPropuesta } = require(path.join(skill, 'iconos-nuevos.js'));

try {
  const evento = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const bloque = String(evento.issue.body || '').match(/```json\s*\n([\s\S]*?)\n\s*```/);
  if (!bloque) throw new Error('No se encontró el bloque ```json con los íconos.');

  const catalogo = leerCatalogo(skill);
  const nuevos = revisarPropuesta(JSON.parse(bloque[1]), catalogo);

  nuevos.forEach(icono => {
    const ultimo = catalogo.map(i => i.categoria).lastIndexOf(icono.categoria);
    catalogo.splice(ultimo + 1, 0, icono);
  });

  fs.writeFileSync(path.join(skill, 'iconos.json'), JSON.stringify(catalogo, null, 2) + '\n');
  fs.writeFileSync(path.join(skill, 'iconos.md'), generarIndice(catalogo));

  fs.mkdirSync(vistas, { recursive: true });
  nuevos.forEach(icono => {
    const svg = /<svg[^>]*\sxmlns=/.test(icono.svg) ? icono.svg : icono.svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    fs.writeFileSync(path.join(vistas, icono.id + '.svg'), svg + '\n');
  });

  console.log('Agregados: ' + nuevos.map(i => i.id).join(', '));
} catch (e) {
  fs.writeFileSync(path.join(raiz, 'motivo.txt'), 'No se pudo preparar el pull request: ' + e.message + '\n');
  console.error(e.message);
  process.exit(1);
}
