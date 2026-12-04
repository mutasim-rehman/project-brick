const prompts = ['How much for 25 employees?', 'What hardware do I need?', 'How does the free demo work?', 'What can Killick AI do?'];

export function renderSiteChat(demoUrl) {
  return `<aside class="site-chat" data-demo-url="${demoUrl}">
    <section class="site-chat-panel" id="site-chat-panel" role="dialog" aria-labelledby="site-chat-title" hidden>
      <header><span class="chat-orb" aria-hidden="true"></span><div><strong id="site-chat-title">Killick AI</strong><p>Answers about Site Killick, any time</p></div><button type="button" class="icon-button" data-chat-close aria-label="Close chat">×</button></header>
      <div class="site-chat-log" role="log" aria-label="Chat messages"><p>Hi, I’m Killick AI. Ask me about pricing, hardware, features, or how the free demo works.</p></div>
      <div class="site-chat-prompts" aria-label="Suggested questions">${prompts.map(prompt => `<button type="button">${prompt}</button>`).join('')}</div>
      <form class="site-chat-form"><label class="sr-only" for="site-chat-question">Ask Killick AI a question</label><input id="site-chat-question" required maxlength="500" placeholder="Ask about pricing, features, hardware…" autocomplete="off"><button type="submit" aria-label="Send">→</button></form>
    </section>
    <button type="button" class="site-chat-launcher" aria-controls="site-chat-panel" aria-expanded="false" aria-label="Ask Killick AI"><span class="chat-orb" aria-hidden="true"></span><span data-chat-label>Ask Killick AI</span></button>
  </aside>`;
}

function answerFor(question, demoUrl) {
  if (/\b(price|pricing|much|cost|quote|cad|employees|billing|plan)\b/i.test(question)) return ['Use the pricing planner to describe your crew, billing preferences and hardware. The team can confirm rates and prepare a quote for your configuration.', '/pricing', 'Open the pricing planner'];
  if (/\b(hardware|badge|tag|pass|tether|lookout|helm|tracker|nfc|gateway|equipment)\b/i.test(question)) return ['Killick Pass records attendance, Lookout is for protected assets, Tether links tools to their custody record, and Helm connects vehicles and equipment. The right mix depends on which events you need to capture.', '/hardware', 'Compare the four devices'];
  if (/\b(demo|trial|free|book|pilot)\b/i.test(question)) return ['You can request a guided walkthrough or start with a free 30-day demo. Tell us about your crew and what you want to solve so the walkthrough can focus on the right workflows.', demoUrl, 'Request a demo'];
  if (/\b(ai|voice|language|paperwork|drawing|report|source|approve)\b/i.test(question)) return ['Killick AI can help find answers in site records, read paperwork and prepare messages or reports. It shows the source and leaves approval with a person.', '/killick-ai', 'Explore Killick AI examples'];
  if (/\b(feature|platform|workflows?|crew|payroll|safety|tool|fleet|attendance)\b/i.test(question)) return ['Site Killick connects people, work, safety, tools and equipment in one record. The platform tour shows what each workflow captures and where it goes for review.', '/platform', 'Take the platform tour'];
  return ['I can answer common questions about Site Killick’s pricing, hardware, platform and demo. For a question about your own sites, contact the team.', '/contact', 'Contact Site Killick'];
}

export function bindSiteChat() {
  const widget = document.querySelector('.site-chat');
  const launcher = widget.querySelector('.site-chat-launcher');
  const panel = widget.querySelector('.site-chat-panel');
  const close = widget.querySelector('[data-chat-close]');
  const form = widget.querySelector('form');
  const input = form.querySelector('input');
  const log = widget.querySelector('.site-chat-log');
  let replying = false;

  function setOpen(open) {
    panel.hidden = !open;
    const label = open ? 'Close Killick AI' : 'Ask Killick AI';
    launcher.setAttribute('aria-expanded', String(open));
    launcher.setAttribute('aria-label', label);
    launcher.querySelector('[data-chat-label]').textContent = label;
    if (open) {
      log.scrollTop = log.scrollHeight;
      close.focus({ preventScroll: true });
    } else launcher.focus({ preventScroll: true });
  }

  function send(value) {
    const question = value.trim();
    if (!question || replying) return;
    replying = true;
    const message = document.createElement('p');
    message.className = 'site-chat-question';
    message.textContent = question;
    log.append(message);
    input.value = '';
    const typing = document.createElement('p');
    typing.className = 'site-chat-typing';
    typing.textContent = 'Killick AI is typing…';
    log.append(typing);
    log.scrollTop = log.scrollHeight;
    window.setTimeout(() => {
      const [copy, href, label] = answerFor(question, widget.dataset.demoUrl);
      const reply = document.createElement('p');
      const link = document.createElement('a');
      link.href = href;
      link.textContent = label + ' →';
      reply.append(copy, link);
      typing.replaceWith(reply);
      log.scrollTop = log.scrollHeight;
      replying = false;
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450);
  }

  launcher.addEventListener('click', () => setOpen(panel.hidden));
  close.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false);
  });
  form.addEventListener('submit', event => { event.preventDefault(); send(input.value); });
  widget.querySelectorAll('.site-chat-prompts button').forEach(button => button.addEventListener('click', () => send(button.textContent)));
}
