import { cp, mkdir, readFile, access } from 'node:fs/promises';
import { Script, createContext } from 'node:vm';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const dest = resolve(process.argv[2] || join(root, 'dist'));
if (dest === resolve(root)) throw new Error('Escolha uma pasta de destino diferente da origem.');
const data = await readFile(join(root, 'products.js'), 'utf8');
const products = new Script(data + '\nproducts').runInContext(createContext({}));
new Script(await readFile(join(root, 'shop.js'), 'utf8'));
new Script(await readFile(join(root, 'prehero.js'), 'utf8'));
await access(join(root, 'assets', 'tnf.png'));
const ids = new Set();
for (const p of products) {
  if (ids.has(p.id) || !p.sizeOptions.length || p.priceBRL <= 0) throw new Error('Produto inválido: ' + p.id);
  ids.add(p.id);
  if (new URL(p.productURL).hostname !== 'www.thenorthface.com.br') throw new Error('URL inválida');
  for (const image of [p.image, ...p.gallery.map(g => g.image)]) await access(join(root, image));
}
await mkdir(dest, { recursive: true });
for (const file of ['index.html', 'shop.js', 'style.css', 'products.js', 'prehero.js', 'prehero.css', 'assets']) {
  await cp(join(root, file), join(dest, file), { recursive: true });
}
console.log('Build estático verificado. ' + ids.size + ' produtos. Destino: ' + dest);
