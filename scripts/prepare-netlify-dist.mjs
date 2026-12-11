import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const indexHtml = path.join(dist, 'index.html');

if (!fs.existsSync(indexHtml)) {
  console.error('Chưa có dist/index.html. Hãy chạy npm run build trước.');
  process.exit(1);
}

fs.copyFileSync(indexHtml, path.join(dist, '404.html'));

const copyDir = (from, to) => {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dest);
    else fs.copyFileSync(src, dest);
  }
};

const nested = path.join(dist, 'kaizen', 'kaizen-vue');
fs.rmSync(nested, { recursive: true, force: true });
for (const name of ['assets', 'fonts', 'guide-media']) {
  const from = path.join(dist, name);
  if (fs.existsSync(from)) copyDir(from, path.join(nested, name));
}
for (const name of ['index.html', '404.html', 'vite.svg', 'env-config.js']) {
  const from = path.join(dist, name);
  if (fs.existsSync(from)) fs.copyFileSync(from, path.join(nested, name));
}

console.log('Đã chuẩn bị dist cho Netlify.');
