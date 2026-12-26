// Sends a phone alert (ntfy.sh) when someone opens the portfolio or downloads the CV.
// At most one alert of each kind per browser per day. No personal details are sent.
// Open the site once with ?me=1 to stop alerts for your own browser, ?me=0 to turn them back on.
{
  const TOPIC = 'elturky-portfolio-85115514514d';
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
  const send = (kind, title, tag) => {
    if (!live || bot || store.get('visit-me')) return;
    const d = new Date(), day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    if (store.get('visit-' + kind) === day) return;
    store.set('visit-' + kind, day);
    const via = from || store.get('visit-from');
    let ref = '';
    try { ref = new URL(document.referrer).hostname.replace(/^www\./, ''); } catch {}
    const info = [
      via && 'Link: ' + via,
      ref && ref !== location.hostname && 'Came from: ' + ref,
      document.documentElement.lang === 'ar' ? 'Arabic page' : 'English page',
      /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? 'Phone' : 'Computer'
    ].filter(Boolean).join('\n');
    fetch('https://ntfy.sh/', {
      method: 'POST', mode: 'no-cors', keepalive: true,
      body: JSON.stringify({ topic: TOPIC, title, message: info, tags: [tag] })
    }).catch(() => {});
  };

  // Wait a moment so pages opened by accident or preloaded are not counted.
  const visit = () => setTimeout(() => send('open', 'Someone opened your portfolio', 'eyes'), 3000);
  if (document.visibilityState === 'visible') visit();
  else document.addEventListener('visibilitychange', visit, { once: true });
  for (const a of document.querySelectorAll('a[download]')) {
    a.addEventListener('click', () => send('cv', 'Someone downloaded your CV', 'page_facing_up'));
  }
}
