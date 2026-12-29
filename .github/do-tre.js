/* đo độ trễ thật của hai máy chủ MQTT mà web dùng (broker.emqx.io, broker.hivemq.com): máy A gửi, máy B nhận */
const mqtt = require('mqtt');
const ds = [['emqx', 'wss://broker.emqx.io:8084/mqtt'], ['hivemq', 'wss://broker.hivemq.com:8884/mqtt']];
const ngu = ms => new Promise(r => setTimeout(r, ms));
async function do1(ten, url, co) {
  const t0 = Date.now(); const id = Math.random().toString(36).slice(2, 8), tp = 'phibg/v1/thu-tre/' + id;
  const a = mqtt.connect(url, { clientId: 'a' + id, connectTimeout: 10000 }), b = mqtt.connect(url, { clientId: 'b' + id, connectTimeout: 10000 });
  await Promise.all([a, b].map(c => new Promise((ok, no) => { c.once('connect', ok); setTimeout(() => no(new Error('het gio ket noi')), 12000); })));
  const noi = Date.now() - t0; const L = []; const cho = {};
  b.on('message', (t, buf) => { const m = JSON.parse(buf.toString()); if (cho[m.i]) { L.push(Date.now() - cho[m.i]); delete cho[m.i]; } });
  await new Promise(ok => b.subscribe(tp, ok));
  const dem = 'x'.repeat(co);
  for (let i = 0; i < 40; i++) { cho[i] = Date.now(); a.publish(tp, JSON.stringify({ i, d: dem })); await ngu(250); }
  await ngu(3000); a.end(true); b.end(true);
  L.sort((x, y) => x - y); const mat = 40 - L.length, q = p => L[Math.min(L.length - 1, Math.floor(p * L.length))];
  console.log(`${ten} gói ${co} ký tự: nối ${noi} ms, trễ giữa ${q(.5)} ms, 90% dưới ${q(.9)} ms, chậm nhất ${L[L.length - 1]} ms, mất ${mat}/40`);
}
(async () => { for (const [t, u] of ds) for (const co of [1000, 8000, 20000]) { try { await do1(t, u, co); } catch (e) { console.log(t, co, 'lỗi', e.message); } } process.exit(0); })();
