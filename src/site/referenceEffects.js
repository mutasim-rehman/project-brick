import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const motionQuery = '(prefers-reduced-motion: no-preference)';
const desktopMotion = `${motionQuery} and (min-width: 901px) and (min-height: 640px)`;
const mobileMotion = `${motionQuery} and (max-width: 900px)`;

export function animatePanelContent(panel) {
  if (!matchMedia(motionQuery).matches || !panel) return;
  panel.animate([{ opacity: .45, translate: '0 9px' }, { opacity: 1, translate: '0 0' }], { duration: 320, easing: 'ease-out' });
}

function headerOffset() {
  return document.querySelector('.site-header')?.offsetHeight || 76;
}

function wrapWords(element) {
  if (!element || element.querySelector('.site-motion-word')) return [...(element?.querySelectorAll('.site-motion-word') || [])];
  const walk = node => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = node.textContent.split(/(\s+)/);
      if (parts.length === 1 && !parts[0].trim()) return;
      const frag = document.createDocumentFragment();
      parts.forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.append(part);
          return;
        }
        const span = document.createElement('span');
        span.className = 'site-motion-word';
        span.textContent = part;
        frag.append(span);
      });
      node.replaceWith(frag);
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE && !node.matches('br, svg, img, button, a, input, select, textarea')) {
      [...node.childNodes].forEach(walk);
    }
  };
  [...element.childNodes].forEach(walk);
  return [...element.querySelectorAll('.site-motion-word')];
}

function revealOnce(elements, { y = 24, start = 'top 92%' } = {}) {
  elements.forEach(element => {
    if (!element) return;
    gsap.from(element, {
      opacity: 0,
      y,
      duration: .58,
      ease: 'power2.out',
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: element, start, once: true },
    });
  });
}

function wordHighlight(section, heading, { pin = true, end = '+=120%' } = {}) {
  if (!section || !heading) return;
  const words = wrapWords(heading);
  if (!words.length) return;
  section.classList.add('is-highlighting');
  if (pin) section.classList.add('is-pinned-highlight');
  const timeline = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: pin ? () => `top top+=${headerOffset()}` : 'top 72%',
      end: pin ? end : 'bottom 42%',
      scrub: true,
      pin: pin || false,
      anticipatePin: pin ? 1 : 0,
    },
  });
  words.forEach((word, i) => {
    const lit = word.closest('em') ? 'var(--gold-text)' : 'var(--text)';
    timeline.to(word, { color: lit, duration: 1 / words.length, ease: 'none' }, i / words.length);
  });
}

function markReveal(main, selectors) {
  for (const element of main.querySelectorAll(selectors)) element.dataset.siteReveal = '';
}

