import { points, signs } from './astro.mjs';
import { houseTopics, styles, themes } from './reading.mjs';

const profiles = [
  {
    drive: '직접 시도할 자유',
    strength: '망설이는 자리에서 먼저 시도해 흐름을 만들어요.',
    rest: '마음이 복잡해지면 짧게 걸은 뒤 무엇이 불편했는지 적어보아요.',
    love: '호감이 생기면 말과 행동으로 빠르게 표현하는 편이에요. 상대가 어떻게 다가오면 편한지도 물어보아요.',
    work: '목표가 분명하고 직접 실험할 수 있는 과제에서 속도가 나요. 마무리할 시간을 처음부터 따로 남겨보아요.',
    pressure: '서둘러 결과를 보여줘야 한다는 부담이 생기기 쉬워요. 첫 시도 하나의 범위를 정해보아요.',
    careers: ['신규 프로젝트 기획', '현장 운영'],
  },
  {
    drive: '꾸준히 지켜 갈 기반',
    strength: '시간이 걸려도 쓸 만한 결과를 꾸준히 쌓아요.',
    rest: '따뜻한 음식이나 익숙한 음악처럼 편안한 감각을 하나 챙겨보아요.',
    love: '약속을 지키고 시간을 내는 일에서 애정을 읽는 편이에요. 함께 반복할 작은 일상을 만들어보아요.',
    work: '진척이 눈에 보이고 결과를 손으로 확인할 수 있는 일을 꾸준히 이어가요. 변화가 크면 새 방식을 작게 시험해 보아요.',
    pressure: '익숙한 기반이 흔들리면 결정을 미루고 싶을 수 있어요. 계속 지킬 것 하나를 먼저 정해보아요.',
    careers: ['제품 제작과 운영', '재무·자원 관리'],
  },
  {
    drive: '새로운 질문을 펼칠 여지',
    strength: '서로 멀어 보이는 정보 사이에서 연결점을 찾아요.',
    rest: '머릿속 생각을 미완성 문장으로라도 메모에 옮겨보아요.',
    love: '대화가 오가고 새 관심사를 나누는 관계에서 마음이 움직여요. 재미있었던 일과 서운했던 일을 함께 이야기해 보아요.',
    work: '자료를 비교하고 사람들과 정보를 주고받을 때 집중이 붙어요. 여러 아이디어 중 하나는 완성 기준까지 정해보아요.',
    pressure: '답을 다 알아야 말할 수 있다고 느끼기 쉬워요. 지금 아는 부분만 나누는 연습을 해보아요.',
    careers: ['편집·콘텐츠', '리서치·커뮤니케이션'],
  },
  {
    drive: '마음을 놓을 수 있는 소속감',
    strength: '사람이 편하게 참여하려면 무엇이 필요한지 알아차려요.',
    rest: '편하게 머무를 공간을 마련하고 믿을 만한 사람에게 안부를 건네보아요.',
    love: '작은 일상을 기억해 주고 마음이 편히 머물 수 있는 관계를 좋아해요. 무엇이 편한지 말로도 나누어보아요.',
    work: '사람을 돌보고 팀이 편히 움직일 기반을 만드는 역할에 몰입하기 쉬워요. 맡을 수 있는 돌봄의 범위를 정해보아요.',
    pressure: '가까운 사람을 실망시킬까 걱정되어 책임을 더 맡기 쉬워요. 도울 수 있는 범위를 먼저 말해보아요.',
    careers: ['서비스 운영', '교육·커뮤니티 지원'],
  },
  {
    drive: '개성과 창의성을 보여줄 기회',
    strength: '아이디어에 자기 색을 더하고 주변 사람을 북돋워요.',
    rest: '평가를 의식할 필요 없는 창작이나 놀이를 짧게 즐겨보아요.',
    love: '애정의 표현이 오가고 서로의 개성을 알아봐 주는 관계에서 즐거움을 느껴요. 감사한 일을 구체적으로 말해보아요.',
    work: '표현할 여지와 눈에 보이는 결과가 있을 때 힘이 나요. 반복 작업에도 직접 개선할 부분 하나를 골라보아요.',
    pressure: '공들인 일이 눈에 띄지 않을 때 실망을 혼자 삼키기 쉬워요. 스스로 만족한 점을 하나 먼저 짚어보아요.',
    careers: ['창작·브랜드', '발표·교육'],
  },
  {
    drive: '실제로 도움이 되는 개선',
    strength: '복잡한 일을 나누고 작지만 중요한 오류를 찾아요.',
    rest: '작은 일 하나를 끝낸 다음 손을 놓고 쉬는 시간을 정해보아요.',
    love: '실제 도움이나 세심한 배려로 마음을 표현해요. 해결책을 건네기 전에 상대가 무엇을 원하는지 물어보아요.',
    work: '과정을 정리하고 작은 개선을 반복하는 일에 강점이 드러나요. 사소한 수정에 쓸 시간을 정해두면 전체 흐름을 지키기 쉬워요.',
    pressure: '준비가 완벽해야 시작할 수 있다고 느끼기 쉬워요. 이번에 꼭 필요한 기준부터 골라보아요.',
    careers: ['데이터 검증·품질 개선', '업무 프로세스 설계'],
  },
  {
    drive: '서로 존중하는 균형',
    strength: '관점이 다른 사람 사이에서 합의할 수 있는 부분을 찾아요.',
    rest: '누구의 반응도 생각하지 않고 지금 내가 원하는 일을 하나 골라보아요.',
    love: '서로의 관점을 존중하고 함께 조율할 수 있는 관계에서 편안해요. 합의하기 전에 내 바람도 한 문장으로 전해보아요.',
    work: '서로 다른 요구를 듣고 함께 선택지를 고르는 자리에서 능력이 드러나요. 결정을 내릴 시점도 정해보아요.',
    pressure: '분위기를 지키려는 마음에 자기 의견을 나중으로 미루기 쉬워요. 동의하기 전에 잠깐 생각할 시간을 요청해 보아요.',
    careers: ['협업 조율·파트너십', '디자인·사용자 경험'],
  },
  {
    drive: '표면 아래까지 이해할 깊이',
    strength: '쉽게 지나칠 동기나 반복되는 패턴을 알아차려요.',
    rest: '신뢰하는 사람과 이야기를 나누거나 방해받지 않는 시간에 마음을 적어보아요.',
    love: '시간이 걸려도 신뢰를 쌓고 깊은 이야기를 나눌 때 친밀함을 느껴요. 궁금한 점이 생기면 짐작하기보다 직접 물어보아요.',
    work: '원인이 잘 드러나지 않는 문제에 몰입하기 쉬워요. 어느 지점까지 살피면 결정을 내릴지 미리 정해보아요.',
    pressure: '통제하기 어려운 일까지 혼자 파고들며 버티기 쉬워요. 믿을 만한 사람에게 고민 하나를 말해보아요.',
    careers: ['조사·문제 원인 분석', '전략·리스크 관리'],
  },
  {
    drive: '의미를 찾으며 경험을 넓힐 자유',
    strength: '경험을 넓히고 익숙한 문제를 더 큰 관점에서 살펴요.',
    rest: '늘 다니던 길 대신 새로운 길을 걷거나 낯선 주제의 글을 읽어보아요.',
    love: '함께 배우고 각자의 선택을 존중하는 관계에서 마음이 열려요. 자유로운 일정 안에서도 지킬 약속을 같이 정해보아요.',
    work: '하는 일의 의미가 잘 보이고 배울 거리가 많을 때 활력이 생겨요. 큰 목표에 당장 확인할 결과 하나를 붙여보아요.',
    pressure: '하나의 선택이 다른 가능성을 닫는 것처럼 느껴질 수 있어요. 되돌릴 수 있는 기간을 정해 시험해 보아요.',
    careers: ['교육·출판', '국제 협업·기획'],
  },
  {
    drive: '시간을 들여 쌓는 성취',
    strength: '멀리 있는 목표를 현실적인 순서로 바꾸고 꾸준히 지켜요.',
    rest: '아무 결과도 내지 않아도 되는 휴식 시간을 일정에 넣어보아요.',
    love: '일관된 행동과 서로 책임지는 약속에서 애정을 느껴요. 관계의 계획과 함께 지금 좋은 점도 말해보아요.',
    work: '역할과 기준이 분명한 일에서 꾸준히 성과를 쌓아요. 결과가 보일 때까지 도움 요청을 미루지 않아도 괜찮아요.',
    pressure: '책임을 잘 해내야 쉴 자격이 있다고 느껴질 수 있어요. 시간과 책임을 나눌 사람을 찾아보아요.',
    careers: ['프로젝트 관리·운영', '조직·사업 기획'],
  },
  {
    drive: '독립적으로 생각하고 연결될 여지',
    strength: '당연하게 여긴 규칙을 돌아보고 새로운 연결을 제안해요.',
    rest: '혼자 생각할 시간과 부담 없이 안부를 나눌 시간을 각각 마련해 보아요.',
    love: '친구처럼 이야기를 나누고 각자의 시간을 존중할 때 마음이 편해요. 혼자 생각할 시간이 필요하면 언제 다시 대화할지도 알려주어요.',
    work: '문제를 새 방식으로 풀거나 팀의 구조를 개선할 때 몰입해요. 아이디어를 실제로 이용할 사람에게 작은 버전으로 보여주어요.',
    pressure: '다른 의견을 내면 소속감을 잃을까 걱정될 수 있어요. 신뢰하는 한 사람과 먼저 아이디어를 나눠보아요.',
    careers: ['기술·제품 실험', '커뮤니티·시스템 설계'],
  },
  {
    drive: '감각과 상상을 펼칠 여백',
    strength: '말로 설명하기 어려운 분위기나 감정을 창작과 공감으로 옮겨요.',
    rest: '음악을 듣거나 산책하며 주변에서 받아들인 감정을 정리해 보아요.',
    love: '말 사이의 분위기나 사소한 다정함을 소중히 여겨요. 내가 받은 인상과 상대가 실제로 말한 내용을 함께 확인해 보아요.',
    work: '감각과 상상력을 쓸 수 있는 환경에서 아이디어가 잘 나와요. 생각을 담을 짧은 작업 시간과 마감을 정해보아요.',
    pressure: '사람들의 기분이나 기대를 자기 몫처럼 안고 가기 쉬워요. 책임질 부분을 구분하고 휴식 시간을 지켜보아요.',
    careers: ['음악·예술·스토리텔링', '창작 교육·돌봄 지원'],
  },
];

