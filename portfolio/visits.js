// Emails the owner (through web3forms.com) when someone opens the portfolio or downloads the CV.
// At most one alert of each kind per browser per day. No personal details are sent.
// Open the site once with ?me=1 to stop alerts for your own browser, ?me=0 to turn them back on.
{
  // Web3Forms access key. It is meant to be public. While it is empty, nothing is sent.
  const KEY = '6f55a136-c82e-4d58-bb0e-2d6bf467a2fc';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} }
  };
  const q = new URLSearchParams(location.search);
  if (q.has('me')) store.set('visit-me', q.get('me') === '0' ? '' : '1');
  const from = (q.get('from') || '').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 40);
  if (from) store.set('visit-from', from);
  if (q.has('from') || q.has('me')) history.replaceState(null, '', location.pathname + location.hash);

  const live = location.hostname === 'el-turky.github.io';
  const bot = navigator.webdriver || /bot|crawl|spider|preview|headless|lighthouse/i.test(navigator.userAgent);
  const send = (kind, title) => {
    if (!KEY || !live || bot || store.get('visit-me')) return;
    const d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    const key = 'alert-' + kind;
    if (store.get(key) === day) return;
    store.set(key, day);
    const via = from || store.get('visit-from');
    let ref = '';
    try { ref = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch {}
    const info = [
      via && 'Link: ' + via,
      ref && ref !== location.hostname && 'Came from: ' + ref,
      document.documentElement.lang === 'ar' ? 'Arabic page' : 'English page',
      /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Phone' : 'Computer'
    ].filter(Boolean).join('\n');
    fetch('https://api.web3forms.com/submit', {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: KEY, subject: title, from_name: 'Portfolio alerts', message: info })
    }).then(r => { if (!r.ok) throw r.status; }).catch(() => store.set(key, ''));
  };

  // Wait a moment so pages opened by accident or preloaded are not counted.
  const visit = () => setTimeout(() => send('open', 'Someone opened your portfolio'), 3000);
  if (document.visibilityState === 'visible') visit();
  else document.addEventListener('visibilitychange', visit, { once: true });
  for (const a of document.querySelectorAll('a[download]')) {
    a.addEventListener('click', () => send('cv', 'Someone downloaded your CV'));
  }
}
