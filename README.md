# Middle of Starwhere

태어난 순간의 하늘을 출생차트로 그리고, 차트 해석과 일간·월간·연간 운세를 볼 수 있는 한국어 웹앱입니다.

[공개 웹앱 열기](https://middle-of-starwhere.fly.dev/)

## 이용 방법

1. 브라우저에서 웹앱을 열고 별명과 생년월일을 입력합니다. 출생 시각과 장소는 아는 경우에 입력합니다.
2. **내 출생차트 만들기**를 누른 뒤 **동의하고 저장** 또는 **저장하지 않고 계속**을 선택합니다.
3. **전체 해석**을 열면 태양·달·상승점의 **핵심 3요소**가 바로 표시됩니다. 성격 종합, 연애와 결혼, 직업과 돈 등 아래 해석은 각 주제 버튼을 눌러 펼치거나 접을 수 있습니다.
4. **운세 보기**에서 일간·월간·연간을 고르고 날짜를 선택합니다. **이미지 저장**을 누르면 차트가 PNG로 다운로드됩니다. **QR로 공유**를 선택하면 공개 웹앱으로 연결되는 QR 코드를 PNG에 넣을 수 있습니다.

### 출생차트 보관

- **동의하고 저장**을 선택하면 별명과 출생 정보가 브라우저의 `HttpOnly` 쿠키에 1년간 저장됩니다. 같은 브라우저로 다시 접속하면 저장된 차트가 열립니다.
- **저장하지 않고 계속**을 선택해도 현재 페이지에서 차트와 전체 해석, 운세를 볼 수 있습니다. 페이지를 새로고침하거나 다시 접속하면 출생 정보를 다시 입력합니다.
- **처음부터 다시 시작**을 누르거나 브라우저에서 사이트 쿠키를 지우면 저장된 정보가 삭제됩니다. 이전 버전에서 자동으로 저장된 차트가 있으면 다음 접속 때 저장 동의를 묻습니다.

## 계산 기준

- 출생차트는 열대 황도, 지구 중심 황경, 홀사인 하우스를 사용합니다. 도시를 선택하면 도시 중심 좌표와 시간대를 사용합니다. 다른 좌표와 시간대가 필요하면 직접 입력할 수 있습니다.
- 시각이나 장소를 생략하면 가능한 출생 시간 범위를 계산합니다. 원형 차트에는 대표 위치를 표시하고, 범위 안에서 별자리가 바뀐 천체는 후보를 표시합니다. 서머타임 때문에 동일한 시각이 두 번 나타나면 두 후보 시각을 반영합니다.
- 운세 화면의 오늘 날짜는 서버가 제공하는 현재 시각을 브라우저 시간대로 변환해 표시합니다. 운세는 해당 기간의 천체와 출생차트 지점 사이의 각도를 샘플링해 가까운 시점을 추정하고, 이에 맞는 해석 규칙과 조언을 적용합니다.
- 출생일은 1900년부터 오늘까지, 운세 날짜는 1900년부터 2100년까지 지정할 수 있습니다.

## Fly.io 운영 및 재배포

공개 서비스는 Fly.io 도쿄 리전(`nrt`)의 머신 한 대에서 운영합니다. 유휴 상태에서는 머신이 중지되며, 새 요청을 받으면 자동으로 시작됩니다. 이때 첫 접속이 잠시 느릴 수 있습니다.

운영 앱에 접근할 수 있는 Fly.io 계정으로 `fly auth login`을 실행한 뒤, 프로젝트 폴더에서 재배포하고 상태를 확인합니다.

```powershell
fly deploy --remote-only --ha=false
fly checks list
```

[fly.toml](fly.toml)의 `PUBLIC_URL`은 공유 이미지의 QR 주소와 HTTPS 쿠키 설정에 사용됩니다.

## 로컬 개발

Node.js 22 이상에서 프로젝트 폴더를 열고 실행합니다. 의존 라이브러리와 도시 데이터가 저장소에 포함되어 있어 패키지 설치 없이 실행할 수 있습니다.

```powershell
node server.mjs
```

기본 주소는 `127.0.0.1:3000`입니다. 환경 변수 `HOST`와 `PORT`로 변경할 수 있습니다. [로컬 개발 서버 열기](http://127.0.0.1:3000)

## 포함한 데이터와 라이브러리

- [Astronomy Engine](https://github.com/cosinekitty/astronomy) 2.1.19 (MIT). Don Cross의 저작권 고지와 MIT 라이선스 전문은 [라이브러리 소스](vendor/astronomy.cjs) 상단에 있습니다.
- [QR Code Generator](https://github.com/kazuhikoarase/qrcode-generator) 1.4.4 (MIT). Kazuhiko Arase의 저작권 고지는 [라이브러리 소스](public/qrcode.js) 상단에 있으며, MIT 라이선스 전문은 아래에 있습니다.
- 도시 검색 데이터의 출처는 [GeoNames](https://www.geonames.org/)의 [`cities15000.zip`](https://download.geonames.org/export/dump/cities15000.zip)이며, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)이 적용됩니다. 원본에서 도시명, 국가 코드, 좌표, 시간대, 인구 등 일부 필드를 추리고 검색용 대체 이름을 선별해 [압축 TSV 파일](data/cities.tsv.gz)로 저장했습니다. 원본 데이터는 정확성, 최신성, 완전성에 대한 보증 없이 제공됩니다. [GeoNames 데이터 배포 안내](https://download.geonames.org/export/dump/readme.txt)

도시 데이터를 갱신하려면 압축을 푼 `cities15000.txt`를 프로젝트 폴더에 두고 `node scripts/import-cities.mjs cities15000.txt`를 실행합니다.

<details>
<summary>QR Code Generator MIT 라이선스 전문</summary>

```text
MIT License

Copyright (c) 2009 Kazuhiko Arase

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

</details>

## 일러스트

두 일러스트는 내장 ImageGen으로 제작했습니다. 아래는 각 에셋의 생성 프롬프트입니다.

<details><summary>첫 화면의 토성과 우주비행사</summary>

> Create a single landscape hero illustration asset for a warm Korean natal chart web app. Flat vector-like editorial children's picture-book illustration with refined subtle risograph paper texture. Full bleed deep aubergine night sky (#2a203f) with tiny sparse cream four-point stars scattered around, a winding trail of small stars and warm dotted orbital line. Central subject is one massive peach and pink ringed Saturn planet (the rings diagonal bottom left to top right), with a tiny adorable human astronaut floating along the lower right side, pearly white spacesuit and a muted lavender helmet. A small lavender moon above and left, softly lit dusty rose Milky Way speckles. Color palette deep plum, lilac, pink peach, apricot, and ivory. Calm, spare, approachable flat silhouettes, print-like grain. The main planet and the astronaut are grouped near middle horizontally and at about the middle vertically, generous expanse of plain deep plum on all sides, especially top 20% and bottom 25%, so this can fade into the header background. Artwork only, absolutely no characters of text, no logo, no UI, no borders.

</details>

<details><summary>결과 화면의 초승달과 궤도</summary>

> A single extra wide website banner illustration for the heading of a Korean birth chart and horoscope app. Landscape composition, restrained flat picture-book editorial illustration, warm and tender pastel night-sky motifs on a very pale lilac background #f4ebfc, nearly white with subtle paper grain. Keep the whole middle 64 percent almost blank, flat pale lilac all the way vertically for readable dark text to be laid on later. Along the far left edge only draw a small lavender crescent moon, a dusty peach mini planet and a few delicate cream stars; along the far right edge only draw a sleepy small peach-pink ringed planet and a trailing lavender dotted orbit, plus 3 tiny stars. Place these motifs around the vertical middle, sufficiently close to two side edges so the central field is absolutely clean. Sophisticated minimal balanced treatment for a warm Flat Design space themed product. Gentle peach, aubergine-lilac, lilac and ivory only. No text, glyphs, words, logos, frames, or UI.

</details>