const houseScenes = [
  '낯선 환경에서 나를 소개하고 첫걸음을 내딛을 때', '시간과 돈을 무엇에 쓸지 선택할 때',
  '가까운 곳에서 배우고 생각을 주고받을 때', '편하게 돌아올 공간과 일상을 만들 때',
  '창작이나 취미에서 자기 색을 표현할 때', '일과 생활의 루틴을 꾸릴 때',
  '한 사람과 약속을 나누고 관계를 가꿀 때', '깊은 신뢰나 함께 쓰는 자원을 다룰 때',
  '공부, 여행, 철학처럼 익숙한 세계를 넓힐 때', '공적인 역할을 맡고 사회에 결과를 보여줄 때',
  '친구나 공동체 안에서 관심사와 목표를 나눌 때', '혼자 쉬면서 생각과 감정을 돌아볼 때',
];

const pairs = [
  '서로 먼저 움직이고 직접 말할 수 있는 관계', '약속을 지키고 안정적인 생활을 함께 가꾸는 관계',
  '대화와 질문이 자연스럽게 오가는 관계', '서로의 사정과 감정을 챙기는 관계',
  '표현을 환영하고 서로를 기쁘게 알아봐 주는 관계', '작은 배려와 생활의 합이 쌓이는 관계',
  '차이를 존중하고 균형 있게 합의하는 관계', '시간을 들여 신뢰와 속마음을 나누는 관계',
  '함께 배우면서 각자의 선택을 존중하는 관계', '책임과 장기 계획을 투명하게 나누는 관계',
  '친구처럼 통하면서 각자의 속도를 존중하는 관계', '감수성과 상상력을 서로 받아주는 관계',
];

