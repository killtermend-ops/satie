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
