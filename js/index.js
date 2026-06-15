  const pp = v => JSON.stringify(v, null, 2);

    const methodEl   = document.getElementById('method');
    const bodyWrap   = document.getElementById('body-wrap');
    const form       = document.getElementById('rr-form');
    const endpointEl = document.getElementById('endpoint');
    const delayEl    = document.getElementById('delay');
    const bodyEl     = document.getElementById('req-body');
    const statusEl   = document.getElementById('status');
    const reqCode    = document.getElementById('req-code');
    const resCode    = document.getElementById('res-code');
    const resHeading = document.getElementById('res-heading');
    const copyRes    = document.getElementById('copy-res');

    methodEl.addEventListener('change', () => {
      bodyWrap.style.display = methodEl.value === 'POST' ? 'block' : 'none';
    });

    form.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); form.requestSubmit(); }
    });

    function mockServer(method, path, body, latency) {
      const p = path.trim().toLowerCase();
      return new Promise(resolve => setTimeout(() => {
        let r = { status: 200, headers: { 'content-type': 'application/json' }, body: {} };
        if      (method === 'GET'  && p === '/api/hello') r.body = { message: 'Hello from the mock server 👋' };
        else if (method === 'GET'  && p === '/api/time')  r.body = { now: new Date().toISOString() };
        else if (method === 'GET'  && p === '/api/users') r.body = [
          { id: 1, name: 'Manshi', role: 'admin' },
          { id: 2, name: 'Malati', role: 'editor' },
          { id: 3, name: 'Gopal', role: 'viewer' }
        ];
        else if (method === 'POST' && p === '/api/echo') r.body = { received: body, receivedAt: new Date().toISOString() };
        else { r.status = 404; r.body = { error: 'Not Found', path }; }
        resolve(r);
      }, Math.max(0, Number(latency) || 0)));
    }

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const method  = methodEl.value;
      const path    = endpointEl.value.trim() || '/api/hello';
      const latency = delayEl.value;
      let parsedBody = null;

      if (method === 'POST' && bodyEl.value.trim()) {
        try { parsedBody = JSON.parse(bodyEl.value); }
        catch { statusEl.textContent = 'Body is not valid JSON'; resCode.textContent = pp({ error: 'Invalid JSON in request body' }); return; }
      }

      reqCode.textContent = pp({ method, url: path, headers: { 'content-type': method === 'POST' ? 'application/json' : 'none' }, body: parsedBody });
      statusEl.textContent = 'Sending…';

      const res = await mockServer(method, path, parsedBody, latency);
      resCode.textContent = pp(res);
      statusEl.textContent = `Done — HTTP ${res.status}`;
      resHeading.setAttribute('tabindex', '-1');
      resHeading.focus({ preventScroll: false });
      setTimeout(() => resHeading.removeAttribute('tabindex'), 200);
    });

    copyRes.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(resCode.textContent || ''); statusEl.textContent = 'Copied!'; }
      catch { statusEl.textContent = 'Select and copy manually.'; }
    });

    function copySnippet(btn) {
      const code = btn.closest('.snippet-wrap').querySelector('code').innerText;
      navigator.clipboard.writeText(code).then(() => { btn.textContent = 'Copied!'; setTimeout(() => btn.textContent = 'Copy', 2000); });
    }

    document.getElementById('year').textContent = new Date().getFullYear();