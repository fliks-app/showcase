// The policy's only source is PRIVACY.md in the fliks repo; GitHub renders it to HTML.
import { mkdirSync, writeFileSync } from 'node:fs';

const html = await fetch('https://api.github.com/repos/fliks-app/fliks/contents/PRIVACY.md', {
  headers: {
    accept: 'application/vnd.github.html+json',
    ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
  },
  signal: AbortSignal.timeout(10_000),
})
  .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
  .catch((err) => {
    // Never deploy an empty policy; a local build offline can live without it.
    if (process.env.CI) throw err;
    console.warn(`privacy-policy: unavailable (${err.message})`);
    return '';
  });

mkdirSync('src/generated', { recursive: true });
writeFileSync('src/generated/privacy.json', JSON.stringify({ html: toPage(html) }));

/** Plain anchors instead of GitHub's icons, and in-page links that survive `<base href="/">`. */
function toPage(source) {
  return source
    .replace(/<a id="user-content-([^"]+)" class="anchor"[^>]*>.*?<\/a>/gs, '<a id="$1"></a>')
    .replaceAll('href="#', 'href="/privacy/#');
}
