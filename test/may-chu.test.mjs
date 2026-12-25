import { test } from 'node:test';
import assert from 'node:assert/strict';
import { get } from 'node:http';
import { mkdir, mkdtemp, rm, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';
import { chay } from '../cong-cu/may-chu.mjs';

const lay = (cong, path) => new Promise((ok, hong) => get({ port: cong, host: '127.0.0.1', path, headers: { 'accept-encoding': 'br' } }, (r) => {
  const c = []; r.on('data', (x) => c.push(x)); r.on('end', () => { const b = Buffer.concat(c); ok({ ma: r.statusCode, dau: r.headers, chu: String(r.headers['content-encoding'] === 'br' ? brotliDecompressSync(b) : b) }); });
}).on('error', hong));
const goc = (await readFile(new URL('../noi-dung.json', import.meta.url), 'utf8')).replace(/"anh": "[^"]*"/g, '"anh": ""');
const doi = async (dk) => { for (let i = 0; i < 100; i++) { if (await dk()) return; await new Promise((r) => setTimeout(r, 100)); } assert.fail('chờ quá lâu'); };

test('xem thử: có nén, tự dựng lại, báo lỗi tiếng Việt, không lộ file ngoài, tránh cổng bận', async () => {
  const d = await mkdtemp(join(tmpdir(), 'mdab-'));
  await writeFile(join(d, 'noi-dung.json'), goc.replace('"muc": []', '"muc": [{ "ten": "A", "tep": "a.pdf" }]'));
  await mkdir(join(d, 'xem-them')); await writeFile(join(d, 'xem-them', 'a.pdf'), 'pdf');
  const m = await chay({ duAn: d, cong: 0, im: true }), m2 = await chay({ duAn: d, cong: m.cong, im: true });
  try {
    assert.notEqual(m.cong, m2.cong);
    await m2.dong();
    const a = await lay(m.cong, '/');
    assert.equal(a.ma, 200); assert.equal(a.dau['content-encoding'], 'br'); assert.match(a.chu, /<h1[ >]/);
    const js = /src="(tai\/chinh[^"]+)"/.exec(a.chu)[1];
    assert.match((await lay(m.cong, '/' + js)).dau['content-type'], /javascript/);
    assert.equal((await lay(m.cong, '/tep/a.pdf')).dau['content-type'], 'application/pdf');
    assert.equal((await lay(m.cong, '/khong-co')).ma, 404);
    for (const x of ['/..%2fnoi-dung.json', '/%2e%2e/noi-dung.json', '/%zz']) assert.equal((await lay(m.cong, x)).ma, 404, x);

    await writeFile(join(d, 'noi-dung.json'), goc.replace('"tieuDe"', '"tieuDe'));
    await doi(async () => (await lay(m.cong, '/')).ma === 500);
    for (const x of ['/', '/xem-them.html']) assert.match((await lay(m.cong, x)).chu, /dòng \d+/i);
    await writeFile(join(d, 'noi-dung.json'), goc.replace('"moTa": "', '"moTa": "Chữ mới. '));
    await doi(async () => (await lay(m.cong, '/')).chu.includes('Chữ mới.'));
  } finally { await m.dong(); await rm(d, { recursive: true, force: true, maxRetries: 5 }); }
});
