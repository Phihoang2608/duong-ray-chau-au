/* Chuẩn bị thư mục tạm: luật Firestore (chép từ firebase/firestore.rules) và cấu hình emulator. */
const fs = require('fs'), path = require('path');
const T = path.join(__dirname, '..', '.tam'); fs.mkdirSync(T, { recursive: true });
fs.copyFileSync(path.join(__dirname, '..', '..', 'firebase', 'firestore.rules'), path.join(T, 'firestore.rules'));
fs.writeFileSync(path.join(T, 'firebase.json'), JSON.stringify({ firestore: { rules: 'firestore.rules' }, emulators: { auth: { port: 9099, host: '127.0.0.1' }, firestore: { port: 8080, host: '127.0.0.1' }, ui: { enabled: false }, singleProjectMode: true } }, null, 1));
