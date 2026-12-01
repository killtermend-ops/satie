const header = document.querySelector('.header');
const toggle = header.querySelector('.mobile-toggle');
const navigation = header.querySelector('.navigation');

function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 24);
}

function setMenu(open) {
  header.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
header.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
const mobile = matchMedia('(max-width: 850px)');
mobile.addEventListener('change', () => setMenu(false));
toggle.hidden = false;
document.documentElement.classList.add('enhanced');

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('entered');
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: '0px 0px -36px' });
  document.querySelectorAll('.reveal').forEach(section => observer.observe(section));
}

// 머리글 실제 높이를 CSS 변수로: 메뉴 이동 시 앞 섹션이 비치지 않게
const setHead = () => document.documentElement.style.setProperty('--head', Math.floor(header.getBoundingClientRect().height) + 'px');
setHead();
window.addEventListener('resize', setHead, { passive: true });

// (v11 중지) 사진을 잘라 맞추지 않고 원본 비율 유지 — fitFirstPhotos는 호출하지 않음
const fitFirstPhotos = () => {
  const isMobile = matchMedia('(max-width: 850px)').matches;
  const head = Math.floor(header.getBoundingClientRect().height);
  const viewH = (window.visualViewport ? window.visualViewport.height : window.innerHeight);
  document.querySelectorAll('main section[id]').forEach(section => {
    const photo = section.querySelector('.photo');
    if (!photo) return;
    photo.style.height = ''; photo.style.aspectRatio = '';
    if (!isMobile) return;
    const offset = photo.getBoundingClientRect().top - section.getBoundingClientRect().top;
    const natural = photo.getBoundingClientRect().height;
    // 아이폰 사파리는 아래 도구 막대가 화면 위에 떠 있어 그만큼 더 뺀다
    const bottomBar = /iPhone|iPod/.test(navigator.userAgent) ? 64 : 0;
    const avail = Math.floor(viewH - head - offset - 24 - bottomBar);
    if (natural > avail && avail >= 160) {
      photo.style.height = avail + 'px';
      photo.style.aspectRatio = 'auto';
      const img = photo.querySelector('img');
      if (img) { img.classList.add('js-fit'); if (section.id === 'wine') img.style.objectPosition = '50% 85%'; }
    }
  });
};
let fitTimer;
const scheduleFit = () => { clearTimeout(fitTimer); fitTimer = setTimeout(() => { setHead(); }, 120); };
window.addEventListener('load', scheduleFit);
window.addEventListener('resize', scheduleFit, { passive: true });
if (document.fonts) document.fonts.ready.then(scheduleFit);

// v3.4 모바일: 메뉴로 이동했을 때 섹션 첫 사진이 화면 아래(사파리 도구 막대 포함)에서 잘리지 않도록
// 사진을 자르지 않고 원본 비율 그대로 크기만 줄인다.
const shrinkFirstPhotos = () => {
  const mobile = matchMedia('(max-width: 850px)').matches;
  const head = Math.floor(header.getBoundingClientRect().height);
  const viewH = window.innerHeight;
  const bottomBar = /iPhone|iPod/.test(navigator.userAgent) ? 84 : 16;
  document.querySelectorAll('main section[id]').forEach(section => {
    const photo = section.querySelector('.photo');
    if (!photo) return;
    photo.style.removeProperty('width'); photo.style.removeProperty('height');
    if (!mobile) return;
    const img = photo.querySelector('img');
    if (!img || !img.naturalWidth) return;
    const offset = photo.getBoundingClientRect().top - section.getBoundingClientRect().top;
    const avail = Math.floor(viewH - head - offset - bottomBar);
    const h = photo.getBoundingClientRect().height;
    if (h > avail && avail >= 160) {
      const ratio = img.naturalWidth / img.naturalHeight;
      photo.style.setProperty('height', avail + 'px', 'important');
      photo.style.setProperty('width', Math.round(avail * ratio) + 'px', 'important');
    }
  });
};
let shrinkTimer;
const scheduleShrink = () => { clearTimeout(shrinkTimer); shrinkTimer = setTimeout(() => { setHead(); shrinkFirstPhotos(); }, 150); };
window.addEventListener('load', scheduleShrink);
window.addEventListener('resize', scheduleShrink, { passive: true });
document.querySelectorAll('main section[id] .photo img').forEach(i => i.addEventListener('load', scheduleShrink));
