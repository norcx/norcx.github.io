// Public verifier only. No management URLs, private keys or browser list.
(() => {
  const tag = document.currentScript;
  const storageKey = 'norcx.stats.v1';
  const decode = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  let publicKey;
  async function verified(text, signature) {
    try {
      if (!publicKey) {
        publicKey = await crypto.subtle.importKey('spki', decode(tag.dataset.key),
          { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      }
      const message = new TextEncoder().encode('norcx.stats.v1/' + text);
      return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' },
        publicKey, decode(signature), message);
    } catch {
      return false;
    }
  }

  async function preference() {
    const stored = localStorage.getItem(storageKey);
    if (!stored || !/^[a-f0-9]{32}\.[\w-]{86}$/.test(stored)) return null;
    const [id, proof] = stored.split('.');
    return await verified('0/' + id, proof) ? id.slice(0, 12) : null;
  }

  function count() {
    const tracker = document.createElement('script');
    tracker.src = 'https://www.stats4u.net/s4u.js';
    tracker.dataset.id = tag.dataset.counter;
    tracker.dataset.style = '980';
    tracker.dataset.private = 'true';
    tracker.async = true;
    tag.after(tracker);
  }

  async function check() {
    const target = window.opener;
    const ticket = target && location.pathname === '/' &&
      /^#(([1-9]\d{0,4})\.(\d{13})\.[a-f0-9]{24})\.([\w-]{86})$/.exec(location.hash);
    // A URL alone cannot change the preference, even if the URL is copied.
    if (ticket && Number(ticket[2]) <= 65535 && Number(ticket[3]) > Date.now() &&
        await verified('window/' + ticket[1], ticket[4])) {
      history.replaceState(null, '', location.pathname + location.search);
      const origin = 'http://127.0.0.1:' + ticket[2];
      const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)),
        b => b.toString(16).padStart(2, '0')).join('');
      const receive = async event => {
        if (event.source !== target || event.origin !== origin || event.data?.nonce !== nonce) return;
        window.removeEventListener('message', receive);
        const { value, proof } = event.data;
        if (!['0', '1', '?'].includes(value) || !await verified(value + '/' + nonce, proof)) return;
        try {
          const before = await preference();
          if (value === '0' && !before) localStorage.setItem(storageKey, nonce + '.' + proof);
          if (value === '1' && before) localStorage.removeItem(storageKey);
          const after = await preference();
          if ((value === '0' && !after) || (value === '1' && after)) throw Error();
          target.postMessage({ type: 'confirmed', nonce, changed: before !== after,
            excluded: !!after, id: after || before }, origin);
        } catch {
          target.postMessage({ type: 'failed', nonce }, origin);
        }
      };
      window.addEventListener('message', receive);
      setTimeout(() => window.removeEventListener('message', receive), 30000);
      target.postMessage({ type: 'challenge', nonce }, origin);
      return;
    }
    if (!await preference()) count();
  }

  // Ordinary visits still work with storage disabled, and create no new identifier.
  check().catch(count);
})();
