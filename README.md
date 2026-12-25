# IMLab Website

이화여자대학교 Information Management Lab. 홈페이지 소스입니다.
[Astro](https://astro.build/)로 만든 정적 사이트이며, `main`에 push하면 GitHub Pages(https://imlab-ewha.github.io)에 자동 배포됩니다.

## 내용 구성

사이트 내용은 `src/content/`에 YAML로 있으며, [Pages CMS](https://pagescms.org)에서도 편집할 수 있습니다 (`.pages.yml`).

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

앨범은 `src/content/gallery/`에 앨범당 YAML 파일 1개, 사진은 `src/assets/gallery/`에 있습니다.

- 앨범 파일: `title`, `date`(`YYYY-MM-DD`), `category`(`lab-activities` | `conferences` | `events`), 여러 날 행사면 `end_date`, 그리고 `photos`(사진 경로 목록, 첫 사진이 대표 사진)
- 사진 경로는 `/assets/gallery/...`로 적습니다. 미리보기와 화면용 크기는 빌드할 때 자동으로 만들어집니다.

## 로컬 실행

Node.js 24가 필요합니다.

```bash
nvm use
npm install
npm run dev      # http://localhost:4321
```
