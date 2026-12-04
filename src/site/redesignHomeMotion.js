import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const motionQuery = '(prefers-reduced-motion: no-preference)';

export function motionWords(text) {
  return text.split(' ').map(word => `<span class="home-motion-word">${word}</span>`).join(' ');
}

export function animateScenario(panel) {
  if (!matchMedia(motionQuery).matches) return;
  gsap.from(panel.querySelectorAll('h3, .scenario-grid > *, .scenario-result'), {
    opacity: 0, y: 9, stagger: .045, duration: .28, ease: 'power2.out', clearProps: 'opacity,transform',
  });
}

export function bindHomeMotion(home) {
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  const find = selector => home.querySelector(selector);
  const all = selector => home.querySelectorAll(selector);

  media.add(`${motionQuery} and (min-width: 901px) and (min-height: 640px)`, () => {
    const hero = find('.home-hero');
    const cue = find('.hero-build-cue');
    const sheet = find('.hero-sheet');
    const copy = find('.home-hero-copy');
    hero.classList.add('is-building');
    cue.hidden = false;
    sheet.hidden = false;

    const timeline = gsap.timeline({ scrollTrigger: {
      trigger: hero, start: () => `top top+=${document.querySelector('.site-header').offsetHeight}`, end: 'bottom bottom', scrub: true,
    } });
    timeline.set(copy, { pointerEvents: 'none' }, 0)
      .fromTo(find('.hero-anchor-filled'), { clipPath: 'inset(100% 0 0)' }, { clipPath: 'inset(0% 0 0)', duration: .43, ease: 'none' }, 0)
      .fromTo(find('.hero-anchor-drawing'), { clipPath: 'inset(0 0 0%)' }, { clipPath: 'inset(0 0 100%)', duration: .43, ease: 'none' }, 0)
      .fromTo(find('.hero-anchor-scan'), { top: '100%', opacity: 0 }, { top: '0%', duration: .43, ease: 'none' }, 0)
      .to(find('.hero-anchor-scan'), { opacity: 1, duration: .06 }, .015)
      .to(find('.hero-anchor-scan'), { opacity: 0, duration: .065 }, .37)
      .to([cue, sheet], { autoAlpha: 0, duration: .14, stagger: .035 }, .13)
      .from(find('.hero-anchor'), { x: () => -innerWidth * .36, scale: 1.14, duration: .36, ease: 'power2.inOut' }, .32)
      .from(all('.anchor-markers span'), { opacity: 0, y: 8, stagger: .035, duration: .13 }, .47)
      .from(all('.home-hero h1 .home-motion-word'), { opacity: 0, y: 20, stagger: .025, duration: .18 }, .63)
      .from(all('.home-hero-copy > :not(h1)'), { opacity: 0, y: 12, stagger: .025, duration: .14 }, .80)
      .set(copy, { pointerEvents: 'auto' }, .94)
      .from(find('.hero-build-meter'), { scaleX: 0, duration: 1, ease: 'none' }, 0);

    function finishBuild() {
      const end = timeline.scrollTrigger.end;
      if (scrollY >= end - 1) return;
      window.scrollTo({ top: Math.ceil(end), behavior: 'instant' });
      ScrollTrigger.update();
    }

    function showHeadline() {
      finishBuild();
      copy.querySelector('h1').focus({ preventScroll: true });
    }

    cue.addEventListener('click', showHeadline);
    copy.addEventListener('focusin', finishBuild);
    return () => {
      hero.classList.remove('is-building');
      cue.hidden = true;
      sheet.hidden = true;
      cue.removeEventListener('click', showHeadline);
      copy.removeEventListener('focusin', finishBuild);
    };
  });

  media.add(`${motionQuery} and (min-width: 901px)`, () => {
    const story = find('.owner-story');
    const words = [...story.querySelectorAll('.home-motion-word')];
    story.classList.add('is-highlighting');
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: story,
        start: () => `top top+=${document.querySelector('.site-header').offsetHeight}`,
        end: '+=160%',
        scrub: true,
        pin: true,
        anticipatePin: 1,
      },
    });
    words.forEach((word, i) => {
      const lit = word.closest('em') ? 'var(--gold-text)' : 'var(--text)';
      timeline.to(word, { color: lit, duration: 1 / words.length, ease: 'none' }, i / words.length);
    });
    return () => story.classList.remove('is-highlighting');
  });

  media.add(motionQuery, () => {
    const reveals = all('.record-card, #site-explorer > .wrap > :is(.kicker, h2, .section-lede), .home-explorer, .capability-band .heading-row, .capability, .home-destination');
    reveals.forEach(element => gsap.from(element, {
      opacity: 0, y: 22, duration: .58, ease: 'power2.out', clearProps: 'opacity,transform',
      scrollTrigger: { trigger: element, start: 'top 96%', once: true },
    }));
    gsap.from(all('.closing-redesign h2 .home-motion-word, .closing-redesign h2 + p'), {
      opacity: 0, y: 16, duration: .52, stagger: .065, clearProps: 'opacity,transform',
      scrollTrigger: { trigger: find('.closing-redesign h2'), start: 'top 93%', once: true },
    });
  });
}