const elements = [
  { name: '불', tip: '흥미가 생기면 빨리 시작할 수 있어요. 중간에 쉬는 시점도 미리 정해보아요.' },
  { name: '흙', tip: '기반을 꾸준히 쌓는 힘이 있어요. 계획에서 벗어나는 일을 작게 시험해 보아요.' },
  { name: '공기', tip: '여러 관점을 비교하는 힘이 있어요. 머리로 정리한 마음을 말이나 행동으로도 전해보아요.' },
  { name: '물', tip: '감정과 분위기를 섬세하게 읽어요. 상대의 감정과 내가 느낀 감정을 구분해 보아요.' },
];

const anchors = [
  { key: 'Sun', role: '나를 이끄는 가치', style: 1 },
  { key: 'Moon', role: '감정과 편안함', style: 2 },
  { key: 'ASC', role: '첫인상과 시작하는 방식', style: 3 },
];
const isTense = aspect => aspect.angle === 90 || aspect.angle === 180;
const hasSign = placement => placement?.sign != null;
const getProfile = placement => hasSign(placement) ? profiles[placement.sign] : null;
const placementTitle = (placement, key) => {
  const name = key === 'ASC' ? '상승궁' : points[key];
  return [name, hasSign(placement) ? signs[placement.sign] : '별자리 확인 필요', key !== 'ASC' && placement?.house ? `${placement.house}하우스` : ''].filter(Boolean).join(' · ');
};

