export const glyphs = {
  Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃', Saturn: '♄', Uranus: '♅', Neptune: '♆', Pluto: '♇', ASC: 'AC', MC: 'MC',
};

const zodiac = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
const tint = ['#f6d2c8', '#e8e5ca', '#f5dfb9', '#d9d6f1', '#f0cbbd', '#e0e8cc', '#f5dce6', '#e1d8f4', '#fad8bd', '#dedfc9', '#d7e5f1', '#eedcf0'];
const ink = '#3c2e56';
const line = '#d3c6e4';
const symbols = '"Segoe UI Symbol", "Noto Sans Symbols 2", serif';
const korean = '"Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

export function drawChart(canvas, chart) {
  canvas.width = canvas.height = 896;
  const ctx = canvas.getContext('2d');
  ctx.scale(1.6, 1.6);
  ctx.translate(280, 280);
  const rotation = chart.placements.find(item => item.key === 'ASC')?.lon ?? 0;
  const angle = lon => Math.PI - (lon - rotation) * Math.PI / 180;
  const point = (lon, radius) => [Math.cos(angle(lon)) * radius, Math.sin(angle(lon)) * radius];
  const ring = (radius, color, width = 1) => {
    ctx.beginPath(); ctx.arc(0, 0, radius, 0, 2 * Math.PI); ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
  };
  const segment = (a, b, color, width = 1) => {
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
  };
  const text = (value, x, y, size, color = ink, font = symbols) => {
    ctx.font = `${size}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(value, x, y);
  };
  for (let index = 0; index < zodiac.length; index++) {
    const start = angle(index * 30), end = angle((index + 1) * 30);
    ctx.beginPath(); ctx.arc(0, 0, 260, start, end, true); ctx.arc(0, 0, 214, end, start); ctx.closePath();
    ctx.fillStyle = tint[index]; ctx.fill();
    segment(point(index * 30, 214), point(index * 30, 260), '#fdfafe', 1.4);
    text(zodiac[index], ...point(index * 30 + 15, 238), 27);
  }
  ring(260, line); ring(214, line); ring(199, line); ring(126, line);
  for (let degree = 0; degree < 360; degree += 2) {
    segment(point(degree, 214), point(degree, degree % 10 === 0 ? 203 : 209), line);
  }
  if (chart.houseStart !== null) {
    for (let index = 0; index < 12; index++) {
      const lon = chart.houseStart + index * 30;
      segment(point(lon, 126), point(lon, 199), line);
      text(String(index + 1), ...point(lon + 15, 139), 12, '#756287', 'sans-serif');
    }
  }
  const positions = new Map(chart.placements.map(item => [item.key, item]));
  for (const aspect of chart.aspects.slice(0, 22)) {
    const a = positions.get(aspect.a), b = positions.get(aspect.b);
    if (!chart.exact && (a.uncertainty > 2 || b.uncertainty > 2)) continue;
    segment(point(a.lon, 124), point(b.lon, 124), aspect.angle === 90 || aspect.angle === 180 ? '#c6849a9c' : '#8e80b5a0', 1.25);
  }
  const labels = [];
  for (const item of chart.placements) {
    const axis = item.key === 'ASC' || item.key === 'MC';
    if (!chart.exact && item.uncertainty > 0.04) {
      ctx.beginPath();
      ctx.arc(0, 0, 196, angle(item.lon + item.uncertainty), angle(item.lon - item.uncertainty));
      ctx.lineWidth = 3; ctx.strokeStyle = '#b58ac7'; ctx.stroke();
    }
    segment(point(item.lon, 199), point(item.lon, axis ? 158 : 186), axis ? '#6c4a88' : '#9373ad', axis ? 2 : 1.3);
    let radius = axis ? 186 : 171;
    let [x, y] = point(item.lon, radius);
    while (labels.some(([a, b]) => Math.hypot(x - a, y - b) < 28) && radius > 110) {
      radius -= 26;
      [x, y] = point(item.lon, radius);
    }
    labels.push([x, y]);
    if (radius < 171 || axis) segment(point(item.lon, 197), [x, y], '#a389bb');
    ctx.beginPath(); ctx.arc(x, y, 12, 0, 2 * Math.PI); ctx.fillStyle = '#fbf8ff'; ctx.fill();
    text(glyphs[item.key], x, y, axis ? 12 : 22, ink, axis ? 'sans-serif' : symbols);
  }
  if (!chart.exact) text('출생 범위의 대표 배치', 0, 6, 14, '#765787', korean);
}

function makeQr(ctx, url, x, y, size) {
  const qr = globalThis.qrcode(0, 'M');
  qr.addData(url);
  qr.make();
  const count = qr.getModuleCount();
  const cell = Math.floor(size / (count + 8));
  if (cell < 1) throw new Error('QR 링크가 너무 길어요.');
  ctx.fillStyle = '#fff'; ctx.fillRect(x, y, size, size);
  ctx.fillStyle = '#22182f';
  const offset = Math.floor((size - count * cell) / 2);
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(row, col)) ctx.fillRect(x + offset + col * cell, y + offset + row * cell, cell, cell);
    }
  }
}

export async function chartFile(chartCanvas, data, url) {
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = url ? 1190 : 1080;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f9f5ff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#735593'; ctx.font = '28px Georgia'; ctx.fillText('Middle of Starwhere', 500, 66);
  ctx.fillStyle = ink; ctx.font = `bold 41px ${korean}`; ctx.fillText(`${data.profile.nickname}님의 출생차트`, 500, 123, 860);
  ctx.drawImage(chartCanvas, 80, 149, 840, 840);
  ctx.fillStyle = '#624d78'; ctx.font = `23px ${korean}`;
  ctx.fillText(data.chart.exact ? '열대 황도 · 홀사인 하우스' : '열대 황도 · 출생 범위 대표 배치', 500, 1011);
  if (url) {
    makeQr(ctx, url, 801, 1007, 140);
    ctx.textAlign = 'left'; ctx.font = `24px ${korean}`;
    ctx.fillText('나의 출생차트 그려 보기', 61, 1091);
    ctx.font = '18px sans-serif'; ctx.fillText(url, 61, 1128, 710);
  }
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('이미지를 저장하지 못했어요.');
  return new File([blob], url ? 'starwhere-chart-share.png' : 'starwhere-chart.png', { type: 'image/png' });
}

export function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url; link.download = file.name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
