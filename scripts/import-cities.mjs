import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const rows = readFileSync(process.argv[2], 'utf8').trim().split(/\r?\n/);
const compact = rows.map(line => {
  const [id, name, ascii, alternate, lat, lon, , , country, , , , , , population, , , zone] = line.split('\t');
  const aliases = alternate.split(',');
  const korean = aliases.filter(alias => /[가-힣]/.test(alias));
  return [id, name, ascii, country, lat, lon, zone, population, ...new Set([...korean, ...aliases.slice(0, 32)].filter(Boolean))].join('\t');
}).join('\n');
writeFileSync(new URL('../data/cities.tsv.gz', import.meta.url), gzipSync(compact));
