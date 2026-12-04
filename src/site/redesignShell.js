import { appUrl } from './shared.js';
import { icon } from './utils.js';
import { bindSiteChat, renderSiteChat } from './siteChat.js';

export const productNav = [
  ['/platform', 'Platform'], ['/hardware', 'Hardware'], ['/how-it-works', 'How it works'],
  ['/killick-ai', 'Killick AI'], ['/pricing', 'Pricing'],
];
export const demoLabel = 'Start free 30-day demo';
export const demoUrl = '/book-a-demo?interest=trial';

export function anchorArt(className = '') {
  return `<span class="anchor-art ${className}" aria-hidden="true"><img class="light-art" src="/redesign/anchor-light.webp" alt="" width="620" height="858"><img class="dark-art" src="/redesign/anchor-dark.webp" alt="" width="620" height="858"></span>`;
}

export function primaryLink(href = demoUrl, label = demoLabel) {
  return `<a class="button primary" href="${href}">${label}</a>`;
}

export function inlineLink(href, label) {
  return `<a class="inline-link" href="${href}">${label}</a>`;
}

export function kicker(label) {
  return `<p class="kicker">${label}</p>`;
}

export function nextStep(title, copy, { href = demoUrl, label = demoLabel, nextHref, nextLabel } = {}) {
  return `<section class="section wrap"><div class="next-step panel"><div>${kicker('Next step')}<h2>${title}</h2><p>${copy}</p></div><div class="next-actions">${primaryLink(href, label)}${nextHref ? inlineLink(nextHref, nextLabel) : ''}</div></div></section>`;
}

export function sectionTitle(label, title, copy = '') {
  return `${kicker(label)}<h2>${title}</h2>${copy ? `<p class="section-lede">${copy}</p>` : ''}`;
}

function links(items, path) {
  return items.map(([href, label]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
}

export function renderShell(path, page) {
  return `<div class="site-atmosphere" aria-hidden="true"><span></span><span></span><span></span></div><header class="site-header"><div class="header-inner">
    <a class="wordmark" href="/" aria-label="Site Killick home">SITEKILLICK</a>
    <nav class="desktop-nav" aria-label="Main navigation">${links(productNav, path)}</nav>
    <div class="header-actions">
      <button type="button" class="menu-toggle icon-button" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-nav">${icon('menu')}</button>
      <button type="button" class="theme-toggle icon-button" aria-label="Switch color theme"><span class="theme-dark-icon">${icon('sun')}</span><span class="theme-light-icon">${icon('moon')}</span></button>
      <a class="button primary header-demo" href="${demoUrl}">${demoLabel}</a>
    </div>
    <nav id="mobile-nav" class="mobile-nav" aria-label="Mobile navigation" hidden>${links([...productNav, ['/book-a-demo', 'Book a demo'], ['/contact', 'Contact'], ...(appUrl ? [['/sign-in', 'Sign in']] : [])], path)}<a class="button primary mobile-trial" href="${demoUrl}">${demoLabel}</a></nav>
  </div></header>
  <main id="main" tabindex="-1">${page}</main>
  <footer class="site-footer"><div class="wrap footer-grid">
    <div class="footer-brand"><a href="/" aria-label="Site Killick home">${anchorArt()}<span class="footer-wordmark">SITEKILLICK</span></a><p>Leave the site at the site.</p></div>
    <nav aria-label="Product"><h2>Product</h2>${links(productNav)}</nav>
    <nav aria-label="Company"><h2>Company</h2>${links([['/book-a-demo', 'Book a demo'], ['/contact', 'Contact'], ['/about', 'About'], ...(appUrl ? [['/sign-in', 'Sign in']] : [])])}</nav>
    <nav aria-label="Legal"><h2>Legal</h2>${links([['/legal/terms', 'Terms of Use'], ['/legal/privacy', 'Privacy Policy'], ['/legal/security', 'Security disclosure'], ['/legal', 'All policies']])}</nav>
  </div><div class="wrap footer-bottom">© ${new Date().getFullYear()} Site Killick. Product preview — feature availability is confirmed during your pilot.</div></footer>${renderSiteChat(demoUrl)}`;
}

export function bindShell() {
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  function applyTheme() {
    const dark = root.dataset.theme !== 'light';
    themeButton.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} theme`);
    themeColor.content = dark ? '#0c2340' : '#f0f4fa';
  }
  applyTheme();
  themeButton.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('sk-theme', root.dataset.theme); } catch { /* Theme remains usable without storage. */ }
    applyTheme();
  });

  const menu = document.querySelector('.menu-toggle');
  const mobile = document.querySelector('#mobile-nav');
  function setMenu(open) {
    mobile.hidden = !open;
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  menu.addEventListener('click', () => setMenu(mobile.hidden));
  mobile.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('click', event => {
    if (!mobile.hidden && !event.target.closest('.site-header')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobile.hidden) {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia('(min-width: 901px)').addEventListener('change', event => { if (event.matches) setMenu(false); });
  bindSiteChat();
}

export function bindTabs(list, render) {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  function select(tab, focus = false) {
    tabs.forEach(button => {
      button.setAttribute('aria-selected', String(button === tab));
      button.tabIndex = button === tab ? 0 : -1;
    });
    render(tab);
    if (focus) tab.focus();
  }
  list.addEventListener('click', event => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) select(tab);
  });
  list.addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target);
    const direction = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
    if (index < 0 || (!direction && event.key !== 'Home' && event.key !== 'End')) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + direction + tabs.length) % tabs.length;
    select(tabs[next], true);
  });
  return select;
}

export function tabButton(group, item, label, selected = false, extra = '') {
  return `<button type="button" role="tab" id="${group}-tab-${item}" aria-controls="${group}-panel" aria-selected="${selected}" tabindex="${selected ? 0 : -1}" data-value="${item}">${label}${extra}</button>`;
}
