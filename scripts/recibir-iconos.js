const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const skill = path.join(raiz, 'skills', 'ginyu');
const { leerCatalogo, revisarPropuesta, archivosConIconos } = require(path.join(skill, 'iconos-nuevos.js'));

try {
  const evento = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const bloque = String(evento.issue.body || '').match(/```json\s*\n([\s\S]*?)\n\s*```/);
  if (!bloque) throw new Error('No se encontró el bloque ```json con los íconos.');

  const catalogo = leerCatalogo(skill);
  const nuevos = revisarPropuesta(JSON.parse(bloque[1]), catalogo);

  Object.entries(archivosConIconos(catalogo, nuevos)).forEach(([ruta, contenido]) => {
    const destino = path.join(raiz, ruta);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, contenido);
  });

  console.log('Agregados: ' + nuevos.map(i => i.id).join(', '));
} catch (e) {
  fs.writeFileSync(path.join(raiz, 'motivo.txt'), 'No se pudo preparar el pull request: ' + e.message + '\n');
  console.error(e.message);
  process.exit(1);
}
