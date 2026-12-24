// The only code added on top of the client's design: screenshot lookup and real form delivery.
(() => {
  const config = window.SK_CONFIG;

  window.skShot = id => config.shots[id] || '/assets/screen-pending.svg';

  const randomKey = () => crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8, '0')).join('');
  let lastBody = '', key = '', timestampUTC = '', busy = false;

  function notice(form, text) {
    let node = form.querySelector('[data-sk-status]');
    if (!node) {
      node = document.createElement('p');
      node.dataset.skStatus = '';
      node.setAttribute('role', 'status');
      node.style.cssText = 'grid-column:1 / -1;margin:0;font-size:14px;color:var(--amb)';
      form.appendChild(node);
    }
    node.textContent = text;
  }

  // Resolves true only when the server has confirmed receipt, so the design's
  // "we'll be in touch" message is never shown for an unsent request.
  window.skSubmit = async form => {
    if (busy) return false;
    const values = Object.fromEntries(new FormData(form));
    const value = name => String(values[name] || '').trim();
    let quote = null;
    try { quote = values.quote ? JSON.parse(values.quote) : null; } catch { quote = null; }
    const payload = {
      schemaVersion: 1,
      status: 'draft-not-submitted',
      qualification: { name: value('name'), email: value('email'), company: value('company'), phone: value('phone'), employees: value('workers').match(/\d+/)?.[0] || '', workerRange: value('workers'), interest: value('goal'), topic: value('topic'), message: value('pain') },
      configuration: quote,
      meetingPreference: null,
      consent: true,
    };
    const body = JSON.stringify(payload);
    if (body !== lastBody) { lastBody = body; key = randomKey(); timestampUTC = new Date().toISOString(); }
    payload.timestampUTC = timestampUTC;

    if (!config.apiBase) {
      location.href = `mailto:${config.contactEmail}?subject=${encodeURIComponent(`Site Killick: ${payload.qualification.interest}`)}&body=${encodeURIComponent(JSON.stringify(payload, null, 2))}`;
      notice(form, `Your request is not sent yet. Press send in the email that opens, or write to ${config.contactEmail}.`);
      return false;
    }
    busy = true;
    notice(form, 'Sending your request…');
    try {
      const response = await fetch(`${config.apiBase}/api/v1/inquiries/submit`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key }, body: JSON.stringify(payload), signal: AbortSignal.timeout(15000) });
      if (!response.ok || !(await response.json()).inquiryRef) throw new Error('unconfirmed');
      return true;
    } catch {
      notice(form, `Your request could not be sent. Try again, or write to ${config.contactEmail}.`);
      return false;
    } finally {
      busy = false;
    }
  };
})();
