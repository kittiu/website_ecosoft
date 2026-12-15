import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
function htmlFiles(directory, prefix = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = `${prefix}${entry.name}`;
    if (entry.isDirectory()) return htmlFiles(new URL(`${path}/`, dist), `${path}/`);
    return entry.isFile() && path.endsWith('.html') ? [path] : [];
  });
}

const pages = htmlFiles(dist);
assert.ok(pages.includes('index.html'), 'Expected a built homepage');

const staleLinks = pages.filter((path) => {
  const html = readFileSync(new URL(path, dist), 'utf8');
  return /\bhref\s*=\s*["']?[^\s"'<>]*\/floworks-ai-erp(?=[/?#\s"'>]|$)/i.test(html);
});
const retiredPages = ['floworks-ai-erp/index.html', 'floworks-ai-erp.html'].filter((path) =>
  existsSync(new URL(path, dist)),
);
assert.deepEqual(
  { linkedFrom: staleLinks.slice(0, 5), publishedAs: retiredPages },
  { linkedFrom: [], publishedAs: [] },
  'The retired Floworks AI ERP page must not be linked or published',
);
console.log(`Verified ${pages.length} built HTML files: no Floworks AI ERP route or links.`);
