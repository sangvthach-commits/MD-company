// Đợi card đồ họa dịch xong chương trình vẽ mà không bắt trang đứng chờ.
const cho1 = () => new Promise((xong) => setTimeout(xong, 16));

export async function choBienDich(gl, p, cho = cho1) {
  const phan = gl.getExtension('KHR_parallel_shader_compile');
  // hỏi LINK_STATUS khi chưa xong sẽ làm trang khựng, nên hỏi "xong chưa" trước
  while (phan && !gl.isContextLost() && !gl.getProgramParameter(p, phan.COMPLETION_STATUS_KHR)) await cho();
  if (!gl.isContextLost() && !gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Không dựng được robot 3D: ' + gl.getProgramInfoLog(p));
}
