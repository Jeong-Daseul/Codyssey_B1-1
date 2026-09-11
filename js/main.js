// ============================================================================
// 0. 상수 & 엘리먼트 참조
// ============================================================================
const GITHUB_USERNAME = 'Jeong-Daseul';
const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`;

const SCROLL_TOP_THRESHOLD = 300; // 스크롤 탑 버튼이 나타나는 기준 (px)
const HEADER_SCROLLED_THRESHOLD = 60; // 네비게이션 배경색이 바뀌는 기준 (px)
const REVEAL_THRESHOLD = 0.3; // IntersectionObserver 임계값

const header = document.querySelector('#header');
const hamburger = document.querySelector('#hamburger');
const navMenu = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const themeToggle = document.querySelector('#theme-toggle');
const themeIcon = document.querySelector('#theme-icon');
const scrollTopBtn = document.querySelector('#scroll-top');
const typingNameEl = document.querySelector('#typing-name');
const skillsListEl = document.querySelector('#skills-list');
const projectsGridEl = document.querySelector('#projects-grid');
const projectsStatusEl = document.querySelector('#projects-status');
const projectsFilterEl = document.querySelector('#projects-filter');
const contactForm = document.querySelector('#contact-form');
const formSuccessEl = document.querySelector('#form-success');
const yearEl = document.querySelector('#year');

// ============================================================================
// 1. 상태 → 렌더링 흐름 (1): 다크 모드
//    이벤트(토글 클릭) → 상태 변경(theme) → 화면 전체 스타일 변경 + localStorage 저장
// ============================================================================
const themeState = {
  current: 'light',
};

const renderTheme = () => {
  document.documentElement.setAttribute('data-theme', themeState.current);
  themeIcon.classList.toggle('fa-moon', themeState.current === 'light');
  themeIcon.classList.toggle('fa-sun', themeState.current === 'dark');
};

const setTheme = (theme) => {
  themeState.current = theme;
  localStorage.setItem('theme', theme);
  renderTheme();
};

const initTheme = () => {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light' || savedTheme === 'dark') {
    setTheme(savedTheme);
    return;
  }
  // 보너스: 저장된 설정이 없으면 시스템 다크모드 감지
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  setTheme(prefersDark ? 'dark' : 'light');
};

themeToggle.addEventListener('click', () => {
  const next = themeState.current === 'light' ? 'dark' : 'light';
  setTheme(next);
});

// ============================================================================
// 2. 햄버거 메뉴 토글
// ============================================================================
hamburger.addEventListener('click', () => {
  const isActive = navMenu.classList.toggle('active');
  hamburger.classList.toggle('active', isActive);
  hamburger.setAttribute('aria-expanded', String(isActive));
});

// 메뉴 링크 클릭 시 모바일 메뉴 닫기 + 부드러운 스크롤
navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const targetId = link.getAttribute('href');
    const targetEl = document.querySelector(targetId);

    navMenu.classList.remove('active');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');

    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ============================================================================
// 3. 스크롤 이벤트: 네비게이션 배경 변경 + 스크롤 탑 버튼 표시
// ============================================================================
const handleScroll = () => {
  const { scrollY } = window;

  header.classList.toggle('scrolled', scrollY > HEADER_SCROLLED_THRESHOLD);
  scrollTopBtn.classList.toggle('visible', scrollY > SCROLL_TOP_THRESHOLD);
};

window.addEventListener('scroll', handleScroll);
handleScroll();

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ============================================================================
// 4. 스크롤 애니메이션 (Intersection Observer)
// ============================================================================
const revealTargets = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: REVEAL_THRESHOLD }
);

revealTargets.forEach((target) => revealObserver.observe(target));

// ============================================================================
// 5. Hero 타이핑 효과 (보너스)
// ============================================================================
const typeName = (text, speed = 140) => {
  let index = 0;
  typingNameEl.textContent = '';

  const tick = () => {
    if (index < text.length) {
      typingNameEl.textContent += text.charAt(index);
      index += 1;
      setTimeout(tick, speed);
    }
  };

  tick();
};

typeName('정다슬');

// ============================================================================
// 6. Skills 렌더링 (배열 + forEach + 템플릿 리터럴)
// ============================================================================
const skills = [
  { name: 'Python', icon: 'fa-brands fa-python' },
  { name: 'SQL', icon: 'fa-solid fa-database' },
  { name: '데이터 시각화', icon: 'fa-solid fa-chart-simple' },
  { name: '공공데이터 API 연동', icon: 'fa-solid fa-cloud-arrow-down' },
  { name: '마케팅 데이터 분석', icon: 'fa-solid fa-bullseye' },
  { name: 'Excel / PowerPoint', icon: 'fa-solid fa-file-powerpoint' },
  { name: 'Git & GitHub', icon: 'fa-brands fa-git-alt' },
  { name: 'HTML / CSS / JavaScript', icon: 'fa-brands fa-html5' },
];

const renderSkills = () => {
  skillsListEl.innerHTML = '';

  skills.forEach(({ name, icon }) => {
    const li = document.createElement('li');
    li.className = 'skill-chip';
    li.innerHTML = `<i class="${icon}" aria-hidden="true"></i><span>${name}</span>`;
    skillsListEl.appendChild(li);
  });
};

renderSkills();

// ============================================================================
// 7. 상태 → 렌더링 흐름 (2): GitHub Projects
//    이벤트(페이지 로드/재시도/필터 클릭) → 상태 변경(status/data/filter) → Projects 섹션 렌더링
// ============================================================================
const projectsState = {
  status: 'idle', // idle | loading | success | error | empty
  repos: [],
  errorMessage: '',
  activeFilter: 'all',
};

const escapeHtml = (str) =>
  String(str ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));

const getFilteredRepos = () => {
  const { repos, activeFilter } = projectsState;
  if (activeFilter === 'all') return repos;
  return repos.filter((repo) => repo.language === activeFilter);
};

const renderFilterButtons = () => {
  const languages = [
    ...new Set(projectsState.repos.map((repo) => repo.language).filter(Boolean)),
  ];

  if (languages.length === 0) {
    projectsFilterEl.innerHTML = '';
    return;
  }

  const buttons = ['all', ...languages];

  projectsFilterEl.innerHTML = buttons
    .map((lang) => {
      const isActive = lang === projectsState.activeFilter;
      const label = lang === 'all' ? '전체' : lang;
      return `<button type="button" class="filter-btn${isActive ? ' active' : ''}" data-lang="${escapeHtml(lang)}">${escapeHtml(label)}</button>`;
    })
    .join('');

  projectsFilterEl.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      projectsState.activeFilter = btn.dataset.lang;
      renderProjects();
    });
  });
};

const renderProjectCards = (repos) => {
  projectsGridEl.innerHTML = repos
    .map(({ name, description, html_url, stargazers_count, language }) => `
      <article class="project-card">
        <h3>${escapeHtml(name)}</h3>
        <p>${escapeHtml(description) || '설명이 없는 저장소입니다.'}</p>
        <div class="project-meta">
          <span><i class="fa-solid fa-star" aria-hidden="true"></i> ${stargazers_count}</span>
          ${language ? `<span><i class="fa-solid fa-code" aria-hidden="true"></i> ${escapeHtml(language)}</span>` : ''}
        </div>
        <a class="project-link" href="${html_url}" target="_blank" rel="noopener noreferrer">저장소 보기 →</a>
      </article>
    `)
    .join('');
};

const renderProjects = () => {
  const { status, errorMessage } = projectsState;

  if (status === 'loading') {
    projectsStatusEl.innerHTML = `<span class="spinner" aria-hidden="true"></span>로딩 중...`;
    projectsGridEl.innerHTML = '';
    projectsFilterEl.innerHTML = '';
    return;
  }

  if (status === 'error') {
    projectsStatusEl.innerHTML = `
      <div class="error-block">
        <span>프로젝트를 불러올 수 없습니다. (${escapeHtml(errorMessage)})</span>
        <button type="button" class="retry-btn" id="retry-btn">다시 시도</button>
      </div>
    `;
    projectsGridEl.innerHTML = '';
    projectsFilterEl.innerHTML = '';

    document.querySelector('#retry-btn').addEventListener('click', fetchProjects);
    return;
  }

  if (status === 'empty') {
    projectsStatusEl.textContent = '표시할 프로젝트가 없습니다.';
    projectsGridEl.innerHTML = '';
    projectsFilterEl.innerHTML = '';
    return;
  }

  // status === 'success'
  renderFilterButtons();
  const filtered = getFilteredRepos();

  if (filtered.length === 0) {
    projectsStatusEl.textContent = '해당 조건의 프로젝트가 없습니다.';
    projectsGridEl.innerHTML = '';
    return;
  }

  projectsStatusEl.textContent = `총 ${filtered.length}개의 저장소`;
  renderProjectCards(filtered);
};

async function fetchProjects() {
  projectsState.status = 'loading';
  renderProjects();

  try {
    const response = await fetch(GITHUB_API_URL);

    if (response.status === 403) {
      throw new Error('API 요청 한도를 초과했습니다 (403)');
    }

    if (!response.ok) {
      throw new Error(`서버 응답 오류 (${response.status})`);
    }

    const data = await response.json();

    if (!Array.isArray(data) || data.length === 0) {
      projectsState.status = 'empty';
      projectsState.repos = [];
      renderProjects();
      return;
    }

    projectsState.repos = data;
    projectsState.status = 'success';
    projectsState.activeFilter = 'all';
    renderProjects();
  } catch (error) {
    projectsState.status = 'error';
    projectsState.errorMessage = error.message;
    renderProjects();
  }
}

fetchProjects();

// ============================================================================
// 8. 상태 → 렌더링 흐름 (3): 문의 폼 유효성 검사
//    이벤트(input/submit) → 상태 변경(유효성 에러) → 에러 메시지 표시/숨김
// ============================================================================
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formFields = {
  name: document.querySelector('#name'),
  email: document.querySelector('#email'),
  message: document.querySelector('#message'),
};

const formErrorState = {
  name: '',
  email: '',
  message: '',
};

const renderFieldError = (field) => {
  const input = formFields[field];
  const errorEl = document.querySelector(`#${field}-error`);
  const message = formErrorState[field];

  errorEl.textContent = message;
  input.closest('.form-group').classList.toggle('invalid', Boolean(message));
};

