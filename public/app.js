import { chartFile, downloadFile, drawChart, glyphs } from './chart.js';

const app = document.querySelector('#app');
const dialog = document.querySelector('#dialog');
const dialogBody = document.querySelector('#dialog-body');
const announce = document.querySelector('#announce');
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Seoul';
function toDate(epoch, timeZone = zone) {
  const parts = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone }).formatToParts(epoch);
  const fields = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${fields.year}-${fields.month}-${fields.day}`;
}
const unitLabels = { day: '일간', month: '월간', year: '연간' };
const unitDate = { day: '날짜', month: '달', year: '연도' };
let data = null;
let clock = null;
let unit = 'day';
let selectedDates = {};
let forecastRequest = null;

async function api(path, options = {}) {
  const response = await fetch(path, { signal: AbortSignal.timeout(15_000), ...options });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload?.error || '다시 시도해 주세요.');
  return payload;
}

function postJson(path, body, options = {}) {
  return api(path, { ...options, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

function openDialog(title, html) {
  document.querySelector('#dialog-title').textContent = title;
  dialogBody.innerHTML = html;
  if (!dialog.open) dialog.showModal();
}

function askChartStorage() {
  dialog.returnValue = '';
  openDialog('출생차트 저장용 쿠키에 동의하시나요?', `
    <p>동의하면 별명과 출생 정보를 이 브라우저의 쿠키에 1년 동안 저장해요. 같은 브라우저로 다음에 접속하면 저장된 출생차트를 바로 볼 수 있어요.</p>
    <p>동의하지 않아도 지금 차트와 운세를 볼 수 있어요.</p>
    <form method="dialog" class="dialog-actions">
      <button class="button primary" value="save">동의하고 저장</button>
      <button class="button soft" value="skip" autofocus>저장하지 않고 계속</button>
    </form>`);
  return new Promise(resolve => dialog.addEventListener('close', () => resolve(dialog.returnValue), { once: true }));
}

function navigate(path, replace = false) {
  if (path !== location.pathname) history[replace ? 'replaceState' : 'pushState']({}, '', path);
  render(true);
}

function render(focus = false) {
  forecastRequest?.abort();
  const path = location.pathname;
  if (!data && path !== '/') history.replaceState({}, '', '/');
  if (data && path === '/') history.replaceState({}, '', '/chart');
  app.removeAttribute('aria-busy');
  if (!data) renderHome();
  else if (path === '/reading') renderReading();
  else if (path === '/forecast') renderForecast();
  else renderChart();
  if (focus) {
    window.scrollTo(0, 0);
    app.querySelector('h1')?.focus({ preventScroll: true });
  }
}

function renderHome() {
  app.innerHTML = `
    <div class="welcome page-enter">
      <section class="space-panel" aria-label="행성과 우주비행사 일러스트">
        <img src="/assets/saturn.png" width="1672" height="941" alt="별이 떠 있는 보랏빛 우주에서 분홍색 토성 곁을 떠다니는 작은 우주비행사" fetchpriority="high">
        <span class="sky-star sky-star-first" aria-hidden="true">✦</span><span class="sky-star sky-star-second" aria-hidden="true">✧</span>
        <div class="space-copy"><span class="space-kicker">나만의 출생차트</span><h2>별들이 기억하는<br>나의 시작.</h2><p>태어난 순간의 하늘을 지도로 펼쳐 보세요.</p></div>
      </section>
      <section class="birth-card">
        <div class="birth-heading"><span class="heading-star" aria-hidden="true">✦</span><h1 tabindex="-1">당신의 우주에<br>대해 알려주세요.</h1></div>
        <form id="birth-form" class="birth-form">
          <div class="field"><label for="nickname">별명</label><input type="text" id="nickname" name="nickname" placeholder="무엇이라고 불러드릴까요?" required maxlength="30" autocomplete="off"></div>
          <div class="form-row">
            <div class="field"><label for="birth-date">생년월일</label><input type="date" id="birth-date" name="date" min="1900-01-01" ${clock ? `max="${toDate(clock.epoch, 'Pacific/Kiritimati')}"` : ''} required></div>
            <div class="field"><label for="birth-time">출생 시각 <span class="optional">선택</span></label><input type="time" id="birth-time" name="time" aria-describedby="missing-note"></div>
          </div>
          <div class="field place-field">
            <label for="birth-place">출생 장소 <span class="optional">선택</span></label>
            <div class="place-box"><span class="search-icon" aria-hidden="true"></span><input type="search" id="birth-place" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="place-results" placeholder="도시 검색 (예: 서울, 도쿄)" autocomplete="off" maxlength="100" aria-describedby="missing-note"></div>
            <ul id="place-results" class="place-results" role="listbox" aria-label="검색된 출생 도시" hidden></ul>
            <p class="place-status" id="place-status" role="status" hidden></p>
            <button type="button" id="custom-toggle" class="text-button small-text" aria-expanded="false" aria-controls="custom-place">좌표와 시간대 직접 입력</button>
            <div class="custom-place" id="custom-place" hidden>
              <label for="custom-city">도시 이름</label><input type="text" id="custom-city" maxlength="80" placeholder="도시 이름" autocomplete="off">
              <div class="form-row"><div class="field"><label for="latitude">위도</label><input type="number" id="latitude" min="-90" max="90" step="any" placeholder="37.566"></div><div class="field"><label for="longitude">경도</label><input type="number" id="longitude" min="-180" max="180" step="any" placeholder="126.9784"></div></div>
              <label for="custom-zone">시간대 (IANA 이름)</label><input type="text" id="custom-zone" list="zones" placeholder="Asia/Seoul" autocomplete="off" maxlength="80"><datalist id="zones"></datalist>
            </div>
          </div>
          <p class="missing-note" id="missing-note"><span aria-hidden="true">☾</span> 시각이나 장소를 모르면 비워 두세요. 상승점과 하우스가 빠지고, 달 등의 별자리는 후보로 표시될 수 있어요.</p>
          <p class="error" id="form-error" role="alert" hidden></p>
          <button class="button primary submit" type="submit"><span aria-hidden="true">✦</span> 내 출생차트 만들기</button>
        </form>
      </section>
    </div>`;
  bindBirthForm();
}

function bindBirthForm() {
  const form = document.querySelector('#birth-form');
  const city = document.querySelector('#birth-place');
  const list = document.querySelector('#place-results');
  const placeStatus = document.querySelector('#place-status');
  const custom = document.querySelector('#custom-place');
  const toggle = document.querySelector('#custom-toggle');
  const error = document.querySelector('#form-error');
  let selected = null;
  let timer;
  let places = [];
  let active = -1;
  let sequence = 0;

  function setList(open) {
    list.hidden = !open;
    city.setAttribute('aria-expanded', String(open));
    if (!open) {
      city.removeAttribute('aria-activedescendant');
      active = -1;
    }
  }

  function choose(index) {
    const place = places[index];
    if (!place) return;
    selected = place;
    city.value = `${place.label}, ${place.region}`;
    city.setCustomValidity('');
    placeStatus.hidden = true;
    setList(false);
  }

  async function search(token, query) {
    try {
      const result = await api(`/api/places?${new URLSearchParams({ q: query })}`);
      if (token !== sequence || !form.isConnected) return;
      places = result.places;
      list.innerHTML = places.map((place, index) => `<li role="option" aria-selected="false" id="place-${index}" data-place="${index}"><strong>${escape(place.label)}</strong><span>${escape(place.region)}${place.name !== place.label ? ` · ${escape(place.name)}` : ''}</span></li>`).join('');
      setList(Boolean(places.length) && document.activeElement === city);
      placeStatus.textContent = places.length ? '' : '검색 결과가 없어요. 다른 이름으로 검색하거나 좌표를 직접 입력해 주세요.';
      placeStatus.hidden = Boolean(places.length);
    } catch {
      if (token !== sequence) return;
      placeStatus.textContent = '도시를 검색하지 못했어요. 다시 입력해 주세요.';
      placeStatus.hidden = false;
    }
  }

  city.addEventListener('input', () => {
    selected = null;
    city.setCustomValidity('');
    places = [];
    setList(false);
    placeStatus.hidden = true;
    clearTimeout(timer);
    const token = ++sequence;
    const query = city.value.trim();
    if ([...query.normalize('NFKD')].length >= 2) timer = setTimeout(() => search(token, query), 170);
  });
  city.addEventListener('focus', () => { if (!selected && places.length) setList(true); });
  city.addEventListener('blur', () => setList(false));
  city.addEventListener('keydown', event => {
    if (event.key === 'Escape') { setList(false); return; }
    if (list.hidden) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      choose(active < 0 ? 0 : active);
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      active = active < 0 ? (event.key === 'ArrowDown' ? 0 : places.length - 1) : (active + (event.key === 'ArrowDown' ? 1 : -1) + places.length) % places.length;
      [...list.children].forEach((option, index) => option.setAttribute('aria-selected', String(index === active)));
      city.setAttribute('aria-activedescendant', `place-${active}`);
      list.children[active]?.scrollIntoView({ block: 'nearest' });
    }
  });
  list.addEventListener('pointerdown', event => { if (event.target.closest('[data-place]')) event.preventDefault(); });
  list.addEventListener('click', event => {
    const option = event.target.closest('[data-place]');
    if (option) choose(Number(option.dataset.place));
  });
  toggle.addEventListener('click', () => {
    const opening = custom.hidden;
    custom.hidden = !opening;
    toggle.setAttribute('aria-expanded', String(opening));
    toggle.textContent = opening ? '검색 목록 사용' : '좌표와 시간대 직접 입력';
    city.disabled = opening;
    city.setCustomValidity('');
    setList(false);
    placeStatus.hidden = true;
    for (const input of custom.querySelectorAll('input')) { input.disabled = !opening; input.required = opening; }
    if (opening) {
      const options = [...new Set(['Asia/Seoul', zone, ...(Intl.supportedValuesOf?.('timeZone') || [])])];
      document.querySelector('#zones').replaceChildren(...options.map(value => Object.assign(document.createElement('option'), { value })));
      document.querySelector('#custom-city').focus();
    } else city.focus();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (custom.hidden && city.value.trim() && !selected) {
      city.setCustomValidity('검색 결과에서 출생 도시를 선택하거나 검색칸을 비워 주세요.');
      city.reportValidity();
      return;
    }
    const place = custom.hidden ? selected && { id: selected.id } : {
      id: 'custom', label: document.querySelector('#custom-city').value,
      lat: document.querySelector('#latitude').valueAsNumber, lon: document.querySelector('#longitude').valueAsNumber, zone: document.querySelector('#custom-zone').value.trim(),
    };
    const values = Object.fromEntries(new FormData(form));
    const choice = await askChartStorage();
    if (!choice || !form.isConnected) return;
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    error.hidden = true;
    submit.textContent = '별의 자리를 계산하고 있어요…';
    try {
      data = await postJson('/api/profile', { ...values, place, saveChart: choice === 'save' });
      selectedDates = {};
      unit = 'day';
      navigate('/chart');
    } catch (problem) {
      error.textContent = problem.message;
      error.hidden = false;
      submit.disabled = false;
      submit.innerHTML = '<span aria-hidden="true">✦</span> 내 출생차트 만들기';
    }
  });
}

const named = () => `${escape(data.profile.nickname)}님`;
const resetButton = '<button class="text-button reset-button" data-reset>처음부터 다시 시작</button>';
const backButton = '<button class="button back-button" data-go="/chart"><span aria-hidden="true">✦</span> 내 출생차트로 돌아가기</button>';

function limits(chart) {
  const missing = chart.missing;
  if (missing.polar) return '극점에서는 경도에 따른 지역 지평을 정할 수 없어 상승점과 하우스를 표시하지 않아요.';
  if (missing.ambiguous) return '서머타임 변경으로 출생 시각이 두 번 나타난 날이에요. 두 시각의 가능한 배치를 계산했으며 상승점과 하우스는 생략했어요.';
  const what = [missing.time && '시각', missing.place && '장소'].filter(Boolean).join('·');
  return what ? `출생 ${what} 없이 계산했어요. 원형 차트는 가능한 시간 범위의 대표 배치를 표시해요. 상승점·미드헤븐·하우스와 불확실한 해석은 생략했어요.` : '';
}

function renderChart() {
  const { chart, profile } = data;
  const { reading } = chart;
  const birthLabel = [profile.date.replaceAll('-', '. '), profile.time, profile.place?.label].filter(Boolean).map(escape).join(' · ');
  const limitation = limits(chart);
  app.innerHTML = `<div class="result-page page-enter">
    <header class="page-heading"><span class="heading-star" aria-hidden="true">✦</span><h1 tabindex="-1">${named()}의 출생차트</h1><p>${birthLabel}</p></header>
    ${limitation ? `<p class="notice">${limitation}</p>` : ''}
    <div class="chart-grid">
      <section class="panel wheel-panel">
        <div class="wheel-legend"><span><i class="dot-purple"></i> 조화의 각</span><span><i class="dot-pink"></i> 긴장의 각</span></div>
        <canvas id="wheel" aria-label="행성 위치와 각도를 표시한 원형 출생차트. 아래 행성 배치 목록에서 같은 정보를 읽을 수 있습니다." role="img"></canvas>
        <div class="chart-actions"><button class="button soft" id="download-chart"><span aria-hidden="true">⇩</span> 이미지 저장</button><button class="button soft" id="share-chart"><span aria-hidden="true">◇</span> QR로 공유</button></div>
      </section>
      <section class="panel summary-panel">
        <span class="section-tag">차트 한눈에 보기</span><h2>${reading.headline}</h2><p class="summary-copy">${reading.summary}</p>
        <div class="big-three">${reading.bigThree.map(item => `<div class="big-row"><div class="planet-icon" aria-hidden="true">${glyphs[item.key]}</div><div><span>${item.name}</span><strong>${item.value}</strong></div><p>${item.text}</p></div>`).join('')}</div>
        <div class="next-actions"><button class="button primary" data-go="/reading">전체 해석</button><button class="button soft" data-go="/forecast">운세 보기</button></div>
      </section>
    </div>
    <details class="panel chart-details"><summary>출생차트 원리와 행성 배치</summary><div class="details-body"><p>바깥 원은 황도를 30°씩 나눈 12궁이에요. 행성 사이의 선은 두 행성이 만드는 주요 각도를 보여줘요. 출생 시각과 장소가 있으면 동쪽 지평선에 떠오르는 상승점과 그 별자리에서 시작하는 홀사인 하우스를 계산해요.</p>
    <ul class="placement-list">${chart.placements.map(item => `<li><span><b aria-hidden="true">${glyphs[item.key]}</b> ${item.name}</span><strong>${item.candidates.map(sign => chart.signs[sign]).join(' / ')}${chart.exact ? ` ${(Math.floor((item.lon % 30) * 10) / 10).toFixed(1)}°` : ''}${item.house ? ` · ${item.house}하우스` : ''}</strong></li>`).join('')}</ul></div></details>
    <div class="bottom-actions">${resetButton}</div>
  </div>`;
  const canvas = document.querySelector('#wheel');
  drawChart(canvas, chart);
  document.querySelector('#download-chart').addEventListener('click', async () => {
    try { downloadFile(await chartFile(canvas, data)); announce.textContent = '차트 이미지를 저장했어요.'; }
    catch (problem) { openDialog('이미지 저장', `<p>${escape(problem.message)}</p>`); }
  });
  document.querySelector('#share-chart').addEventListener('click', () => openShare(canvas));
}

function openShare(canvas) {
  const url = clock?.publicUrl || `${location.origin}/`;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname);
  openDialog('출생차트 공유', `<p>차트 이미지에 앱으로 연결되는 QR을 넣어요. 이미지에는 별명과 차트가 담겨요.</p>${local ? '<p class="notice">현재 QR은 로컬 주소를 가리켜요. 이 주소는 서버를 실행 중인 기기에서 열 수 있어요.</p>' : ''}<div class="dialog-actions"><button class="button primary" id="save-share">공유용 PNG 저장</button>${typeof navigator.share === 'function' ? '<button class="button soft" id="native-share">기기로 공유</button>' : ''}</div><p id="share-status" role="status" class="small-text"></p>`);
  const status = document.querySelector('#share-status');
  const exportFile = async native => {
    try {
      const file = await chartFile(canvas, data, url);
      if (native && navigator.canShare?.({ files: [file] })) await navigator.share({ title: 'Middle of Starwhere · 출생차트', files: [file] });
      else downloadFile(file);
      status.textContent = native ? '공유용 이미지가 준비됐어요.' : 'QR이 포함된 이미지를 저장했어요.';
    } catch (problem) {
      if (problem.name !== 'AbortError') status.textContent = '이미지를 공유하지 못했어요. PNG 저장을 시도해 주세요.';
    }
  };
  document.querySelector('#save-share').addEventListener('click', () => exportFile(false));
  document.querySelector('#native-share')?.addEventListener('click', () => exportFile(true));
}

function renderReadingTopic(title, content, className = '') {
  return `<details class="panel reading-topic${className ? ` ${className}` : ''}">
    <summary>${escape(title)}<span aria-hidden="true" class="topic-chevron"></span></summary>
    <div class="reading-topic-content">${content}</div>
  </details>`;
}

function renderDetailedReading(chapters) {
  return chapters.map((chapter, index) => {
    const cards = `<div class="story-cards">${chapter.sections.map(section => {
      const title = section.title ? `<h3>${escape(section.title)}</h3>` : '';
      const role = section.role ? `<p class="story-role">${escape(section.role)}</p>` : '';
      const paragraphs = (section.paragraphs || []).filter(Boolean).map(line => `<p>${escape(line)}</p>`).join('');
      const items = (section.items || []).filter(Boolean);
      const list = items.length ? `<ul>${items.map(line => `<li>${escape(line)}</li>`).join('')}</ul>` : '';
      const takeaway = section.takeaway ? `<p class="story-takeaway"><span>한 줄 요약</span><strong>${escape(section.takeaway)}</strong></p>` : '';
      const header = title ? `<div class="story-card-top">${section.key ? `<span class="planet-icon" aria-hidden="true">${glyphs[section.key]}</span>` : ''}<div>${role}${title}</div></div>` : '';
      return `<article class="panel story-card">${header}${paragraphs}${list}${takeaway}</article>`;
    }).join('')}</div>`;
    if (index === 0) return `<section class="story-chapter"><h2>${escape(chapter.title)}</h2>${cards}</section>`;
    return renderReadingTopic(chapter.title, cards, index === chapters.length - 1 ? 'story-finale' : '');
  }).join('');
}

function renderReading() {
  const { reading } = data.chart;
  app.innerHTML = `<div class="result-page page-enter">
    <div class="view-nav">${backButton}</div>
    <header class="page-heading"><span class="heading-star" aria-hidden="true">☽</span><h1 tabindex="-1">${named()}의 출생차트 해석</h1><p>태어난 순간의 별이 성격과 관계, 일상에서 어떻게 함께 드러나는지 살펴보아요.</p></header>
    ${limits(data.chart) ? `<p class="notice">${limits(data.chart)}</p>` : ''}
    <div class="story-reading">
      ${renderDetailedReading(reading.detailed)}
      ${renderReadingTopic('태양, 달, 상승점', `<div class="reading-grid three-cards">${reading.bigThree.map(item => `<article class="panel reading-card"><span class="planet-icon" aria-hidden="true">${glyphs[item.key]}</span><p class="reading-label">${item.name} · ${item.value}</p><p>${item.text}</p></article>`).join('')}</div>`)}
      ${renderReadingTopic('내 차트의 배치', `<div class="reading-grid">${reading.placements.map(item => `<article class="panel reading-card"><p class="reading-label">${item.label}</p><h3>${item.title}</h3><p>${item.text}</p></article>`).join('')}</div>`)}
      ${renderReadingTopic('차트에서 만나는 각도', reading.links.length ? `<div class="reading-grid">${reading.links.map(item => `<article class="panel reading-card"><p class="reading-label">${item.glyph} <span lang="en">${item.english}</span>${data.chart.exact ? ` · 오차 ${item.orb.toFixed(1)}°` : ''}</p><h3>${item.title}</h3><p>${item.text}</p></article>`).join('')}</div>` : '<p>확인 가능한 배치에서 주요 각도를 찾지 못했어요.</p>')}
    </div>
    <div class="bottom-actions"><button class="button primary" data-go="/forecast">운세 보기</button>${resetButton}</div>
  </div>`;
}

function moveDate(value, amount) {
  const [year, month, day] = value.split('-').map(Number);
  if (unit === 'year') return `${year + amount}-01-01`;
  return new Date(unit === 'month' ? Date.UTC(year, month - 1 + amount, 1) : Date.UTC(year, month - 1, day + amount)).toISOString().slice(0, 10);
}

function renderForecast() {
  app.innerHTML = `<div class="result-page forecast-page page-enter">
    <div class="view-nav">${backButton}</div>
    <header class="page-heading"><span class="heading-star" aria-hidden="true">✧</span><h1 tabindex="-1">${named()}의 운세</h1><p>움직이는 별들이 출생차트의 어느 지점에 닿는지 살펴봐요.</p></header>
    ${limits(data.chart) ? `<p class="notice">${limits(data.chart)}</p>` : ''}
    <div class="panel forecast-control"><div class="segments" aria-label="운세 기간">${Object.entries(unitLabels).map(([value, label]) => `<button type="button" data-unit="${value}" aria-pressed="${String(unit === value)}">${label}</button>`).join('')}</div><div id="forecast-picker"></div></div>
    <div id="forecast-data" aria-live="polite"></div><div class="bottom-actions">${resetButton}</div>
  </div>`;
  for (const button of app.querySelectorAll('[data-unit]')) button.addEventListener('click', () => {
    unit = button.dataset.unit;
    for (const option of app.querySelectorAll('[data-unit]')) option.setAttribute('aria-pressed', String(option === button));
    showForecast();
  });
  showForecast(true);
}

async function showForecast(refreshClock = false) {
  forecastRequest?.abort();
  const request = new AbortController();
  forecastRequest = request;
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(15_000)]);
  const result = document.querySelector('#forecast-data');
  const picker = document.querySelector('#forecast-picker');
  result.innerHTML = '<p class="initial-loading" role="status">움직이는 별의 자리를 계산하고 있어요…</p>';
  try {
    if (refreshClock || !clock) clock = await api('/api/clock', { signal });
    if (signal.aborted) return;
    const today = toDate(clock.epoch);
    const selected = selectedDates[unit] || today;
    const type = { day: 'date', month: 'month', year: 'number' }[unit];
    const field = unitDate[unit];
    const [inputValue, min, max] = unit === 'day' ? [selected, '1900-01-01', '2100-12-31'] : unit === 'month' ? [selected.slice(0, 7), '1900-01', '2100-12'] : [selected.slice(0, 4), '1900', '2100'];
    picker.innerHTML = `<form id="date-form" class="date-picker"><button class="icon-button" type="button" data-step="-1" aria-label="이전 ${field}" ${inputValue === min ? 'disabled' : ''}>‹</button><input id="period-date" type="${type}" min="${min}" max="${max}" value="${inputValue}" required aria-label="볼 ${field}" ${unit === 'month' ? 'placeholder="YYYY-MM" pattern="[0-9]{4}-[0-9]{2}"' : ''}><button class="icon-button" type="button" data-step="1" aria-label="다음 ${field}" ${inputValue === max ? 'disabled' : ''}>›</button><button class="button soft jump-button" type="submit">${field} 이동</button><button class="text-button current-period" type="button">${({ day: '오늘', month: '이번 달', year: '올해' })[unit]}</button></form><p class="period-zone">기준 시간대 ${escape(zone)}</p>`;
    picker.querySelector('#date-form').addEventListener('submit', event => {
      event.preventDefault();
      const input = picker.querySelector('#period-date');
      const value = input.value;
      if (value < min || value > max) {
        input.setCustomValidity('1900년에서 2100년 사이를 선택해 주세요.');
        input.reportValidity();
        input.addEventListener('input', () => input.setCustomValidity(''), { once: true });
        return;
      }
      selectedDates[unit] = unit === 'day' ? value : unit === 'month' ? `${value}-01` : `${value}-01-01`;
      showForecast();
    });
    for (const button of picker.querySelectorAll('[data-step]')) button.addEventListener('click', () => {
      selectedDates[unit] = moveDate(selected, Number(button.dataset.step));
      showForecast();
      picker.querySelector(`[data-step="${button.dataset.step}"]`)?.focus();
    });
    picker.querySelector('.current-period').addEventListener('click', () => { delete selectedDates[unit]; showForecast(true); });
    const payload = await postJson(`/api/forecast?${new URLSearchParams({ unit, date: selected, zone })}`, data.profile, { signal });
    if (signal.aborted) return;
    result.innerHTML = `<div class="forecast-grid ${unit === 'year' ? 'forecast-year' : ''}">${payload.periods.map(period => forecastCard(period, today)).join('')}</div>`;
  } catch (problem) {
    if (request.signal.aborted) return;
    result.innerHTML = `<p class="error" role="alert">${escape(signal.aborted ? '계산 응답이 늦어지고 있어요.' : problem.message)}</p><button class="button soft" id="retry-forecast">다시 계산</button>`;
    result.querySelector('#retry-forecast').addEventListener('click', () => showForecast(true));
  }
}

function formatDay(value, long = false) {
  const [year, month, day] = value.split('-').map(Number);
  return long ? `${year}년 ${month}월 ${day}일` : `${month}월 ${day}일`;
}

function forecastCard(period, today) {
  const [year, month] = period.first.split('-').map(Number);
  const tomorrow = new Date(Date.parse(`${today}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  const relative = unit === 'day' ? (period.first === today ? '오늘' : period.first === tomorrow ? '내일' : '') : unit === 'month' && period.first.slice(0, 7) === today.slice(0, 7) ? '이번 달' : unit === 'year' && period.first.slice(0, 4) === today.slice(0, 4) ? '올해' : '';
  const dateLabel = unit === 'day' ? formatDay(period.first, true) : unit === 'month' ? `${year}년 ${month}월` : `${year}년`;
  const timeLabel = epoch => new Intl.DateTimeFormat('ko', { timeZone: zone, hour: 'numeric', minute: '2-digit' }).format(epoch);
  return `<section class="panel forecast-card"><div class="forecast-card-top"><h2>${dateLabel}</h2>${relative ? `<span>${relative}</span>` : ''}</div><p class="summary-copy">${period.summary}</p>${period.advice ? `<div class="advice"><span aria-hidden="true">✦</span><div><strong>이 기간의 조언</strong><p>${period.advice}</p></div></div>` : ''}${period.entries.length ? `<h3>주요 트랜싯</h3><div class="transits">${period.entries.map(item => {
    const moment = unit === 'day' ? timeLabel(Math.min(item.peak, period.end - 1)) : formatDay(item.peakDate);
    const range = unit !== 'day' ? `${item.clippedStart ? '기간 시작부터' : formatDay(item.startDate)} · ${item.clippedEnd ? '기간 끝까지' : formatDay(item.endDate)} · ` : '';
    const label = item.clippedStart && item.peak === period.start || item.clippedEnd && item.peak === period.end ? '기간 경계에서 가장 가까움' : '가장 가까운 시점';
    return `<details class="transit"><summary><span class="transit-mark ${item.tense ? 'tense' : ''}" aria-hidden="true">${item.glyph}</span><span><strong>${item.link}</strong><small>${item.topic} · ${moment} ${label}</small></span></summary><p>${range}${item.text}</p><p>${item.advice}</p></details>`;
  }).join('')}</div>` : ''}</section>`;
}

