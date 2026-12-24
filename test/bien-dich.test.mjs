import { test } from 'node:test';
import assert from 'node:assert/strict';
import { choBienDich } from '../src/robot/bien-dich.js';

const glGia = ({ sau = 0, dat = true, mat = false, coPhan = true }) => {
  const hoi = [];
  return { hoi, LINK_STATUS: 'LINK', isContextLost: () => mat, getProgramInfoLog: () => 'lỗi mẫu',
    getExtension: () => (coPhan ? { COMPLETION_STATUS_KHR: 'XONG' } : null),
    getProgramParameter: (p, c) => { hoi.push(c); return c === 'XONG' ? hoi.length > sau : dat; } };
};
const cho = async () => {};

test('chỉ hỏi kết quả khi card đồ họa đã dịch xong, nên trang không phải đứng chờ', async () => {
  const gl = glGia({ sau: 3 });
  await choBienDich(gl, {}, cho);
  assert.deepEqual(gl.hoi, ['XONG', 'XONG', 'XONG', 'XONG', 'LINK']);
});

test('trình duyệt không hỗ trợ dịch ngầm thì vẫn chạy', async () => {
  const gl = glGia({ coPhan: false });
  await choBienDich(gl, {}, cho);
  assert.deepEqual(gl.hoi, ['LINK']);
});

test('dịch hỏng thì báo lỗi; mất card đồ họa giữa chừng thì không báo sai và không chờ mãi', async () => {
  await assert.rejects(choBienDich(glGia({ dat: false }), {}, cho), /Không dựng được robot 3D/);
  await choBienDich(glGia({ sau: Infinity, dat: false, mat: true }), {}, cho);
});
