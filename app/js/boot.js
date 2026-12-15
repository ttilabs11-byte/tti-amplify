// Paint the splash first, then load the 218 KB Supabase bundle and the app. Compiling that bundle takes 1.5-2.7 s
// on a budget phone; as a `defer` script it ran before the first frame, so the screen stayed blank (2026-12-15).

// GitHub Pages cannot send X-Frame-Options or frame-ancestors, so refuse to run inside another site's frame.
const framed = window.top !== window.self;
if (framed) {
  document.getElementById('app').replaceChildren();
  window.top.location.replace(window.self.location.href);
}

// Hold one-time events that can fire before app.js has attached its own listeners; app.js picks them up.
window.ampBoot = { installPrompt: null, swMessages: [] };
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.ampBoot.installPrompt = e; });
const holdMessage = (e) => window.ampBoot.swMessages.push(e.data);
navigator.serviceWorker?.addEventListener('message', holdMessage);
window.ampBoot.release = () => navigator.serviceWorker?.removeEventListener('message', holdMessage);

const afterPaint = () => new Promise((resolve) => {
  requestAnimationFrame(() => setTimeout(resolve, 0));
  setTimeout(resolve, 500); // background tabs pause animation frames; don't wait on them
});

const loadScript = (src) => new Promise((resolve, reject) => {
  const script = document.createElement('script');
  script.src = src;
  script.onload = resolve;
  script.onerror = () => reject(new Error(`Could not load ${src}`));
  document.head.append(script);
});

function showLoadError() {
  const reload = document.createElement('button');
  reload.type = 'button';
  reload.className = 'btn btn-primary mt-16';
  reload.textContent = 'Reload';
  reload.addEventListener('click', () => location.reload());
  const title = document.createElement('h2');
  title.textContent = 'TTI Amplify could not load';
  const text = document.createElement('p');
  text.textContent = 'Check your connection, then reload.';
  const box = document.createElement('div');
  box.className = 'empty';
  box.setAttribute('role', 'alert');
  box.append(title, text, reload);
  const page = document.createElement('div');
  page.className = 'page';
  page.style.paddingTop = '80px';
  page.append(box);
  document.getElementById('app').replaceChildren(page);
}

if (!framed) {
  afterPaint()
    .then(() => loadScript('vendor/supabase.js'))
    .then(() => import('./app.js'))
    .catch((err) => {
      console.error('TTI Amplify failed to start', err);
      showLoadError();
    });
}