function uncertainPlacement(placement) {
  if (placement?.candidates.length) return `가능한 별자리는 ${placement.candidates.map(index => signs[index]).join(', ')}예요. 출생 정보가 더해지면 어느 쪽인지 살펴볼 수 있어요.`;
  return '출생 당시의 지평선을 확인할 수 있을 때 첫인상과 시작하는 방식을 더 구체적으로 읽을 수 있어요.';
}

function houseContext(placement) {
  return placement?.house ? `${placement.house}하우스에 있어서 ${houseScenes[placement.house - 1]} 이 성향을 더 발견할 수 있어요.` : '';
}

function aspectSentence(aspect) {
  const label = `${points[aspect.a]}–${points[aspect.b]} ${aspect.english}`;
  const a = themes[aspect.a][0], b = themes[aspect.b][0];
  return isTense(aspect)
    ? `${label}에서는 ‘${a}’와 ‘${b}’가 서로 다른 반응을 요구할 때가 있어요. 각각에 필요한 시간과 여유를 따로 마련해 보아요.`
    : `${label}에서는 ‘${a}’와 ‘${b}’를 함께 써 볼 수 있어요. 한 주제에서 자연스럽게 해온 일을 다른 쪽에도 적용해 보아요.`;
}

export function buildDetailedReading(chart) {
  const byKey = Object.fromEntries(chart.placements.map(placement => [placement.key, placement]));
  const { Sun: sun, Moon: moon, Venus: venus, Mars: mars, Saturn: saturn, MC: midheaven } = byKey;
  const sunProfile = getProfile(sun), moonProfile = getProfile(moon), venusProfile = getProfile(venus);
  const marsProfile = getProfile(mars), saturnProfile = getProfile(saturn);
  const inHouse = house => chart.placements.filter(item => item.house === house && item.key !== 'ASC' && item.key !== 'MC');
  const houseSign = house => chart.houseStart === null ? null : (chart.houseStart / 30 + house - 1) % signs.length;
  const usableAspects = chart.aspects.filter(aspect => hasSign(byKey[aspect.a]) && hasSign(byKey[aspect.b]) && aspect.uncertainty < 2);
  const findAspect = (keys, partners, test = () => true) => usableAspects.find(aspect => test(aspect) && (
    keys.includes(aspect.a) && partners.includes(aspect.b) || keys.includes(aspect.b) && partners.includes(aspect.a)
  ));
  const coreKeys = anchors.map(item => item.key);
  const coreAspect = findAspect(coreKeys, coreKeys, isTense);
  const relationshipAspect = findAspect(['Venus'], ['Moon', 'Mars', 'Saturn', 'Uranus', 'Neptune', 'Pluto']);
  const supportingAspect = findAspect(['Sun'], ['Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'ASC', 'MC'], aspect => !isTense(aspect));
  const saturnAspect = findAspect(['Saturn'], ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'ASC', 'MC'], isTense);

  const knownCore = anchors.filter(item => hasSign(byKey[item.key]));
  const strengths = knownCore.map(({ key }) => getProfile(byKey[key]).strength);
  const elementIds = knownCore.map(({ key }) => byKey[key].sign % 4);
  const repeatedElement = elementIds.find((element, index) => elementIds.indexOf(element) < index);
  const distinctElements = [...new Set(elementIds)].map(index => elements[index]);
  const mix = repeatedElement !== undefined
    ? `핵심 배치에서 ${elements[repeatedElement].name}의 원소가 반복돼요. ${elements[repeatedElement].tip}`
    : distinctElements.length > 1
      ? `${distinctElements.map(item => item.name).join('과 ')}의 원소가 서로 다른 장면에서 드러나요. 익숙한 방식이 막힐 때 다른 쪽 강점을 꺼내보아요.`
      : '확인된 핵심 배치를 중심으로 나에게 익숙한 선택과 반응을 살펴보아요.';

  const seventh = houseSign(7);
  const seventhPlacements = inHouse(7);
  const second = houseSign(2), eighth = houseSign(8);
  const careerSigns = [getProfile(byKey.Mercury), getProfile(midheaven) || marsProfile].filter(Boolean);
  const directions = [...new Set(careerSigns.flatMap(profile => profile.careers))];
  const thinkers = [
    ['Mercury', '정보를 정리하고 설명하는 방식'], ['Jupiter', '지식과 경험을 넓히는 방향'], ['Pluto', '복잡한 문제의 밑바탕을 살피는 관심'],
  ];
  const preferredFocus = getProfile(midheaven) || marsProfile;
  const directionLine = sunProfile
    ? `‘${sunProfile.drive}’${moonProfile && sunProfile.drive !== moonProfile.drive ? ` 그리고 ‘${moonProfile.drive}’ 사이에서 나만의 리듬을 찾는 삶` : '에 꾸준히 자리를 내어주는 삶'}`
    : '편안하게 힘을 낼 수 있는 자리를 작은 선택으로 찾아가는 삶';

  return [
    { title: '핵심 3요소', sections: anchors.map(({ key, role, style }) => {
      const placement = byKey[key];
      const profile = getProfile(placement);
      return {
        title: placementTitle(placement, key), role, key,
        paragraphs: profile ? [`${styles[placement.sign][style]}.`, key === 'ASC' ? '' : houseContext(placement)] : [uncertainPlacement(placement)],
        takeaway: profile ? (key === 'Sun' ? `나를 이끄는 힘은 ‘${profile.drive}’예요.` : key === 'Moon' ? profile.rest : profile.strength) : '',
      };
    }) },
    { title: '성격 종합', sections: [
      { title: '자연스럽게 드러나는 강점', paragraphs: [mix], items: [...new Set(strengths)] },
      { title: '균형을 잡아볼 지점', paragraphs: [coreAspect ? aspectSentence(coreAspect) : moonProfile?.rest || '마음이 편해지는 장면과 유난히 힘이 드는 장면을 나란히 적어보아요. 반복되는 조건을 찾으면 내 리듬을 이해하기 쉬워요.'] },
    ] },
    { title: '연애와 결혼', sections: [
      { title: placementTitle(venus, 'Venus'), role: '애정을 주고받는 방식', key: 'Venus', paragraphs: [venusProfile?.love || uncertainPlacement(venus), houseContext(venus)] },
      { title: '가까워질 때 살펴볼 점', paragraphs: [relationshipAspect ? aspectSentence(relationshipAspect) : moonProfile ? `마음이 복잡할 때는 쉬는 방식도 중요해요. ${moonProfile.rest} 정리된 마음을 상대에게 한 문장으로 나누어보아요.` : '말로 전한 마음과 행동으로 보인 마음을 함께 돌아보아요. 서운함이 생기면 기대했던 일을 조용히 말해보아요.'] },
      { title: '장기 관계와 결혼', paragraphs: [seventh === null ? '7하우스는 출생 시각과 장소를 바탕으로 읽어요. 확인된 금성과 달의 배치를 통해 호감을 표현하는 방식과 정서적인 편안함을 살펴보아요.' : `7하우스는 ${signs[seventh]}예요. 오래 함께할 관계를 돌아볼 때 ‘${pairs[seventh]}’가 어떤 의미인지 살펴보아요.`, seventhPlacements.length ? `${seventhPlacements.map(item => item.name).join(', ')}의 주제도 일대일 관계에서 함께 드러날 수 있어요.` : '', '생활의 속도, 각자 쓰는 시간, 중요한 약속처럼 오래 영향을 주는 주제를 미리 이야기해 보아요.'] },
    ] },
    { title: '직업과 돈', sections: [
      { title: placementTitle(mars, 'Mars'), role: '일을 시작하고 추진하는 방식', key: 'Mars', paragraphs: [marsProfile?.work || uncertainPlacement(mars), houseContext(mars)] },
      { title: '생각을 쓰는 방식과 어울리는 분야', paragraphs: [directions.length ? `탐색해 볼 분야로는 ${directions.join(', ')}가 있어요. 어떤 과제에서 자연스럽게 집중하는지 작은 프로젝트로 확인해 보아요.` : '설명하기, 새 분야 배우기, 복잡한 문제 살피기 중 즐거웠던 경험을 한 가지 골라보아요.'], items: thinkers.filter(([key]) => hasSign(byKey[key])).map(([key, description]) => `${placementTitle(byKey[key], key)} · ${description}`) },
      { title: '돈과 자원을 다루는 방식', paragraphs: [second === null ? '출생 시각과 장소를 알면 개인 자원과 공동 자원을 상징하는 2·8하우스를 따로 살펴볼 수 있어요.' : `개인 자원을 살피는 2하우스는 ${signs[second]}, 함께 쓰는 자원을 살피는 8하우스는 ${signs[eighth]}예요. ‘${profiles[second].drive}’가 나의 소비나 저축에서 얼마나 중요한지 살펴보고, 공동 지출을 결정할 때는 각자의 기준을 이야기해 보아요.`, '생활비와 공동 지출처럼 성격이 다른 항목은 나누어 기록해 보아요. 내가 우선하고 싶은 선택이 조금 더 선명해져요.'] },
    ] },
    { title: '인생에서 중요한 과제', sections: [
      { title: placementTitle(saturn, 'Saturn'), role: '부담을 다루고 자신만의 기준 세우기', key: 'Saturn', paragraphs: [saturnProfile?.pressure || uncertainPlacement(saturn), saturn?.house ? `${saturn.house}하우스의 ‘${houseTopics[saturn.house - 1]}’에서 기준을 너무 높게 잡거나 책임을 한꺼번에 지고 있지는 않은지 살펴보아요.` : '', saturnAspect ? aspectSentence(saturnAspect) : '부담이 커지는 날에는 오늘 내가 할 일과 함께 나눌 일을 한 가지씩 적어보아요.'] },
    ] },
    { title: '인생의 방향', sections: [
      { title: '나에게 중요한 것을 선택하기', paragraphs: [sun?.house ? `${sun.house}하우스는 ‘${houseTopics[sun.house - 1]}’를 돌아보는 자리예요. 내가 중요하게 여기는 가치를 이 영역에서 작게 실천해 보아요.` : '최근에 오래 마음에 남은 선택이 있다면 그때 중요하게 여긴 가치를 이름 붙여 보아요.', supportingAspect ? aspectSentence(supportingAspect) : '큰 결정을 앞두고 있다면 당장 시험해 볼 수 있는 다음 한 걸음부터 정해보아요.'], takeaway: directionLine },
    ] },
    { title: '나에게 맞는 삶의 방식', sections: [
      { title: '일상에서 해볼 작은 연습', items: [
        moonProfile?.rest || '마음과 몸이 편해지는 작은 휴식 한 가지를 일정에 넣어보아요.',
        preferredFocus?.work || '이번 주에 직접 방향을 정해 볼 수 있는 일을 하나 골라보아요.',
        venusProfile ? `관계에서는 내가 애정을 어떻게 표현하는지 살펴보고, 상대도 편한 방식을 물어보아요. ${pairs[venus.sign]}가 내게 어떤 의미인지 생각해 보아요.` : '가까운 사람에게 고마웠던 일 하나와 앞으로 바라는 일 하나를 차분하게 전해보아요.',
      ] },
    ] },
    { title: '마지막 핵심 요약', sections: [
      { items: [
        sunProfile ? `나를 이끄는 가치 · ${sunProfile.drive}` : '태양의 별자리 후보를 확인해 보아요.',
        moonProfile ? `마음이 편해지는 방식 · ${moonProfile.rest}` : '감정에 관한 부분은 달의 가능한 배치를 살펴보아요.',
        venusProfile ? `관계에서 소중한 것 · ${pairs[venus.sign]}` : '가까운 관계에서 편하게 느꼈던 순간을 돌아보아요.',
        preferredFocus ? `일에서 힘이 나는 조건 · ${preferredFocus.drive}` : '어떤 과제에 몰입하는지 작은 경험으로 찾아보아요.',
        saturnProfile ? `다루어 볼 과제 · ${saturnProfile.pressure}` : '',
      ] },
    ] },
  ];
}
