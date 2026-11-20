'use strict';
/* Genera data/poemas.json con los 19 poemas iniciales (2023-2026), copiados del blog.
 * Fuente: seed-data.json (id, fecha, titulo, texto, enlace, imagen, visible).
 *
 * Uso:  npm run seed            (no pisa datos existentes)
 *       node seed.js --force    (los reemplaza; borra los cambios hechos desde el panel)
 *       node seed.js --merge    (suma los que faltan, sin tocar lo existente; hace copia de seguridad antes)
 *       node seed.js --merge --antes-de=2023   (idem, pero solo poemas anteriores a 2023)
 */
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const ARCHIVO = path.join(DATA_DIR, 'poemas.json');
const ORIGEN = path.join(__dirname, 'seed-data.json');

// Escritura atomica: se escribe a un temporal y se renombra, asi nunca queda un JSON a medias.
function escribirAtomico(destino, datos) {
  const tmp = destino + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(datos, null, 2));
  fs.renameSync(tmp, destino);
}

// Crea data/poemas.json si no existe (o siempre, con force). Devuelve true si escribio.
function sembrar(force = false) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(ARCHIVO) && !force) return false;
  escribirAtomico(ARCHIVO, JSON.parse(fs.readFileSync(ORIGEN, 'utf8')));
  return true;
}

// Agrega a data/poemas.json los poemas del seed que todavia no estan (se comparan por id y por enlace),
// SIN tocar los que ya existen ni lo editado desde el panel. Antes hace una copia de seguridad en data/.
// antesDe ('2023', por ejemplo) limita a los poemas con fecha anterior: asi no reaparece un poema reciente
// que alguien borro desde el panel. Devuelve cuantos agrego.
function fusionar(antesDe) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const seed = JSON.parse(fs.readFileSync(ORIGEN, 'utf8'));
  if (!fs.existsSync(ARCHIVO)) { escribirAtomico(ARCHIVO, seed); return seed.length; }
  const actual = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8'));
  const ids = new Set(actual.map((p) => p.id));
  const enlaces = new Set(actual.map((p) => p.enlace).filter(Boolean));
  const nuevos = seed.filter((p) => !ids.has(p.id) && !enlaces.has(p.enlace) && (!antesDe || p.fecha < antesDe));
  if (!nuevos.length) return 0;
  fs.copyFileSync(ARCHIVO, `${ARCHIVO}.bak-${Date.now()}`);
  // Del mas nuevo al mas viejo (sort estable: no mueve los que ya estaban a igual fecha)
  const todos = [...actual, ...nuevos].sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0));
  escribirAtomico(ARCHIVO, todos);
  return nuevos.length;
}

module.exports = { ARCHIVO, DATA_DIR, escribirAtomico, sembrar, fusionar };

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--merge')) {
    const antes = (args.find((a) => a.startsWith('--antes-de=')) || '').split('=')[1];
    const n = fusionar(antes);
    console.log(n ? `${n} poema(s) agregado(s) a data/poemas.json (copia de seguridad: data/poemas.json.bak-*).` : 'No faltaba ningun poema: data/poemas.json queda igual.');
  } else {
    const force = args.includes('--force');
    console.log(sembrar(force) ? 'data/poemas.json creado.' : 'data/poemas.json ya existe (usa --force para reemplazarlo o --merge para sumar los que faltan).');
  }
}
