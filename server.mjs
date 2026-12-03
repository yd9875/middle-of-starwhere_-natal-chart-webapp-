import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { makeChart, signs } from './lib/astro.mjs';
import { buildForecast } from './lib/forecast.mjs';
import { normalizePlace, searchPlaces } from './lib/places.mjs';
import { buildReading } from './lib/reading.mjs';
import { buildDetailedReading } from './lib/detailed-reading.mjs';
import { isZone, todayIn, validDate } from './lib/time.mjs';

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 3000);
const cookieName = 'middle_of_starwhere_chart';
const legacyCookieName = 'middle_of_starwhere';
const units = new Set(['day', 'month', 'year']);
const publicUrl = process.env.PUBLIC_URL ? new URL(process.env.PUBLIC_URL) : null;
if (publicUrl && !['http:', 'https:'].includes(publicUrl.protocol)) throw new Error('PUBLIC_URL must use HTTP or HTTPS.');

const types = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', png: 'image/png', jpg: 'image/jpeg' };
const pages = new Set(['/', '/chart', '/reading', '/forecast']);
const staticFiles = new Set(['/style.css', '/app.js', '/chart.js', '/qrcode.js', '/assets/saturn.png', '/assets/orbit-banner.jpg']);

function sendJson(response, status, payload, extra = {}) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }).end(JSON.stringify(payload));
}

function cookie(name, value, age) {
  return `${name}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${publicUrl?.protocol === 'https:' ? '; Secure' : ''}`;
}

function normalizeProfile(input) {
  const nickname = typeof input?.nickname === 'string' ? input.nickname.trim() : '';
  const date = input?.date;
  const time = input?.time || '';
  const place = normalizePlace(input?.place);
  const today = todayIn(Date.now(), place?.zone || 'Pacific/Kiritimati');
  if (!nickname || nickname.length > 30) throw new Error('별명을 1~30글자로 입력해 주세요.');
  if (!validDate(date) || date < '1900-01-01' || date > today) throw new Error('1900년 1월 1일부터 오늘 사이의 생년월일을 입력해 주세요.');
  if (typeof time !== 'string' || (time && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))) throw new Error('출생 시각을 확인해 주세요.');
  return { nickname, date, time, place };
}

function readCookie(request, name) {
  return request.headers.cookie?.split(/;\s*/).find(item => item.startsWith(`${name}=`))?.slice(name.length + 1);
}

function readProfile(value) {
  try {
    return value ? normalizeProfile(JSON.parse(Buffer.from(value, 'base64url').toString())) : null;
  } catch {
    return null;
  }
}

async function readBody(request) {
  let bytes = 0;
  const chunks = [];
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes <= 8_192) chunks.push(chunk);
  }
  if (bytes > 8_192) throw new Error('입력 내용이 너무 길어요.');
  try {
    return JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    throw new Error('입력 내용을 읽을 수 없어요.');
  }
}

function chartData(profile) {
  const chart = makeChart(profile);
  return { profile, chart: { ...chart, signs, reading: { ...buildReading(chart), detailed: buildDetailedReading(chart) } } };
}

async function api(request, response, url) {
  const route = `${request.method} ${url.pathname}`;
  switch (route) {
    case 'GET /api/clock':
      return sendJson(response, 200, { epoch: Date.now(), zone: Intl.DateTimeFormat().resolvedOptions().timeZone, publicUrl: publicUrl?.href || null });
    case 'GET /api/places':
      return sendJson(response, 200, { places: searchPlaces(url.searchParams.get('q') || '') });
    case 'GET /api/profile': {
      const profile = readProfile(readCookie(request, cookieName));
      const legacy = readCookie(request, legacyCookieName);
      if (legacy === undefined) return sendJson(response, 200, profile ? chartData(profile) : null);
      const previous = profile ? null : readProfile(legacy);
      const data = profile ? chartData(profile) : previous ? { ...chartData(previous), needsStorageConsent: true } : null;
      return sendJson(response, 200, data, { 'Set-Cookie': cookie(legacyCookieName, '', 0) });
    }
    case 'POST /api/profile': {
      const input = await readBody(request);
      const profile = normalizeProfile(input);
      const data = chartData(profile);
      if (input.saveChart === true) {
        const value = Buffer.from(JSON.stringify(profile)).toString('base64url');
        return sendJson(response, 200, data, { 'Set-Cookie': cookie(cookieName, value, 31_536_000) });
      }
      return sendJson(response, 200, data);
    }
    case 'DELETE /api/profile':
      return sendJson(response, 200, { cleared: true }, { 'Set-Cookie': [cookie(cookieName, '', 0), cookie(legacyCookieName, '', 0)] });
    case 'GET /api/forecast':
    case 'POST /api/forecast': {
      let profile;
      try {
        profile = request.method === 'POST' ? normalizeProfile(await readBody(request)) : readProfile(readCookie(request, cookieName));
      } catch (error) {
        return sendJson(response, 400, { error: error.message });
      }
      if (!profile) return sendJson(response, 401, { error: '먼저 출생차트를 만들어 주세요.' });
      const unit = url.searchParams.get('unit');
      const date = url.searchParams.get('date');
      const zone = url.searchParams.get('zone');
      if (!units.has(unit) || !validDate(date) || date < '1900-01-01' || date > '2100-12-31' || !isZone(zone)) {
        return sendJson(response, 400, { error: '운세를 볼 날짜와 시간대를 확인해 주세요.' });
      }
      return sendJson(response, 200, { zone, periods: buildForecast(makeChart(profile), date, unit, zone) });
    }
    default:
      return sendJson(response, 404, { error: '요청한 경로를 찾을 수 없어요.' });
  }
}

const server = createServer(async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  try {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname.startsWith('/api/')) {
      if (request.headers['sec-fetch-site'] === 'cross-site') return sendJson(response, 403, { error: '앱에서 다시 시도해 주세요.' });
      return await api(request, response, url);
    }
    if (!['GET', 'HEAD'].includes(request.method)) return sendJson(response, 405, { error: '지원하지 않는 요청입니다.' });
    const path = pages.has(url.pathname) ? '/index.html' : url.pathname;
    if (path !== '/index.html' && !staticFiles.has(path)) return sendJson(response, 404, { error: '요청한 페이지를 찾을 수 없어요.' });
    const contents = await readFile(new URL(`./public${path}`, import.meta.url));
    response.writeHead(200, { 'Content-Type': types[path.split('.').at(-1)], 'Cache-Control': 'no-cache' }).end(request.method === 'HEAD' ? undefined : contents);
  } catch (error) {
    if (response.headersSent) return response.end();
    if (request.method === 'POST' && request.url === '/api/profile' && !error.code) return sendJson(response, 400, { error: error.message });
    console.error(error);
    return sendJson(response, 500, { error: '계산을 마치지 못했어요. 잠시 후 다시 시도해 주세요.' });
  }
});

server.listen(port, host, () => console.log(`Middle Of Starwhere: http://${host}:${server.address().port}`));