export function bindReferenceEffects(path) {
  if (path === '/' || path === '/hardware') return;
  gsap.registerPlugin(ScrollTrigger);
  const main = document.querySelector('#main');
  if (!main) return;

  markReveal(main, [
    '.product-chapter :is(h2, .product-view)',
    '.inventory-grid > article',
    '.pocket-phones .product-image',
    '.role-directory .panel',
    '.ai-comparison h2',
    '.guardrails article',
    '.policy-card',
    '.pricing-questions details',
    '.pricing-block',
    '.demo-form',
    '.next-step',
  ].join(', '));

  if (!matchMedia(motionQuery).matches) return;
  const media = gsap.matchMedia();
  const all = selector => [...main.querySelectorAll(selector)];

  if (path === '/platform') {
    media.add(desktopMotion, () => {
      wordHighlight(main.querySelector('.platform-hero'), main.querySelector('.platform-hero h1'), { pin: false });
      all('.product-chapter').forEach(chapter => {
        const copy = chapter.querySelector('.product-copy');
        const visual = chapter.querySelector('.product-visual');
        if (copy) ScrollTrigger.create({
          trigger: chapter,
          start: () => `top top+=${headerOffset() + 18}`,
          end: 'bottom bottom',
          pin: copy,
          pinSpacing: false,
          anticipatePin: 1,
        });
        if (visual) gsap.from(visual, {
          opacity: .35,
          y: 36,
          scale: .975,
          ease: 'none',
          scrollTrigger: { trigger: chapter, start: 'top 82%', end: 'center 48%', scrub: true },
        });
      });
      revealOnce(all('.inventory-grid > article, .pocket-phones .product-image, .next-step'));
    });
    media.add(mobileMotion, () => {
      revealOnce(all('.product-chapter, .inventory-grid > article, .pocket-phones .product-image'), { start: 'top 96%' });
    });
  }

  if (path === '/how-it-works') {
    media.add(desktopMotion, () => {
      const pills = all('.process-pills li');
      pills.forEach((pill, i) => {
        gsap.fromTo(pill, { autoAlpha: .55, y: 10 }, {
          autoAlpha: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: pill.closest('.page-hero'),
            start: `top+=${10 + i * 16}% center`,
            end: `top+=${28 + i * 16}% center`,
            scrub: true,
          },
        });
      });
      const explorer = main.querySelector('.role-explorer > :first-child');
      if (explorer) ScrollTrigger.create({
        trigger: '#roles',
        start: () => `top top+=${headerOffset() + 18}`,
        end: 'bottom bottom',
        pin: explorer,
        pinSpacing: false,
        anticipatePin: 1,
      });
      wordHighlight(main.querySelector('.blueprint-band.section.center'), main.querySelector('.blueprint-band.section.center h2'));
      revealOnce(all('.role-directory .panel'));
    });
    media.add(mobileMotion, () => {
      revealOnce(all('.role-directory .panel, .process-pills li'), { start: 'top 96%' });
    });
  }

  if (path === '/killick-ai') {
    media.add(desktopMotion, () => {
      wordHighlight(main.querySelector('.page-hero'), main.querySelector('.ai-hero h1'), { end: '+=100%' });
      const steps = main.querySelector('.ai-steps');
      const cards = all('.ai-steps article');
      if (steps && cards.length) {
        steps.classList.add('is-staging');
        cards.forEach((card, i) => card.toggleAttribute('data-active', i === 0));
        ScrollTrigger.create({
          trigger: steps.closest('.section') || steps,
          start: () => `top top+=${headerOffset() + 18}`,
          end: () => `+=${Math.round(innerHeight * 1.35)}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          onUpdate: self => {
            const index = Math.min(cards.length - 1, Math.floor(self.progress * cards.length));
            cards.forEach((card, i) => card.toggleAttribute('data-active', i === index));
            steps.style.setProperty('--ai-progress', ((index + 1) / cards.length * 100) + '%');
          },
        });
      }
      revealOnce(all('.comparison-table article, .guardrails article, .next-step'));
    });
    media.add(mobileMotion, () => {
      revealOnce(all('.ai-steps article, .guardrails article, .comparison-table article'), { start: 'top 96%' });
    });
  }

  if (path === '/pricing') {
    media.add(desktopMotion, () => {
      wordHighlight(main.querySelector('.pricing-hero'), main.querySelector('.pricing-hero h1'), { end: '+=90%' });
      revealOnce(all('.pricing-block, .included, .pricing-questions details, .pricing-cta .next-step'));
    });
    media.add(mobileMotion, () => {
      revealOnce(all('.pricing-block, .pricing-questions details'), { start: 'top 96%' });
    });
  }

  if (path === '/book-a-demo') {
    media.add(desktopMotion, () => {
      const agenda = main.querySelector('.demo-agenda');
      const items = all('.demo-agenda li');
      if (agenda && items.length) {
        agenda.classList.add('is-staging');
        items[0]?.toggleAttribute('data-active', true);
        ScrollTrigger.create({
          trigger: agenda,
          start: () => `top top+=${headerOffset() + 36}`,
          end: () => `+=${Math.round(innerHeight * .85)}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          onUpdate: self => {
            const index = Math.min(items.length - 1, Math.floor(self.progress * items.length));
            items.forEach((item, i) => {
              item.toggleAttribute('data-active', i === index);
              item.toggleAttribute('data-done', i < index);
            });
          },
        });
      }
      revealOnce(all('.demo-form'));
    });
    media.add(mobileMotion, () => {
      revealOnce(all('.demo-agenda li, .demo-form'), { start: 'top 96%' });
    });
  }

  if (path.startsWith('/legal') || path === '/about' || path === '/contact') {
    media.add(motionQuery, () => {
      revealOnce(all('.policy-card, .about-origin > *, .about-principles article, .contact-planner-layout > *, .page-hero :is(h1, .hero-lede)'), { start: 'top 94%' });
    });
  }
}
