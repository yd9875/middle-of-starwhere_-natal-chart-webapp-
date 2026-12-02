const hourMs = 3_600_000;
const formatters = new Map();

export const todayIn = (epoch, zone) => {
  const { year, month, day } = zonedParts(epoch, zone);
  return `${year}-${month}-${day}`;
};

function zonedParts(epoch, zone) {
  if (!formatters.has(zone)) {
    formatters.set(zone, new Intl.DateTimeFormat('en-CA', {
      timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
    }));
  }
  return Object.fromEntries(formatters.get(zone).formatToParts(epoch)
    .filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
}

export function isZone(zone) {
  if (typeof zone !== 'string' || !/^[A-Za-z0-9/_+\-]{1,80}$/.test(zone)) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const epoch = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(epoch) && new Date(epoch).toISOString().slice(0, 10) === value;
}

export function civilOffsets(date, time, zone) {
  const wall = Date.parse(`${date}T${time}:00Z`);
  const offsets = new Set();
  for (const delta of [-36, 0, 36]) {
    const epoch = wall + delta * hourMs;
    const { year, month, day, hour, minute, second } = zonedParts(epoch, zone);
    offsets.add(Date.parse(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`) - epoch);
  }
  return [...offsets].map(offset => wall - offset).filter(epoch => {
    const { year, month, day, hour, minute } = zonedParts(epoch, zone);
    return `${year}-${month}-${day} ${hour}:${minute}` === `${date} ${time}`;
  }).sort((a, b) => a - b);
}

export function shiftDate(date, unit, count) {
  const [year, month, day] = date.split('-').map(Number);
  if (unit === 'year') return `${year + count}-01-01`;
  const epoch = unit === 'month' ? Date.UTC(year, month - 1 + count, 1) : Date.UTC(year, month - 1, day + count);
  return new Date(epoch).toISOString().slice(0, 10);
}

function dayBoundary(date, zone) {
  const [midnight] = civilOffsets(date, '00:00', zone);
  if (midnight !== undefined) return midnight;
  // A civil date can begin after midnight, or be skipped in its entirety.
  let low = Date.parse(`${date}T00:00:00Z`) - 36 * hourMs;
  let high = low + 72 * hourMs;
  while (high - low > 1) {
    const mid = Math.floor((high + low) / 2);
    if (todayIn(mid, zone) < date) low = mid;
    else high = mid;
  }
  return high;
}

export function periodBounds(date, unit, zone) {
  const first = unit === 'day' ? date : unit === 'month' ? `${date.slice(0, 7)}-01` : `${date.slice(0, 4)}-01-01`;
  const endDate = shiftDate(first, unit, 1);
  return { first, endDate, start: dayBoundary(first, zone), end: dayBoundary(endDate, zone) };
}

export function birthWindow({ date, time, place }) {
  if (time && place) {
    const instants = civilOffsets(date, time, place.zone);
    if (!instants.length) throw new Error('이 출생지에서는 선택한 시각이 시간대 변경으로 건너뛰어졌어요. 출생 시각을 확인해 주세요.');
    return { start: instants[0], end: instants.at(-1), instants };
  }
  if (place) {
    const bounds = periodBounds(date, 'day', place.zone);
    if (bounds.start === bounds.end) throw new Error('이 출생지에서는 선택한 날짜가 시간대 변경으로 건너뛰어졌어요.');
    return { start: bounds.start, end: bounds.end - 1 };
  }
  // Include the civil offsets in use over the supported date range.
  const start = Date.parse(`${date}T${time || '00:00'}:00Z`);
  const end = time ? start : start + 24 * hourMs - 1;
  return { start: start - 15 * hourMs, end: end + 13 * hourMs };
}
