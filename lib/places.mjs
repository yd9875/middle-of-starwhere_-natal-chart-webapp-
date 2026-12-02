import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { isZone } from './time.mjs';

const countries = new Intl.DisplayNames('ko', { type: 'region' });
const normalize = text => text.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase().replace(/[^\p{Letter}\p{Number}]/gu, '');
const localNames = {
  1835848: '서울', 1838524: '부산', 1843564: '인천', 1835329: '대구', 1841811: '광주',
  1835235: '대전', 1833747: '울산', 1846266: '제주', 1835553: '수원', 1845604: '전주',
  1845136: '청주', 1845825: '천안', 1839071: '포항', 1843137: '김해',
  1850147: '도쿄', 1853909: '오사카', 2643743: '런던', 2988507: '파리', 5128581: '뉴욕',
  5368361: '로스앤젤레스', 5391959: '샌프란시스코', 6167865: '토론토', 2147714: '시드니',
  1816670: '베이징', 1796236: '상하이', 1819729: '홍콩', 1668341: '타이베이', 1880252: '싱가포르',
  1609350: '방콕', 2643123: '맨체스터', 2950159: '베를린', 3169070: '로마', 3117735: '마드리드',
};

const cities = gunzipSync(readFileSync(new URL('../data/cities.tsv.gz', import.meta.url))).toString().trim().split('\n').map(line => {
  const [id, name, ascii, country, lat, lon, zone, population, ...aliases] = line.split('\t');
  const local = localNames[id] || aliases.find(alias => /^[가-힣][가-힣\s]+$/.test(alias));
  const label = local || name;
  const region = countries.of(country);
  const names = [...new Set([label, name, ascii, ...aliases].map(normalize))];
  return {
    place: { id, label, name, region, lat: Number(lat), lon: Number(lon), zone },
    names, regionKey: normalize(region), weight: Math.log10(Number(population) || 1),
  };
});
const byId = new Map(cities.map(city => [city.place.id, city.place]));

export function searchPlaces(raw) {
  const query = normalize(raw.slice(0, 100));
  if (query.length < 2) return [];
  const results = [];
  for (const city of cities) {
    let rank = city.regionKey === query ? 2 : 0;
    for (const name of city.names) {
      if (name === query) { rank = 8; break; }
      if (name.startsWith(query)) rank = Math.max(rank, 5);
      else if (query.length >= 3 && name.includes(query)) rank = Math.max(rank, 3);
    }
    if (rank) results.push({ place: city.place, score: rank * 10 + city.weight });
  }
  return results.sort((a, b) => b.score - a.score).slice(0, 8).map(item => item.place);
}

export function normalizePlace(input) {
  if (input === null || input === undefined) return null;
  if (input.id !== 'custom') {
    const place = byId.get(String(input.id));
    if (!place || !isZone(place.zone)) throw new Error('검색 목록에서 출생지를 다시 선택해 주세요.');
    return place;
  }
  const label = typeof input.label === 'string' ? input.label.trim().slice(0, 80) : '';
  const { lat, lon, zone } = input;
  if (!label || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180 || !isZone(zone)) {
    throw new Error('직접 입력한 도시 이름, 위도·경도, 시간대를 확인해 주세요.');
  }
  return { id: 'custom', label, lat, lon, zone };
}
