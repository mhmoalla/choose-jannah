// Packs the web export in dist/ into one HTML file, dist/preview.html, that works at any address.
// Run it with: npm run preview-page
import { readFileSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';

const dist = join(import.meta.dirname, '..', 'dist');
const types = { '.gif': 'image/gif', '.png': 'image/png', '.ttf': 'font/ttf' };
const read = (path) => readFileSync(join(dist, decodeURI(path)));

const inlineAssets = (js) =>
  js.replace(/"(\/assets\/[^"]+\.(?:gif|png|ttf))"/g, (_, path) => {
    return `"data:${types[extname(path)]};base64,${read(path).toString('base64')}"`;
  });

const page = readFileSync(join(dist, 'index.html'), 'utf8');
const scripts = [...page.matchAll(/<script src="([^"]+)"[^>]*><\/script>/g)].map(([, src]) =>
  inlineAssets(read(src).toString('utf8')).replaceAll('</script', '<\\/script'),
);

const description =
  'Layout preview of the Choose Jannah phone app. Three tabs, Jannah, Health and Soul, each with an animated hoopoe, sample progress and one large button. White background with teal, orange and green accents.';

const html = page
  .replace(/<script src=[^>]*><\/script>/g, '')
  .replace(/<link rel="icon"[^>]*>/, '')
  .replace('</title>', `</title>\n    <meta name="claude:search" content="${description}">`)
  .replace('</body>', () =>
    // The router reads the address, so start it at "/" wherever the file is hosted.
    ["try { history.replaceState(null, '', '/') } catch (e) { console.error(e) }", ...scripts]
      .map((code) => `<script>${code}</script>`)
      .join('\n') + '\n</body>',
  );

writeFileSync(join(dist, 'preview.html'), html);
console.log(`dist/preview.html ${(html.length / 1e6).toFixed(1)} MB`);
