# IMLab 홈페이지

이화여자대학교 Information Management Lab. 홈페이지 소스입니다. [Astro](https://astro.build/)로 만든 정적 사이트이며, `main` 브랜치에 push하면 GitHub Actions가 빌드해서 GitHub Pages(https://imlab-ewha.github.io)에 배포합니다.

확정한 시안(`/home/imlab/imlab-ewha`)을 이 저장소의 Astro 페이지로 옮겼습니다. 홈페이지를 수정하고 미리 볼 때는 이 저장소(`imlab-ewha.github.io`)에서 작업합니다. 연구 분야, 과제, 하이라이트, 학기별 강의는 목록에서 확인할 수 있고 별도 상세 페이지는 생성하지 않습니다.

## 내용 수정

아래 목록과 연락처는 `src/content/`에서 관리합니다. 갤러리는 `src/assets/gallery/`에 행사별로 보관합니다.

| 파일 | 내용 | 비고 |
| --- | --- | --- |
| `people/<id>.yaml` | 구성원 1명당 파일 1개 | 파일 이름이 주소가 됩니다 (`/people/<id>/`). `order`가 작을수록 앞에 나옵니다. |
| `news.yaml` | 소식 | 날짜(`YYYY-MM`) 최신순으로 표시. 같은 달이면 파일 순서대로. |
| `publications.yaml` | 논문·특허·소프트웨어 | 파일 순서대로 표시 |
| `projects.yaml` | 연구 과제 | 파일 순서대로 표시 |
| `research.yaml` | 연구 분야 | `id`로 홈의 바로가기와 선화 애니메이션을 연결합니다. `match_pattern`은 현재 화면에서 사용하지 않습니다. |
| `courses.yaml` | 학기별 강의 | 현재 학기는 빌드 날짜로 자동 판단 (8~2월 가을, 3~7월 봄) |
| `supporters.yaml` | 홈 하단 지원 기관 로고 | |
| `settings.yaml` | 연락처 이메일, 주소, 지도 링크 | |

각 항목에 들어갈 수 있는 값은 `src/content.config.ts`에 정의되어 있습니다. 필수 항목이 빠지거나 값이 틀리면(예: 날짜 형식, category 오타) 빌드가 멈추고 어느 파일이 문제인지 알려 줍니다.

사진과 로고는 `public/assets/images/`에 넣고, YAML에는 `/assets/images/파일이름` 형태로 적습니다.

## 갤러리에 행사 추가하기

1. `src/assets/gallery/2026/kcc/`처럼 연도 폴더 아래에 행사 폴더를 만듭니다.
2. 기존 행사의 `album.json`을 복사하고 정식 행사명(`title`), 시작일(`date`), 분류(`category`)를 입력합니다. 날짜는 `YYYY-MM-DD`로 적고, 여러 날 진행한 행사만 `endDate`를 추가합니다.
3. 분류는 `lab-activities`, `conferences`, `events` 중 하나를 사용합니다. 각 분류에서 시작일이 최근인 행사부터 표시합니다.
4. 같은 폴더에 사진을 `01-5829.webp`, `02-5828.webp`처럼 원하는 순서로 넣습니다. 소문자 확장자 `.webp`, `.jpg`, `.jpeg`, `.png`를 지원합니다. 첫 사진이 대표 사진이 되며 빌드할 때 앞의 최대 세 장으로 미리보기를 만듭니다.

## 디자인 수정

| 위치 | 내용 |
| --- | --- |
| `src/layouts/DesignedLayout.astro` | 모든 페이지의 공통 메뉴, 푸터, 스타일과 스크립트 |
| `src/layouts/NewsLayout.astro` | Highlights, Media Coverage, Gallery의 공통 탭 |
| `src/components/research-motion/` | 연구 분야별 선화 위에 재생되는 SVG 애니메이션 |
| `src/pages/` | 페이지별 구성. 폴더 구조가 곧 주소입니다. |
| `src/components/` | 여러 페이지에서 쓰는 조각 (구성원 카드, 논문 목록, 푸터 등) |
| `src/lib/site.ts` | 데이터 읽기, 라벨, 문장 나누기 같은 공용 함수 |
| `public/assets/` | CSS, JS, 폰트, 일러스트, 사진 (그대로 복사되어 배포) |

## 내 컴퓨터에서 미리보기

Node.js 24가 필요합니다 (`.nvmrc`). nvm을 쓰는 경우 다음 명령으로 실행할 수 있습니다.

```bash
nvm use            # .nvmrc의 Node 24로 전환
npm install        # 처음 한 번
npm run dev        # http://localhost:4321 에서 미리보기 (저장하면 자동 새로고침)
```

로컬 미리보기에서 `/research/?compare=1`을 열면 각 그림 아래에서 원본과 모션을 비교하고 다시 재생할 수 있습니다. 일반 방문자에게는 비교 버튼이 보이지 않습니다.

배포 전에는 아래 명령으로 빌드 결과를 확인합니다.

```bash
npm run build      # dist/ 에 완성된 사이트 생성
npm run check      # 타입 검사
npm run preview    # 빌드 결과 미리보기
```

## 배포

`.github/workflows/deploy.yml`이 `main` 브랜치 push마다 빌드하고 배포합니다. 저장소 Settings → Pages → Build and deployment → Source가 **GitHub Actions**로 설정되어 있어야 합니다.