document.querySelector('#guide-open').addEventListener('click', () => openDialog('사용 안내', '<p>별명과 생년월일을 입력하면 태어난 때의 하늘을 그릴 수 있어요. 시각과 도시를 입력하면 상승점과 12개 하우스가 더해져요.</p><p>출생차트는 열대 황도와 홀사인 하우스를 기준으로 그려요. 운세는 보고 싶은 기간의 천체와 내 출생차트가 이루는 각도를 풀이해요.</p>'));
document.querySelector('#data-open').addEventListener('click', () => openDialog('출생 정보 보관 안내', '<p>차트 저장에 동의하면 이 브라우저의 쿠키에 별명과 출생 정보를 1년 동안 보관해요. 같은 브라우저로 다시 접속하면 저장된 출생차트를 바로 볼 수 있어요.</p><p>‘처음부터 다시 시작’을 누르거나 브라우저에서 이 사이트의 쿠키를 지우면 저장된 정보가 삭제돼요.</p>'));
document.querySelector('#brand').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(data ? '/chart' : '/');
});
app.addEventListener('click', async event => {
  const go = event.target.closest('[data-go]');
  if (go) navigate(go.dataset.go);
  const reset = event.target.closest('[data-reset]');
  if (!reset) return;
  reset.disabled = true;
  try {
    await api('/api/profile', { method: 'DELETE' });
    data = null;
    selectedDates = {};
    navigate('/', true);
  } catch (problem) {
    reset.disabled = false;
    openDialog('처음부터 다시 시작', `<p>${escape(problem.message)}</p>`);
  }
});
window.addEventListener('popstate', () => render(true));

const [saved, serverClock] = await Promise.allSettled([api('/api/profile'), api('/api/clock')]);
if (serverClock.status === 'fulfilled') clock = serverClock.value;
if (saved.status === 'fulfilled') {
  const previous = saved.value;
  if (previous?.needsStorageConsent && await askChartStorage() === 'save') {
    try {
      await postJson('/api/profile', { ...previous.profile, saveChart: true });
    } catch {
      openDialog('출생차트 저장 실패', '<p>저장하는 중에 문제가 생겼어요. 지금 열린 화면에서 차트와 운세를 계속 볼 수 있어요.</p>');
    }
  }
  data = previous;
}
if (data && location.pathname !== '/chart') history.replaceState({}, '', '/chart');
render();
