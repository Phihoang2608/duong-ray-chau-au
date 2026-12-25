/* Linh vật 3D của 1 Ván Board Game — chú meeple "Mộc"
   Mô hình 3D thật dựng bằng Three.js (không dùng emoji, không dùng ảnh dán).
   Hình khối lấy từ logo web: quân cờ meeple tròn trịa, xanh dương bóng, mặt cười hiền.
   Hoạt ảnh: thở, chớp mắt, vẫy tay, vui mừng, ngủ, nói chuyện.
   Tiết kiệm máy: tạm dừng vẽ khi Pet không hiển thị hoặc người chơi rời tab.
   Dùng: window.PET3D.mount(khungChua, {...}) -> trả về đối tượng điều khiển.
*/
(function () {
  if (window.PET3D) return;
  const BASE = (function () {
    const s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/[^/]*$/, '') : 'core/';
  })();

  let THREE = null, loading = null;
  function three() {
    if (THREE) return Promise.resolve(THREE);
    if (!loading) loading = import(BASE + 'vendor/three.module.min.js').then(m => (THREE = m));
    return loading;
  }

  /* ---------- màu sắc: hợp bộ nhận diện (meeple xanh, viền nâu ấm, vàng đồng) ---------- */
  const SKIN = {
    classic: { body: 0x4FA8E8, dark: 0x2E7FBE, name: 'Xanh cổ điển' },
    mint:    { body: 0x45C9A5, dark: 0x2A9C7E, name: 'Xanh bạc hà' },
    sun:     { body: 0xFFB13D, dark: 0xDE8A12, name: 'Vàng nắng' },
    rose:    { body: 0xF08AA8, dark: 0xCB6285, name: 'Hồng đào' },
    wood:    { body: 0xC08A52, dark: 0x90603A, name: 'Gỗ mộc' },
    violet:  { body: 0x9B8AE6, dark: 0x6F5FC0, name: 'Tím khói' },
    night:   { body: 0x3C4C72, dark: 0x27334F, name: 'Xanh đêm' }
  };
  const INK = 0x1B2742, BLUSH = 0xFF9DB0;

  /* ---------- vài hàm tiện ---------- */
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

  /* bóng đổ mềm vẽ bằng canvas, rẻ hơn shadow map nhiều */
  function shadowTex(T) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, 'rgba(32,46,80,.46)'); g.addColorStop(.45, 'rgba(32,46,80,.22)'); g.addColorStop(1, 'rgba(32,46,80,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }

  /* ---------- dựng thân meeple ----------
     Dáng quân cờ meeple trong logo: chân đế xòe rộng, eo thon dần, cổ nhỏ đỡ cái đầu tròn. */
  function buildBody(T, mat) {
    const key = [[0, 0], [.34, 0], [.52, .03], [.615, .10], [.655, .24], [.645, .42],
                 [.585, .60], [.485, .76], [.385, .90], [.315, 1.02], [.285, 1.09], [.24, 1.13]];
    // làm mượt đường viền để thân không bị gãy cạnh
    const curve = new T.CatmullRomCurve3(key.map(p => new T.Vector3(p[0], p[1], 0)), false, 'catmullrom', .4);
    const pts = curve.getPoints(42).map(p => new T.Vector2(Math.max(0, p.x), p.y));
    const g = new T.LatheGeometry(pts, 48);   // LatheGeometry tự tính pháp tuyến đúng, không gọi computeVertexNormals
    const m = new T.Mesh(g, mat); m.castShadow = true; return m;
  }

  function mount(host, opt) {
    opt = opt || {};
    const api = {
      ready: false, el: null, mood: 'idle', _destroyed: false,
      skin: opt.skin || 'classic', acc: opt.acc || {}, lite: !!opt.lite
    };
    const box = document.createElement('div');
    box.className = 'pet3d-box';
    box.style.cssText = 'position:absolute;inset:0;cursor:pointer';
    host.appendChild(box);
    api.el = box;

    three().then(T => {
      if (api._destroyed) return;
      const lite = api.lite;
      const W = () => Math.max(60, host.clientWidth || 180), H = () => Math.max(60, host.clientHeight || 200);

      const ren = new T.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: 'low-power' });
      ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2));
      ren.setSize(W(), H());
      ren.outputColorSpace = T.SRGBColorSpace;
      ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.06;
      if (!lite) { ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; }
      ren.domElement.style.cssText = 'width:100%;height:100%;display:block';
      box.appendChild(ren.domElement);

      const scene = new T.Scene();
      const cam = new T.PerspectiveCamera(30, W() / H(), .1, 50);
      cam.position.set(0, 1.36, 5.55); cam.lookAt(0, 1.06, 0);

      /* ánh sáng mềm, ấm */
      scene.add(new T.HemisphereLight(0xFFF4E0, 0x5E7CA8, .95));
      const key = new T.DirectionalLight(0xFFEFD2, 1.15); key.position.set(2.3, 3.4, 2.6);
      if (!lite) { key.castShadow = true; key.shadow.mapSize.set(512, 512); key.shadow.camera.near = .5; key.shadow.camera.far = 12; key.shadow.radius = 3; key.shadow.bias = -.002;
        const c = key.shadow.camera; c.left = -2.2; c.right = 2.2; c.top = 2.4; c.bottom = -1.2; c.updateProjectionMatrix(); }
      scene.add(key);
      const rim = new T.DirectionalLight(0xA8DAFF, .55); rim.position.set(-2.4, 1.5, -2); scene.add(rim);
      const fill = new T.DirectionalLight(0xFFFFFF, .25); fill.position.set(0, 1, 4); scene.add(fill);

      /* vật liệu */
      const C = SKIN[api.skin] || SKIN.classic;
      const mBody = new T.MeshStandardMaterial({ color: C.body, roughness: .34, metalness: .02 });
      const mDark = new T.MeshStandardMaterial({ color: C.dark, roughness: .42, metalness: .02 });
      const mInk = new T.MeshStandardMaterial({ color: INK, roughness: .28 });
      const mWhite = new T.MeshStandardMaterial({ color: 0xFFFFFF, roughness: .2 });
      const mBlush = new T.MeshStandardMaterial({ color: BLUSH, roughness: .7, transparent: true, opacity: .62 });

      /* gốc: cả chú Pet */
      const pet = new T.Group(); scene.add(pet);

      const body = buildBody(T, mBody); pet.add(body);

      /* hai bàn chân nhỏ ló ra trước chân đế */
      [-.26, .26].forEach(x => {
        const f = new T.Mesh(new T.SphereGeometry(.19, 18, 14), mDark);
        f.scale.set(1, .46, 1.2); f.position.set(x, .07, .40); f.castShadow = true; pet.add(f);
      });

      /* hai tay: cục tròn chìa ngang như meeple trong logo */
      function arm(side) {
        const g = new T.Group();
        const a = new T.Mesh(new T.CapsuleGeometry(.145, .20, 6, 14), mBody);
        a.position.set(0, -.19, 0); a.castShadow = true; g.add(a);
        const h = new T.Mesh(new T.SphereGeometry(.175, 18, 14), mBody);
        h.position.set(0, -.36, 0); h.castShadow = true; g.add(h);
        g.position.set(side * .40, .96, 0);
        g.rotation.z = side * 1.02;      // gần như nằm ngang
        return g;
      }
      const armL = arm(-1), armR = arm(1); pet.add(armL); pet.add(armR);

      /* đầu: quả cầu tròn đặt trên cổ */
      const head = new T.Group(); head.position.set(0, 1.12, 0); pet.add(head);
      const skull = new T.Mesh(new T.SphereGeometry(.60, 36, 28), mBody);
      skull.scale.set(1, .97, .97); skull.position.y = .52; skull.castShadow = true; head.add(skull);

      const face = new T.Group(); face.position.y = .52; head.add(face);
      /* mắt: cầu đen + chấm sáng; chớp mắt bằng cách bóp trục Y */
      const eyes = [];
      [-1, 1].forEach(s => {
        const e = new T.Group(); e.position.set(s * .205, .06, .485);
        const b = new T.Mesh(new T.SphereGeometry(.105, 20, 16), mInk); b.scale.z = .66; e.add(b);
        const g1 = new T.Mesh(new T.SphereGeometry(.035, 10, 8), mWhite); g1.position.set(s * -.03, .04, .068); e.add(g1);
        const g2 = new T.Mesh(new T.SphereGeometry(.017, 8, 6), mWhite); g2.position.set(s * .038, -.03, .068); e.add(g2);
        face.add(e); eyes.push(e);
      });
      /* miệng cười */
      const mouth = new T.Mesh(new T.TorusGeometry(.135, .028, 8, 22, Math.PI), mInk);
      mouth.position.set(0, -.155, .50); mouth.rotation.set(0, 0, Math.PI);
      face.add(mouth);
      /* má hồng */
      [-1, 1].forEach(s => {
        const b = new T.Mesh(new T.SphereGeometry(.1, 14, 10), mBlush);
        b.scale.set(1.1, .68, .2); b.position.set(s * .375, -.085, .40); face.add(b);
      });

      /* chỗ gắn phụ kiện */
      const slotHat = new T.Group(); slotHat.position.set(0, .93, 0); head.add(slotHat);
      const slotGlass = new T.Group(); slotGlass.position.set(0, .575, .50); head.add(slotGlass);
      const slotScarf = new T.Group(); slotScarf.position.set(0, 1.02, 0); pet.add(slotScarf);

      /* bóng dưới chân */
      const sh = new T.Mesh(new T.CircleGeometry(1.05, 28), new T.MeshBasicMaterial({ map: shadowTex(T), transparent: true, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.position.y = .004; scene.add(sh);

      /* ---------- phụ kiện dựng bằng khối 3D ---------- */
      const ACC = {
        hat: {
          'mu-chop': (m1, m2) => { // mũ chóp phù thủy
            const g = new T.Group();
            const c = new T.Mesh(new T.ConeGeometry(.42, .78, 24), m1); c.position.y = .40; c.castShadow = true; g.add(c);
            const b = new T.Mesh(new T.TorusGeometry(.44, .07, 8, 28), m2); b.rotation.x = Math.PI / 2; b.position.y = .03; g.add(b);
            g.rotation.z = -.14; return g;
          },
          'mu-luoi-trai': (m1, m2) => { // mũ lưỡi trai
            const g = new T.Group();
            const c = new T.Mesh(new T.SphereGeometry(.47, 22, 16, 0, Math.PI * 2, 0, Math.PI / 2), m1); c.position.y = -.02; c.castShadow = true; g.add(c);
            const v = new T.Mesh(new T.CylinderGeometry(.44, .44, .05, 22, 1, false, 0, Math.PI), m2);
            v.position.set(0, -.02, .22); v.rotation.set(0, Math.PI, 0); v.scale.z = 1.25; g.add(v);
            return g;
          },
          'vuong-mien': (m1, m2) => { // vương miện vàng đồng
            const g = new T.Group();
            const r = new T.Mesh(new T.CylinderGeometry(.40, .42, .16, 24, 1, true), m1); r.position.y = .02; g.add(r);
            for (let i = 0; i < 5; i++) {
              const a = i / 5 * Math.PI * 2;
              const s = new T.Mesh(new T.ConeGeometry(.09, .22, 10), m1);
              s.position.set(Math.cos(a) * .40, .20, Math.sin(a) * .40); g.add(s);
              const j = new T.Mesh(new T.SphereGeometry(.045, 10, 8), m2);
              j.position.set(Math.cos(a) * .40, .33, Math.sin(a) * .40); g.add(j);
            }
            return g;
          },
          'no-hoa': (m1, m2) => { // nơ cài đầu
            const g = new T.Group();
            [-1, 1].forEach(s => {
              const l = new T.Mesh(new T.SphereGeometry(.2, 16, 12), m1);
              l.scale.set(1.25, .8, .45); l.position.set(s * .23, .02, 0); l.rotation.z = s * .4; g.add(l);
            });
            const k = new T.Mesh(new T.SphereGeometry(.09, 12, 10), m2); g.add(k);
            g.position.set(.3, -.08, 0); g.rotation.x = -.3; return g;
          }
        },
        glass: {
          'kinh-tron': (m1) => {
            const g = new T.Group();
            [-1, 1].forEach(s => {
              const r = new T.Mesh(new T.TorusGeometry(.135, .021, 8, 22), m1); r.position.set(s * .205, 0, 0); g.add(r);
              const l = new T.Mesh(new T.CircleGeometry(.13, 18), new T.MeshStandardMaterial({ color: 0xBFE6FF, transparent: true, opacity: .4, roughness: .1 }));
              l.position.set(s * .205, 0, .004); g.add(l);
            });
            const br = new T.Mesh(new T.BoxGeometry(.1, .02, .02), m1); g.add(br);
            g.position.z = .035; return g;
          },
          'kinh-ram': (m1) => {
            const g = new T.Group();
            [-1, 1].forEach(s => {
              const l = new T.Mesh(new T.SphereGeometry(.15, 16, 12), new T.MeshStandardMaterial({ color: 0x22304E, roughness: .12, metalness: .3 }));
              l.scale.set(1.0, .76, .2); l.position.set(s * .21, 0, 0); g.add(l);
            });
            const br = new T.Mesh(new T.BoxGeometry(.12, .035, .03), m1); g.add(br);
            g.position.z = .035; return g;
          }
        },
        scarf: {
          'khan-quang': (m1, m2) => {
            const g = new T.Group();
            const r = new T.Mesh(new T.TorusGeometry(.33, .095, 10, 28), m1); r.rotation.x = Math.PI / 2; r.scale.z = .8; r.castShadow = true; g.add(r);
            const t = new T.Mesh(new T.BoxGeometry(.17, .42, .09), m2);
            t.position.set(.16, -.26, .26); t.rotation.z = .22; t.castShadow = true; g.add(t);
            return g;
          },
          'ao-choang': (m1, m2) => {
            const g = new T.Group();
            const c = new T.Mesh(new T.SphereGeometry(.66, 24, 18, 0, Math.PI * 2, 0, Math.PI / 1.7), m1);
            c.scale.set(1.02, .95, .9); c.position.y = -.06; c.rotation.x = .1; c.castShadow = true;
            c.material = m1.clone(); c.material.side = T.DoubleSide; g.add(c);
            const col = new T.Mesh(new T.TorusGeometry(.30, .07, 8, 24), m2); col.rotation.x = Math.PI / 2; col.position.y = .04; g.add(col);
            return g;
          }
        }
      };
      const accMats = {}; // màu phụ kiện theo id
      function accMat(hex) { if (!accMats[hex]) accMats[hex] = new T.MeshStandardMaterial({ color: hex, roughness: .4, metalness: hex === 0xE8B64C ? .55 : .03 }); return accMats[hex]; }

      function setAcc(kind, def) {
        const slot = kind === 'hat' ? slotHat : kind === 'glass' ? slotGlass : slotScarf;
        while (slot.children.length) { const c = slot.children.pop(); c.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
        if (!def) return;
        const mk = ACC[kind] && ACC[kind][def.shape]; if (!mk) return;
        slot.add(mk(accMat(def.c1 != null ? def.c1 : 0xB63A3A), accMat(def.c2 != null ? def.c2 : 0xE8B64C)));
      }
      api.setAcc = setAcc;
      api.setSkin = function (k) {
        const c = SKIN[k] || SKIN.classic; api.skin = k;
        mBody.color.setHex(c.body); mDark.color.setHex(c.dark);
      };

      /* ---------- hiệu ứng lấp lánh khi vui ---------- */
      const sparks = new T.Group(); sparks.visible = false; pet.add(sparks);
      const sparkMat = new T.MeshBasicMaterial({ color: 0xFFD66B, transparent: true });
      for (let i = 0; i < (lite ? 5 : 9); i++) {
        const s = new T.Mesh(new T.OctahedronGeometry(.07, 0), sparkMat.clone());
        s.userData.a = Math.random() * Math.PI * 2; s.userData.r = .75 + Math.random() * .35;
        s.userData.y = .4 + Math.random() * 1.2; s.userData.sp = .6 + Math.random() * .8;
        sparks.add(s);
      }
      /* chữ Zzz khi ngủ */
      const zzz = new T.Group(); zzz.visible = false; pet.add(zzz);
      (function () {
        const c = document.createElement('canvas'); c.width = c.height = 64;
        const x = c.getContext('2d'); x.font = 'bold 46px system-ui'; x.fillStyle = '#5B74A8';
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('z', 32, 34);
        const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
        for (let i = 0; i < 3; i++) {
          const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
          sp.userData.off = i / 3; zzz.add(sp);
        }
      })();

      /* ---------- vòng đời hoạt ảnh ---------- */
      let t0 = performance.now(), blinkAt = 1200 + Math.random() * 2600, blinkT = -1;
      let mood = 'idle', moodT = 0, moodDur = 0, talk = 0;
      let sway = 0, swayTarget = 0, lookX = 0, lookY = 0, tgX = 0, tgY = 0;

      api.play = function (m, ms) {
        mood = m; moodT = 0; moodDur = ms || (m === 'wave' ? 1700 : m === 'happy' ? 2000 : 0);
        sparks.visible = (m === 'happy'); zzz.visible = (m === 'sleep');
        if (m !== 'sleep') { eyes.forEach(e => e.scale.y = 1); }
        api.mood = m;
      };
      api.talk = function (ms) { talk = Math.max(talk, ms || 1200); };
      api.look = function (nx, ny) { tgX = Math.max(-1, Math.min(1, nx)); tgY = Math.max(-1, Math.min(1, ny)); };

      function frame(now) {
        const dt = Math.min(64, now - t0); t0 = now;
        const t = now / 1000;
        moodT += dt;
        if (moodDur && moodT > moodDur) api.play('idle');

        /* thở: nhịp lên xuống nhẹ, luôn có */
        const br = Math.sin(t * 1.5) * .5 + .5;
        body.scale.set(1 + br * .018, 1 - br * .020, 1 + br * .018);
        head.position.y = 1.12 - br * .020;

        /* đung đưa nhẹ, đổi hướng ngẫu nhiên */
        if (Math.random() < .004) swayTarget = (Math.random() - .5) * .22;
        sway = lerp(sway, swayTarget, .02);
        pet.rotation.z = sway * .18;
        pet.rotation.y = lerp(pet.rotation.y, sway + lookX * .36, .06);

        /* nhìn theo con trỏ */
        lookX = lerp(lookX, tgX, .07); lookY = lerp(lookY, tgY, .07);
        head.rotation.y = lookX * .32; head.rotation.x = -lookY * .20 + Math.sin(t * .9) * .015;

        /* chớp mắt */
        if (mood !== 'sleep') {
          if (blinkT < 0) { blinkAt -= dt; if (blinkAt <= 0) { blinkT = 0; blinkAt = 1800 + Math.random() * 3600; } }
          else {
            blinkT += dt; const p = blinkT / 150;
            const s = p < .5 ? 1 - p * 2 : Math.min(1, (p - .5) * 2);
            eyes.forEach(e => e.scale.y = Math.max(.08, s));
            if (blinkT > 150) { blinkT = -1; eyes.forEach(e => e.scale.y = 1); }
          }
        }

        /* nói: miệng mấp máy */
        if (talk > 0) { talk -= dt; const k = .55 + Math.abs(Math.sin(t * 9)) * .75; mouth.scale.set(1, k, 1); }
        else mouth.scale.set(1, 1, 1);

        /* tay: mặc định chìa ngang, vẫy thì giơ một tay lên */
        let aL = -1.02, aR = 1.02, aLx = 0, aRx = 0;
        if (mood === 'wave') {
          aR = 2.30 + Math.sin(moodT / 115) * .40; aRx = -.28;
        } else if (mood === 'happy') {
          const k = Math.sin(moodT / 150) * .26;
          aL = -2.25 - k; aR = 2.25 + k;
        } else if (mood === 'sleep') { aL = -.52; aR = .52; }
        armL.rotation.z = lerp(armL.rotation.z, aL, .14); armR.rotation.z = lerp(armR.rotation.z, aR, .14);
        armL.rotation.x = lerp(armL.rotation.x, aLx, .14); armR.rotation.x = lerp(armR.rotation.x, aRx, .14);

        /* vui mừng: nhảy + xoay + lấp lánh */
        if (mood === 'happy') {
          const p = moodT / moodDur;
          const hop = Math.abs(Math.sin(moodT / 190)) * .32 * (1 - p * .35);
          pet.position.y = hop; pet.rotation.y += .035;
          sh.scale.setScalar(1 - hop * .5); sh.material.opacity = 1 - hop * .55;
          sparks.children.forEach(s => {
            s.userData.a += .035 * s.userData.sp;
            const yy = ((moodT / 900 * s.userData.sp) % 1);
            s.position.set(Math.cos(s.userData.a) * s.userData.r, .25 + yy * 1.5, Math.sin(s.userData.a) * s.userData.r);
            s.rotation.x += .06; s.rotation.y += .05;
            s.material.opacity = Math.sin(yy * Math.PI) * .95;
            s.scale.setScalar(.6 + Math.sin(yy * Math.PI) * .7);
          });
        } else {
          pet.position.y = lerp(pet.position.y, 0, .16);
          sh.scale.setScalar(lerp(sh.scale.x, 1, .16)); sh.material.opacity = lerp(sh.material.opacity, 1, .16);
        }

        /* ngủ: mắt nhắm, đầu gục, Zzz bay lên */
        if (mood === 'sleep') {
          eyes.forEach(e => e.scale.y = lerp(e.scale.y, .07, .1));
          head.rotation.z = lerp(head.rotation.z, .3, .04);
          head.rotation.x = lerp(head.rotation.x, .16, .04);
          mouth.scale.set(.55, .5, 1);
          zzz.children.forEach((s, i) => {
            const p = ((t * .33 + s.userData.off) % 1);
            s.position.set(.52 + p * .42, 1.45 + p * .78, .22);
            s.scale.setScalar(.16 + p * .3);
            s.material.opacity = Math.sin(p * Math.PI) * .9;
          });
        } else head.rotation.z = lerp(head.rotation.z, 0, .1);

        ren.render(scene, cam);
      }

      /* ---------- chạy / dừng để đỡ tốn máy ---------- */
      let raf = 0, visible = true, onScreen = true;
      /* đo nhịp thật: máy không vẽ nổi khoảng 14 hình/giây thì báo nơi gọi chuyển sang ảnh tĩnh */
      let truoc = 0, dem = 0, nhip = 0;
      function loop(now) { raf = requestAnimationFrame(loop);
        if (truoc && ++dem > 4) { nhip += Math.min(500, now - truoc); if (dem === 16) { const tb = nhip / 12; dem = 5; nhip = 0; if (tb > 70 && opt.onSlow) { stop(); return opt.onSlow(); } } }
        truoc = now; frame(now); }
      function run() {
        if (raf || api._destroyed || !visible || !onScreen) return;
        t0 = performance.now(); truoc = 0; dem = 0; nhip = 0; raf = requestAnimationFrame(loop);
      }
      function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
      api.pause = () => { onScreen = false; stop(); };
      api.resume = () => { onScreen = true; run(); };

      const io = ('IntersectionObserver' in window) ? new IntersectionObserver(es => {
        onScreen = es[0].isIntersecting; onScreen ? run() : stop();
      }, { threshold: .05 }) : null;
      if (io) io.observe(host);
      const onVis = () => { visible = !document.hidden; visible ? run() : stop(); };
      document.addEventListener('visibilitychange', onVis);

      /* đổi kích thước */
      const ro = ('ResizeObserver' in window) ? new ResizeObserver(() => {
        const w = W(), h = H(); ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
        if (raf === 0) ren.render(scene, cam);
      }) : null;
      if (ro) ro.observe(host);

      /* nhìn theo chuột trên máy tính */
      const onMove = e => {
        const r = host.getBoundingClientRect();
        api.look((e.clientX - (r.left + r.width / 2)) / 260, (e.clientY - (r.top + r.height / 2)) / 220);
      };
      if (!matchMedia('(hover:none)').matches) window.addEventListener('mousemove', onMove, { passive: true });

      api.destroy = function () {
        api._destroyed = true; stop();
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('mousemove', onMove);
        if (io) io.disconnect(); if (ro) ro.disconnect();
        scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } });
        ren.dispose(); if (box.parentNode) box.parentNode.removeChild(box);
      };

      /* áp phụ kiện ban đầu */
      Object.keys(api.acc || {}).forEach(k => setAcc(k, api.acc[k]));
      api.setSkin(api.skin);
      api.ready = true;
      run(); ren.render(scene, cam);
      if (opt.onReady) opt.onReady(api);
      setTimeout(() => api.play('wave'), 420);
    }).catch(e => {
      console.warn('[pet3d]', e);
      box.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#7B88A8;font-size:13px;text-align:center;padding:10px">Máy chưa chạy được 3D</div>';
      if (opt.onFail) opt.onFail(e);
    });

    return api;
  }

  window.PET3D = { mount, SKIN, preload: three };
})();
