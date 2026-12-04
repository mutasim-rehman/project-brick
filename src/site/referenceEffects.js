export function bindReferenceEffects(path) {
  if (path === '/') return;
  const main = document.querySelector('#main');
  for (const element of main.querySelectorAll('.product-chapter :is(h2, .product-view), .inventory-grid > article, .pocket-phones, .device-heading h2, .hardware-summary h2, .system-card, #roles > h2, .role-directory h2, .ai-steps article, #ai-features h2, .ai-comparison h2, .guardrails article, .policy-card, .pricing-questions h2')) {
    element.dataset.siteReveal = '';
  }
}

export function animatePanelContent(panel) {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  panel.animate([{ opacity: .45, translate: '0 9px' }, { opacity: 1, translate: '0 0' }], { duration: 320, easing: 'ease-out' });
}
