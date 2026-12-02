import { points, signs } from './astro.mjs';

export const styles = [
  ['먼저 길을 여는', '직접 부딪치고 움직일 때 방향을 찾는 편이에요', '마음이 답답할 때는 몸을 움직이면 금세 숨통이 트여요', '새로운 자리에서 먼저 한 발 내딛는 모습이 눈에 띄어요'],
  ['자기 속도를 지키는', '익숙한 감각과 꾸준한 반복을 통해 자기 기반을 다져요', '편안한 공간이나 몸에 익은 일과에서 안정을 느끼기 쉬워요', '첫 만남에서도 차분하고 믿음직한 인상을 줄 수 있어요'],
  ['질문으로 세상을 여는', '여러 관점을 비교하고 대화하며 생각을 선명하게 만들어요', '느끼는 일을 말이나 글로 정리하면 마음이 한결 가벼워져요', '새로운 환경에서 질문과 대화로 빠르게 접점을 찾아요'],
  ['마음이 머물 곳을 만드는', '마음을 나누고 서로를 돌볼 때 소속감을 느껴요', '익숙한 사람이나 공간에서 한숨 돌릴 때 마음이 안정되기 쉬워요', '주변 분위기를 살피고 마음이 놓이면 천천히 다가가는 편이에요'],
  ['온기를 나누는', '창작과 표현을 통해 무엇을 소중히 하는지 드러내는 편이에요', '마음을 있는 그대로 표현하고 환영받을 때 힘을 되찾아요', '새로운 장면에 표정이나 몸짓으로 따뜻함을 더할 수 있어요'],
  ['작은 것을 다듬는', '세부를 알아차리고 쓸모 있게 다듬을 때 보람을 느껴요', '할 일을 작게 나누고 정돈하면 복잡한 감정도 다루기 쉬워져요', '새로운 환경에서 상황을 살핀 뒤 필요한 일을 발견하는 편이에요'],
  ['균형점을 찾는', '나와 타인의 관점을 나란히 놓고 더 나은 합의를 찾아가요', '존중을 주고받는 대화와 조화로운 환경에서 마음이 편안해져요', '첫 만남에서 공통점을 찾아 대화의 균형을 맞추는 편이에요'],
  ['깊이를 따라가는', '관심이 생기면 표면 아래의 동기와 의미까지 살피는 편이에요', '감정을 충분히 느낄 수 있는 시간과 믿을 만한 관계가 중요해요', '처음에는 오래 관찰하고 신뢰가 생기면 마음을 열어요'],
  ['더 넓은 지평을 보는', '새로운 경험을 연결해 자신이 믿고 싶은 방향을 찾아요', '풍경을 바꾸거나 다른 관점을 만나면 마음의 여유를 되찾기 쉬워요', '가능성을 먼저 보거나 새로운 이야기를 건네는 모습으로 기억되기 쉬워요'],
  ['시간을 들여 쌓아 가는', '현실적인 목표와 책임을 통해 긴 호흡의 성취를 쌓아가요', '계획을 세우거나 믿을 만한 약속이 있을 때 마음이 놓이기 쉬워요', '낯선 자리에서도 할 수 있는 일과 맡은 역할을 먼저 살펴요'],
  ['새로운 연결을 찾는', '익숙한 규칙에 질문을 던지고 다른 방식으로 사람과 생각을 연결해요', '감정을 자기 관점에서 이해할 수 있도록 거리를 두면 편안해져요', '독립적인 관점으로 낯선 모임의 흐름을 살피는 인상을 줄 수 있어요'],
  ['감각과 상상력을 따라가는', '느낌과 상상력을 통해 여러 경험 사이의 의미를 발견해요', '음악, 산책, 창작처럼 말로 설명하기 어려운 감정을 담을 곳이 필요해요', '새로운 자리에서 표정이나 분위기에 먼저 주의를 기울이는 편이에요'],
];

export const houseTopics = ['자기표현과 첫인상', '가치관과 자원', '배움과 대화', '가족과 삶의 기반', '창작과 즐거움', '일상과 습관', '일대일 관계', '신뢰와 공동 자원', '배움과 세계관', '일과 사회적 역할', '친구와 공동체', '휴식과 내면'];

