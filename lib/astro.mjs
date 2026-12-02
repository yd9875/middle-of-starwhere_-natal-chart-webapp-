import Astronomy from '../vendor/astronomy.cjs';
import { birthWindow } from './time.mjs';

export const signs = ['양자리', '황소자리', '쌍둥이자리', '게자리', '사자자리', '처녀자리', '천칭자리', '전갈자리', '사수자리', '염소자리', '물병자리', '물고기자리'];
export const bodies = {
  Sun: '태양', Moon: '달', Mercury: '수성', Venus: '금성', Mars: '화성',
  Jupiter: '목성', Saturn: '토성', Uranus: '천왕성', Neptune: '해왕성', Pluto: '명왕성',
};
export const points = { ...bodies, ASC: '상승점', MC: '미드헤븐' };
export const aspects = [
  { angle: 0, name: '합', english: 'Conjunction', glyph: '☌', orb: 7 },
  { angle: 60, name: '섹스타일', english: 'Sextile', glyph: '⚹', orb: 4 },
  { angle: 90, name: '스퀘어', english: 'Square', glyph: '□', orb: 6 },
  { angle: 120, name: '트라인', english: 'Trine', glyph: '△', orb: 6 },
  { angle: 180, name: '대립', english: 'Opposition', glyph: '☍', orb: 7 },
];
const rad = Math.PI / 180;
export const wrap = x => (x % 360 + 360) % 360;
export const signed = x => wrap(x + 180) - 180;
export const separation = (a, b) => Math.abs(signed(a - b));
export const signOf = lon => Math.floor(wrap(lon) / 30);
const hour = 3_600_000;

export function positions(epoch, selected = Object.keys(bodies)) {
  const date = new Date(epoch);
  return Object.fromEntries(selected.map(body => {
    if (body === 'Sun') return [body, wrap(Astronomy.SunPosition(date).elon)];
    if (body === 'Moon') return [body, wrap(Astronomy.EclipticGeoMoon(date).lon)];
    return [body, wrap(Astronomy.Ecliptic(Astronomy.GeoVector(body, date, true)).elon)];
  }));
}

function angles(epoch, { lat, lon }) {
  const date = new Date(epoch);
  const theta = wrap(Astronomy.SiderealTime(date) * 15 + lon) * rad;
  // Mean obliquity for the horizon transformation.
  const centuries = (epoch - Date.UTC(2000, 0, 1, 12)) / 8.64e7 / 36525;
  const eps = (23.43929111 - 0.013004167 * centuries) * rad;
  const a = Math.cos(lat * rad) * Math.cos(theta);
  const b = Math.cos(lat * rad) * Math.sin(theta) * Math.cos(eps) + Math.sin(lat * rad) * Math.sin(eps);
  let asc = Math.atan2(a, -b);
  const east = -Math.sin(theta) * Math.cos(asc) + Math.cos(theta) * Math.cos(eps) * Math.sin(asc);
  if (east < 0) asc += Math.PI;
  return { ASC: wrap(asc / rad), MC: wrap(Math.atan2(Math.sin(theta), Math.cos(theta) * Math.cos(eps)) / rad) };
}

const houseOf = (lon, start) => Math.floor(wrap(lon - start) / 30) + 1;

export function makeChart(profile) {
  const { start, end, instants } = birthWindow(profile);
  const exact = start === end;
  const epochs = instants || Array.from({ length: Math.ceil((end - start) / hour) + 1 }, (_, index) => Math.min(end, start + index * hour));
  const samples = epochs.map(epoch => positions(epoch));
  const representative = exact ? samples[0] : positions((start + end) / 2);
  const axes = exact && Math.abs(profile.place.lat) < 90 ? angles(start, profile.place) : null;
  const houseStart = axes ? signOf(axes.ASC) * 30 : null;
  const placements = Object.entries(representative).map(([key, lon]) => {
    const longitudes = samples.map(sample => sample[key]);
    const candidates = [...new Set(longitudes.map(signOf))];
    return {
      key, name: bodies[key], lon, sign: candidates.length === 1 ? candidates[0] : null,
      candidates, uncertainty: Math.max(...longitudes.map(sample => separation(sample, lon))),
      house: axes ? houseOf(lon, houseStart) : null,
    };
  });
  if (axes) {
    for (const [key, lon] of Object.entries(axes)) {
      placements.push({ key, name: points[key], lon, sign: signOf(lon), candidates: [signOf(lon)], uncertainty: 0, house: houseOf(lon, houseStart) });
    }
  }
  const matches = [];
  for (const [index, a] of placements.entries()) {
    for (const b of placements.slice(index + 1)) {
      const gap = separation(a.lon, b.lon);
      const uncertainty = a.uncertainty + b.uncertainty;
      const rule = aspects.find(item => Math.abs(gap - item.angle) + uncertainty <= item.orb);
      if (rule) matches.push({ a: a.key, b: b.key, angle: rule.angle, name: rule.name, english: rule.english, glyph: rule.glyph, orb: Math.abs(gap - rule.angle), uncertainty });
    }
  }
  matches.sort((a, b) => a.orb - b.orb);
  return {
    exact, houseStart, placements, aspects: matches,
    missing: { time: !profile.time, place: !profile.place, ambiguous: Boolean(instants?.length > 1), polar: Boolean(exact && !axes) },
  };
}
