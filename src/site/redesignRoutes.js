import { policies } from './content.js';
import { appUrl } from './shared.js';
import { kicker, primaryLink } from './redesignShell.js';
import { escapeHtml } from './utils.js';

export const routes = {
  '/': async () => {
    const page = await import('./redesignHome.js');
    return { render: page.homePage, bind: page.bindHomePage };
  },
  '/platform': async () => {
    const page = await import('./redesignPlatform.js');
    return { render: page.platformPage, bind: page.bindPlatformPage };
  },
  '/hardware': async () => {
    const page = await import('./redesignHardwareLegal.js');
    return { render: page.hardwarePage, bind: page.bindHardwarePage };
  },
  '/how-it-works': async () => {
    const page = await import('./redesignRolesAi.js');
    return { render: page.rolesPage, bind: page.bindRolesPage };
  },
  '/killick-ai': async () => {
    const page = await import('./redesignRolesAi.js');
    return { render: page.aiPage, bind: page.bindAiPage };
  },
  '/pricing': async () => {
    const page = await import('./pricing.js');
    return { render: page.pricingPage, bind: page.bindPricing };
  },
  '/book-a-demo': async () => {
    const page = await import('./redesignDemo.js');
    return { render: page.bookDemoPage, bind: page.bindBookDemo };
  },
  '/contact': async () => {
    const page = await import('./contact.js');
    return { render: page.contactPage, bind: page.bindContact };
  },
  '/about': async () => {
    const page = await import('./destinations.js');
    return { render: page.aboutPage };
  },
  '/legal': async () => {
    const page = await import('./redesignHardwareLegal.js');
    return { render: () => page.legalPage() };
  },
  '/sign-in': async () => {
    if (!appUrl) return notFound();
    return { render: () => `<section class="blueprint-band page-hero"><div class="wrap">${kicker('Workspace access')}<h1>Continue to Site Killick.</h1><p class="hero-lede">Open the Site Killick application workspace.</p><div class="actions">${primaryLink(escapeHtml(appUrl), 'Sign in')}</div></div></section>` };
  },
};

export const publicPaths = [...Object.keys(routes), ...policies.map(policy => '/legal/' + policy.slug)];

async function notFound() {
  const page = await import('./redesignHardwareLegal.js');
  return { render: page.notFoundPage };
}

export async function loadRoute(path) {
  if (Object.hasOwn(routes, path)) return routes[path]();
  const policy = policies.find(item => path === '/legal/' + item.slug);
  if (policy) {
    const page = await import('./redesignHardwareLegal.js');
    return { render: () => page.legalPage(policy.slug) };
  }
  return notFound();
}