const validateField = (field) => {
  const { value } = formFields[field];
  const trimmed = value.trim();

  if (field === 'name') {
    formErrorState.name = trimmed === '' ? '이름을 입력해 주세요.' : '';
  }

  if (field === 'email') {
    if (trimmed === '') {
      formErrorState.email = '이메일을 입력해 주세요.';
    } else if (!EMAIL_REGEX.test(trimmed)) {
      formErrorState.email = '올바른 이메일 형식이 아닙니다.';
    } else {
      formErrorState.email = '';
    }
  }

  if (field === 'message') {
    formErrorState.message = trimmed === '' ? '메시지를 입력해 주세요.' : '';
  }

  renderFieldError(field);
  return formErrorState[field] === '';
};

Object.keys(formFields).forEach((field) => {
  formFields[field].addEventListener('input', () => validateField(field));
});

contactForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const results = Object.keys(formFields).map((field) => validateField(field));
  const isValid = results.every(Boolean);

  if (!isValid) {
    formSuccessEl.textContent = '';
    return;
  }

  const { name, email, message } = {
    name: formFields.name.value.trim(),
    email: formFields.email.value.trim(),
    message: formFields.message.value.trim(),
  };

  formSuccessEl.textContent = `${name}님, 메시지가 성공적으로 전송되었습니다. 감사합니다!`;
  contactForm.reset();
  Object.keys(formFields).forEach((field) => {
    formErrorState[field] = '';
    renderFieldError(field);
  });

  // eslint-disable-next-line no-console
  console.log('문의 폼 제출:', { name, email, message });
});

// ============================================================================
// 9. 기타 초기화
// ============================================================================
yearEl.textContent = new Date().getFullYear();
initTheme();
