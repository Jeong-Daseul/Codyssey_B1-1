# B1-1. 나를 소개하는 웹페이지 처음부터 만들기

순수 HTML / CSS / JavaScript(ES6+)만으로 제작한 반응형 포트폴리오 웹사이트입니다.
외부 프레임워크(React, Vue, jQuery, Bootstrap, Tailwind 등) 없이 DOM 조작·이벤트 처리·비동기 통신의 기본기를 익히는 것을 목표로 합니다.

## 배포 URL

- GitHub Pages: https://jeong-daseul.github.io/b1-1-portfolio/
- GitHub 저장소: https://github.com/Jeong-Daseul/b1-1-portfolio

## 사용 기술

- HTML5 (시맨틱 마크업: header, nav, main, section, article, footer)
- CSS3 (CSS 변수, Flexbox, Grid, 미디어 쿼리, 트랜지션/애니메이션)
- Vanilla JavaScript ES6+ (const/let, 화살표 함수, 템플릿 리터럴, 구조분해 할당, map/filter/forEach, async/await, fetch)
- GitHub REST API (`GET /users/{username}/repos`)
- Web Storage API (localStorage)
- Intersection Observer API
- Font Awesome (아이콘), Google Fonts (Poppins, Noto Sans KR)

## 폴더 구조

```
B1-1/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── images/
│   └── profile.svg
└── README.md
```

## 주요 기능

- **반응형 레이아웃**: 모바일 퍼스트로 작성, 768px(태블릿) / 1024px(데스크톱) 브레이크포인트 적용
- **다크 모드**: 토글 클릭 시 `[data-theme="dark"]` 전환, 선택값은 `localStorage`에 저장되어 새로고침 후에도 유지. 저장된 값이 없으면 `prefers-color-scheme`로 시스템 설정을 자동 감지(보너스)
- **햄버거 메뉴**: 모바일 화면에서 `classList.toggle('active')`로 메뉴 표시/숨김
- **부드러운 스크롤**: 네비게이션 클릭 시 `scrollIntoView({ behavior: 'smooth' })`로 해당 섹션 이동
- **스크롤 인터랙션**
  - 스크롤 60px 이상 → 네비게이션 배경색 변경
  - 스크롤 300px 이상 → 맨 위로 이동 버튼 노출
  - `IntersectionObserver`(threshold 0.3)로 섹션 등장 애니메이션 적용
- **GitHub API 연동**: `fetch` + `async/await`로 본인 저장소 목록을 가져와 카드로 렌더링
  - 로딩 상태: 스피너 + "로딩 중..." 표시
  - 성공 상태: 카드 리스트 렌더링 (`map`으로 변환)
  - 에러 상태(레이트 리밋 403 포함): "프로젝트를 불러올 수 없습니다" 메시지 + 다시 시도 버튼
  - 빈 상태: "표시할 프로젝트가 없습니다" 메시지
  - 언어별 필터링(보너스): 저장소 language 값 기준 `filter()`로 목록 필터링
- **문의 폼 유효성 검사**: 필수값/이메일 형식 검증, 입력 필드 근처에 에러 메시지 표시, 제출 시 `preventDefault()` 후 성공 메시지 노출
- **Hero 타이핑 효과(보너스)**: 이름이 한 글자씩 나타나는 애니메이션

## 상태 → 렌더링 흐름 (3가지)

1. **다크 모드**: 토글 클릭 이벤트 → `themeState.current` 변경 → `data-theme` 속성 변경으로 전체 화면 스타일 갱신 + localStorage 저장
2. **GitHub API 호출**: 페이지 로드/재시도 버튼 클릭 → `projectsState.status`(loading/success/error/empty) 변경 → Projects 섹션 렌더링 변경
3. **폼 유효성 검사**: input 이벤트 → `formErrorState` 변경 → 에러 메시지 표시/숨김
4. (보너스) **프로젝트 필터링**: 필터 버튼 클릭 → `projectsState.activeFilter` 변경 → 프로젝트 카드 목록 변경

## 기준값 (자유 변경 가능 항목)

| 항목 | 값 |
| --- | --- |
| 스크롤 탑 버튼 노출 기준 | `scrollY > 300px` |
| 네비게이션 배경 변경 기준 | `scrollY > 60px` |
| Intersection Observer threshold | `0.3` |

## 로컬 개발 환경

1. VS Code에서 `B1-1` 폴더를 엽니다.
2. `Live Server` 확장 프로그램을 설치합니다.
3. `index.html`에서 우클릭 → `Open with Live Server`로 실행합니다.

## GitHub API 주의사항

- 인증 없이 호출 시 시간당 60회 제한이 있습니다. 짧은 시간 내 반복 새로고침을 피해 주세요.
- 레이트 리밋 초과(403) 시 에러 상태 UI(재시도 버튼 포함)가 표시됩니다.

## 스크린샷

| 데스크톱 (라이트) | 데스크톱 (다크) | 모바일 |
| --- | --- | --- |
| ![데스크톱 라이트 모드 화면](images/screenshots/desktop-light.jpg) | ![데스크톱 다크 모드 화면](images/screenshots/desktop-dark.jpg) | ![모바일 반응형 화면, 햄버거 메뉴와 Skills 그리드](images/screenshots/mobile.png) |
