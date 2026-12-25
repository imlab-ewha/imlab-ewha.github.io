# IMLab Website

이화여자대학교 Information Management Lab. 홈페이지 소스입니다.
[Astro](https://astro.build/)로 만든 정적 사이트이며, `main`에 push하면 GitHub Pages(https://imlab-ewha.github.io)에 자동 배포됩니다.

## 내용 구성

사이트 내용은 `src/content/`에 YAML로 있습니다.

| 파일 | 내용 |
| --- | --- |
| `people/<id>.yaml` | 구성원 (1명당 파일 1개) |
| `news.yaml` | 소식 |
| `publications.yaml` | 논문·특허·소프트웨어 |
| `projects.yaml` | 연구 과제 |
| `research.yaml` | 연구 분야 |
| `courses.yaml` | 학기별 강의 |
| `supporters.yaml` | 지원 기관 로고 |
| `settings.yaml` | 연락처 |

입력 규칙은 `src/content.config.ts`에 있습니다. 값이 틀리면 빌드가 멈추고 문제가 된 파일을 알려 줍니다.

## 갤러리

`src/assets/gallery/<연도>/<행사>/`에 행사별로 보관합니다.

- `album.json`: `title`, `date`(`YYYY-MM-DD`), `category`(`lab-activities` | `conferences` | `events`), 여러 날 행사면 `endDate`
- 사진: `01-xxxx.webp`처럼 순서대로 이름을 붙입니다. 첫 사진이 대표 사진입니다.

## 로컬 실행

Node.js 24가 필요합니다.

```bash
nvm use
npm install
npm run dev      # http://localhost:4321
```