export const themes = {
  Sun: ['정체성과 방향', '내가 중요하게 여기는 선택을 드러내는 힘', '지금 가장 중요하게 여기는 일 한 가지에 시간을 내보세요.'],
  Moon: ['감정과 안정', '감정을 알아차리고 자신을 돌보는 방식', '잠깐 쉬면서 지금 느끼는 감정에 이름을 붙여보세요.'],
  Mercury: ['사고와 의사소통', '정보를 받아들이고 나의 생각을 전하는 방식', '중요한 대화의 요점을 먼저 한 문장으로 적어보세요.'],
  Venus: ['관계와 취향', '호감을 표현하고 무엇을 즐기는지 드러내는 방식', '좋아하는 것을 함께 할 사람에게 구체적으로 제안해 보세요.'],
  Mars: ['행동과 의지', '원하는 방향으로 움직이고 경계를 세우는 힘', '바로 해볼 수 있는 행동 하나를 정하고 결과를 확인해 보세요.'],
  Jupiter: ['성장과 탐색', '배우고 경험을 넓히면서 가능성을 발견하는 힘', '눈길이 가는 기회 중에 이번 주에 시험해 볼 것을 하나 골라보세요.'],
  Saturn: ['책임과 구조', '시간을 들여 능력과 신뢰를 쌓는 과정', '아직 부담스러운 약속을 실천 가능한 한 단계로 줄여보세요.'],
  Uranus: ['변화와 자율성', '익숙한 방식을 질문하고 새 경로를 실험하는 힘', '익숙한 순서에서 한 가지를 바꿔 보고 체감한 차이를 기록해 보세요.'],
  Neptune: ['상상과 직관', '이미지나 분위기에서 의미를 읽어내는 감각', '떠오른 인상과 확인한 사실을 메모에서 따로 적어보세요.'],
  Pluto: ['몰입과 전환', '오래된 방식의 근본을 살피고 새롭게 정리하는 과정', '계속 반복되는 상황을 하나 골라 그때마다 나오는 선택을 살펴보세요.'],
  ASC: ['첫인상과 새로운 시작', '낯선 환경에 다가가는 태도', '새로운 만남에서 먼저 편안하게 할 수 있는 행동을 정해보세요.'],
  MC: ['진로와 사회적 역할', '사회에서 맡고 싶은 역할과 방향', '보여주고 싶은 역량을 담은 작은 결과물 하나를 정리해 보세요.'],
};

const aspectText = {
  0: '두 주제가 함께 두드러져요. 한쪽의 습관을 바꿔볼 때 다른 쪽의 반응도 함께 살펴보아요.',
  60: '작은 시도를 통해 두 주제를 연결하기 쉬운 조합이에요. 서로를 도울 수 있는 상황을 하나 찾아보아요.',
  90: '두 주제가 같은 순간에 서로 다른 반응을 요구하기 쉬워요. 지금 필요한 것과 잠시 미뤄도 될 것을 구분해 보아요.',
  120: '두 주제가 편하게 이어지기 쉬워요. 자연스럽게 해 오던 일을 의식적으로 활용해 보아요.',
  180: '상황에 따라 두 주제 사이에서 균형을 찾는 조합이에요. 각각에 필요한 시간이나 역할을 나눠 보아요.',
};

const starts = ['시작과 반응이 빠른', '이미 있는 것을 지키고 발전시키는', '호기심을 따라 유연하게 움직이는', '관계와 환경의 분위기를 세심히 읽는', '즐거움과 개성을 적극적으로 표현하는', '세부를 살피며 개선점을 찾는', '여러 관점을 살펴 합의를 이끄는', '충분히 신뢰할 때 깊이 들어가는', '경험을 넓히며 의미를 찾는', '목표를 정하고 꾸준히 추진하는', '독립적인 관점으로 연결과 변화를 찾는', '상상과 공감에 여지를 두는'];

function describePlacement(placement) {
  const [topic, role] = themes[placement.key];
  if (placement.sign === null) return { title: topic, label: `${placement.name} · 별자리 후보`, text: `별자리 후보는 ${placement.candidates.map(index => signs[index]).join(', ')}예요. 출생 정보가 더해지면 ${role}에 대한 별자리 해석을 읽을 수 있어요.` };
  const style = styles[placement.sign];
  const personal = { Sun: style[1], Moon: style[2], ASC: style[3] }[placement.key];
  const text = personal ? `${personal}.` : `${placement.name}에서는 ‘${role}’을 살펴봐요. ${signs[placement.sign]}의 배치에서는 ${starts[placement.sign]} 태도가 드러날 수 있어요.`;
  return { title: topic, label: `${placement.name} · ${signs[placement.sign]}`, text: text + (placement.house ? ` ${placement.house}하우스의 주제인 ${houseTopics[placement.house - 1]}에서 이 태도가 두드러질 수 있어요.` : '') };
}

export function buildReading(chart) {
  const placements = chart.placements.map(describePlacement);
  const bigThree = ['Sun', 'Moon', 'ASC'].map(key => {
    const placement = chart.placements.find(item => item.key === key);
    if (!placement) return { key, name: '상승점', value: '출생 정보 필요', text: '출생 시각과 장소가 있으면 낯선 환경에서 드러나는 첫인상을 읽을 수 있어요.' };
    const reading = describePlacement(placement);
    return { key, name: placement.name, value: placement.sign === null ? placement.candidates.map(index => signs[index]).join(' / ') : signs[placement.sign], text: reading.text };
  });
  const sun = chart.placements[0];
  const emphasis = chart.exact ? chart.aspects[0] : chart.aspects.find(item => item.uncertainty < 2);
  const headline = sun.sign === null ? '경계에 놓인 태양' : `${styles[sun.sign][0]} 태양`;
  const summary = sun.sign === null ? `태양의 별자리가 출생 범위 안에서 바뀌어요. ${bigThree[1].text}` : `${signs[sun.sign]} 태양을 중심으로 보면 ${styles[sun.sign][1]}. ${emphasis ? `차트에서 눈에 띄는 연결은 ${points[emphasis.a]}–${points[emphasis.b]} ${emphasis.name}입니다.` : bigThree[1].text}`;
  const links = chart.aspects.map(item => ({ ...item, title: `${points[item.a]} · ${points[item.b]}`, text: `‘${themes[item.a][0]}’와 ‘${themes[item.b][0]}’가 만나는 각도예요. ${aspectText[item.angle]}` }));
  return { headline, summary, bigThree, placements, links };
}
