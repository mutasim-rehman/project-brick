import { policies } from './content.js';
const env = import.meta.env || globalThis.__SITE_BUILD_ENV__ || {};
export function siteOrigin(value = env.VITE_SITE_URL) {
  try { const url=new URL(value); return url.protocol === 'https:' && !['localhost','127.0.0.1'].includes(url.hostname) && !url.username && !url.password ? url.origin : ''; } catch { return ''; }
}
export const routeMetadata = {
  '/': ['A whole site. A lighter mind.', 'See how Site Killick connects crew attendance, safety records, tools and equipment, so every question does not have to reach the owner.'],
  '/platform': ['One app for the whole site', 'Explore Site Killick workflows for the office and field, including crew, projects, safety, payroll, invoicing and reports.'],
  '/hardware': ['Four pieces of hardware', 'Explore the NFC site badge, Guard Tag, Tool Tag and vehicle gateway through illustrated example records.'],
  '/how-it-works': ['Workflows for each role', 'Explore 15 construction roles, the records they work from and the decisions they own.'],
  '/killick-ai': ['Killick AI', 'Explore examples of Site Killick’s built-in assistant preparing answers, records and follow-ups for human review.'],
  '/pricing': ['Build your configuration', 'Configure your team, workflows, hardware and billing preferences. Save or download a local planning draft for a pricing conversation.'],
  '/contact': ['Plan a conversation', 'Prepare your operation brief, bring a configuration and choose a preferred meeting time. Live scheduling requires confirmation.'],
  '/book-a-demo': ['Book a demo', 'Tell Site Killick about your operation and request a walkthrough or quote for your sites.'],
  '/about': ['About and Trust', 'Learn about Site Killick, its Atlantic Canadian origin, operating principles and approach to human approval.'],
  '/legal': ['Trust and policy topics', 'Find Site Killick policy topics and their approval status. Final legal wording is pending review.'],
  '/sign-in': ['Workspace access', 'Continue to the separately hosted Site Killick workspace when access is configured.'],
};
export function metadata(path) {
  const policy=policies.find(p => `/legal/${p.slug}` === path);
  const known=Boolean(routeMetadata[path] || policy);
  const [title,description]=routeMetadata[path] || (policy ? [policy.title, `${policy.title} for Site Killick. Review the current publication and approval status.`] : ['Page not found','This Site Killick page could not be found. Explore the platform or return to the homepage.']);
  const origin=siteOrigin();
  return { title:`${title} — Site Killick`, description, canonical:origin && known ? `${origin}${path === '/' ? '/' : path}` : '', image:origin ? `${origin}/SiteKillick_Final_Master_NoBG.png` : '', noindex:!origin || !known || path.startsWith('/legal') || path === '/sign-in' };
}
export function applyMetadata(path) {
  const data=metadata(path); document.title=data.title;
  function meta(attribute,key,value) { let node=document.head.querySelector(`meta[${attribute}="${key}"]`); if(!node){node=document.createElement('meta');node.setAttribute(attribute,key);document.head.append(node);}node.content=value; }
  meta('name','description',data.description);meta('name','robots',data.noindex ? 'noindex, follow' : 'index, follow');
  for(const [key,value] of Object.entries({title:data.title,description:data.description,type:'website',url:data.canonical,image:data.image,'image:alt':'Site Killick — connected construction operations'}))meta('property',`og:${key}`,value);
  meta('name','twitter:card','summary_large_image');meta('name','twitter:title',data.title);meta('name','twitter:description',data.description);meta('name','twitter:image',data.image);
  let canonical=document.head.querySelector('link[rel=canonical]');if(data.canonical){if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical);}canonical.href=data.canonical;}else canonical?.remove();
}
