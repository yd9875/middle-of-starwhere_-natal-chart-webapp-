import { aspects, points, positions, signed } from './astro.mjs';
import { houseTopics, themes } from './reading.mjs';
import { periodBounds, shiftDate, todayIn } from './time.mjs';

const hour = 3_600_000;
const settings = {
  day: { bodies: ['Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'], step: hour / 2, orb: 2.5, limit: 3, count: 2 },
  month: { bodies: ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], step: 6 * hour, orb: 2.5, limit: 5, count: 2 },
  year: { bodies: ['Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'], step: 12 * hour, orb: 3, limit: 8, count: 1 },
};
const emphasis = ['Sun', 'Moon', 'ASC', 'MC', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];
const gloss = {
  Sun: ['선택의 기준이 선명해지는', '다른 사람의 기대와 내 방향이 부딪힐 수 있는'],
  Moon: ['감정이나 몸의 신호가 또렷해지는', '평소보다 작은 변화에도 마음이 움직일 수 있는'],
  Mercury: ['생각을 정리하고 말을 건네기 좋은', '말의 속도나 정보량을 조절할 필요가 있는'],
  Venus: ['호감이나 취향을 표현하기 좋은', '상대의 기대와 내 취향을 맞춰볼 필요가 있는'],
  Mars: ['계획을 행동으로 옮기기 좋은', '서두르거나 말을 단정 짓기 쉬운'],
  Jupiter: ['경험을 넓힐 계기를 만나기 쉬운', '여러 가능성 중 감당할 범위를 고를 필요가 있는'],
  Saturn: ['노력을 꾸준한 형태로 만들기 좋은', '책임의 크기나 일정의 현실성을 점검할 필요가 있는'],
  Uranus: ['새로운 방식을 시험하기 좋은', '평소의 순서가 흔들릴 때 대안을 생각해 둘 필요가 있는'],
  Neptune: ['상상력과 감각을 창작에 쓰기 좋은', '바라는 것과 확인한 사실을 구분할 필요가 있는'],
  Pluto: ['오래된 패턴을 알아차리고 정리하기 좋은', '과도한 통제나 몰입을 점검할 필요가 있는'],
};
const tension = new Set([90, 180]);

// Find each directed angle crossing even when it occurs between sample times.
function tracks(lons, epochs, target, rule, orb) {
  const ranges = [];
  let active = null;
  const append = (left, right, peak, distance) => {
    if (active && left <= active.end + 1) {
      active.end = right;
      if (distance < active.distance) Object.assign(active, { peak, distance });
      return;
    }
    active = { start: left, end: right, peak, distance };
    ranges.push(active);
  };
  for (let i = 1; i < epochs.length; i++) {
    const a = signed(lons[i - 1] - target - rule);
    const b = a + signed(lons[i] - lons[i - 1]);
    if (Math.min(a, b) > orb || Math.max(a, b) < -orb) continue;
    const diff = b - a;
    const clamp = value => Math.max(0, Math.min(1, value));
    const time = ratio => Math.round(epochs[i - 1] + (epochs[i] - epochs[i - 1]) * ratio);
    const left = diff ? clamp((-orb - a) / diff) : 0;
    const right = diff ? clamp((orb - a) / diff) : 1;
    const peak = diff ? clamp(-a / diff) : 0;
    append(time(Math.min(left, right)), time(Math.max(left, right)), time(peak), Math.abs(a + diff * peak));
  }
  return ranges;
}

function describe(match, zone, period) {
  const { body, target, aspect, start, end, peak, distance } = match;
  const [topic, , advice] = themes[target.key];
  const tense = tension.has(aspect.angle);
  const scope = target.house ? ` 출생차트의 ${target.house}하우스에 닿으므로 ${houseTopics[target.house - 1]}에서 떠올려볼 수 있어요.` : '';
  const segmentDate = epoch => todayIn(Math.min(epoch, period.end - 1), zone);
  return {
    body, target: target.key, aspect: aspect.name, glyph: aspect.glyph, topic, tense,
    link: `트랜싯 ${points[body]} ${aspect.glyph} 출생 ${points[target.key]}`,
    start, end, peak, distance, uncertainty: target.uncertainty,
    startDate: segmentDate(start), endDate: segmentDate(end), peakDate: segmentDate(peak),
    clippedStart: start === period.start, clippedEnd: end === period.end,
    text: `‘${topic}’에서 ${gloss[body][Number(tense)]} 흐름으로 읽어요.${scope}`,
    advice: tense ? `반응이 빨라질 때는 한 번 숨을 고르고 다음 행동을 골라보세요. ${advice}` : advice,
  };
}

function readPeriod(chart, period, unit, zone, config) {
  if (period.start === period.end) {
    return { ...period, skipped: true, entries: [], summary: '선택한 시간대에서는 이 날짜가 시간대 변경으로 건너뛰어졌어요.' };
  }
  const epochs = Array.from({ length: Math.ceil((period.end - period.start) / config.step) + 1 }, (_, i) => Math.min(period.end, period.start + i * config.step));
  const sample = epochs.map(epoch => positions(epoch, config.bodies));
  const targets = chart.placements.filter(item => item.uncertainty < config.orb && (unit !== 'day' || emphasis.includes(item.key)));
  const matches = [];
  for (const body of config.bodies) {
    const longitudes = sample.map(row => row[body]);
    for (const target of targets) {
      for (const aspect of aspects) {
        const orb = config.orb - target.uncertainty;
        const directions = aspect.angle === 0 || aspect.angle === 180 ? [aspect.angle] : [aspect.angle, -aspect.angle];
        for (const direction of directions) {
          for (const match of tracks(longitudes, epochs, target.lon, direction, orb)) {
            const targetWeight = emphasis.indexOf(target.key);
            const score = match.distance + target.uncertainty * 1.4 + (targetWeight < 0 ? 1.35 : targetWeight * 0.085) + (aspect.angle === 60 ? 0.35 : 0) + (match.peak === period.start || match.peak === period.end ? 0.4 : 0) - (unit === 'day' && body === 'Moon' ? 0.25 : 0);
            matches.push({ body, target, aspect, ...match, score });
          }
        }
      }
    }
  }
  matches.sort((a, b) => a.score - b.score);
  const selected = [];
  for (const match of matches) {
    const duplicate = selected.some(previous => previous.body === match.body && previous.target.key === match.target.key && (unit === 'day' || Math.abs(previous.peak - match.peak) < 7 * 24 * hour));
    if (!duplicate) selected.push(match);
    if (selected.length === config.limit) break;
  }
  const entries = selected.map(match => describe(match, zone, period));
  const first = entries[0];
  return { ...period, entries, summary: first ? `이 기간의 주요 주제는 ${first.topic}입니다. ${first.text}` : '현재 확인 가능한 출생차트 지점에서 이 기간에 기준을 충족하는 주요 트랜싯은 없어요.', advice: first ? first.advice : '평소 루틴을 이어가며 마음에 남는 일 한 가지를 기록해 보세요.' };
}

export function buildForecast(chart, date, unit, zone) {
  const config = settings[unit];
  return Array.from({ length: config.count }, (_, i) => {
    const period = periodBounds(i ? shiftDate(date, unit, i) : date, unit, zone);
    return readPeriod(chart, period, unit, zone, config);
  });
}
