export function buildHubbyParts(THREE, scene) {
  const std = (c, r, m) =>
    new THREE.MeshStandardMaterial({ color: c, roughness: r == null ? 0.45 : r, metalness: m || 0 });
  const emi = (c, i) =>
    new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i == null ? 1 : i, roughness: 0.3 });
  const sph = (r, m, sx, sy, sz) => {
    const x = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), m);
    x.scale.set(sx || 1, sy || 1, sz || 1);
    return x;
  };

  const WHITE = std(0xf1f1f8, 0.35);
  const DARK = std(0x14141c, 0.25, 0.2);
  const ACC = std(0x8b7cf6, 0.4);
  const NAVY = std(0x1f2340, 0.5);
  const GOLD = std(0xfbbf24, 0.4);

  const ch = new THREE.Group();
  scene.add(ch);

  ch.add(sph(0.72, WHITE, 1, 1.05, 0.9));
  const chest = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), emi(0x34d399, 1.2));
  chest.position.set(0, 0.12, 0.66);
  ch.add(chest);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.045, 12, 48), ACC);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = -0.25;
  belt.scale.set(1, 0.88, 1);
  ch.add(belt);

  const head = new THREE.Group();
  head.position.y = 1.3;
  ch.add(head);
  head.add(sph(0.78, WHITE, 1.18, 0.95, 1));
  const face = sph(0.64, DARK, 1.15, 0.78, 0.55);
  face.position.set(0, 0.02, 0.5);
  head.add(face);

  const eyeG = new THREE.SphereGeometry(0.1, 20, 16);
  const eyeM = emi(0x5eead4, 1.5);
  const eL = new THREE.Mesh(eyeG, eyeM);
  const eR = new THREE.Mesh(eyeG, eyeM);
  eL.position.set(-0.26, 0.08, 0.83);
  eR.position.set(0.26, 0.08, 0.83);
  head.add(eL, eR);

  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 24, Math.PI), emi(0x5eead4, 1));
  mouth.rotation.z = Math.PI;
  mouth.position.set(0, -0.12, 0.835);
  head.add(mouth);

  const chk = new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.55 });
  [-1, 1].forEach((s) => {
    const c = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), chk);
    c.position.set(s * 0.43, -0.08, 0.787);
    c.rotation.y = s * 0.55;
    head.add(c);
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 20), ACC);
    ear.rotation.z = Math.PI / 2;
    ear.position.set(s * 0.93, 0, 0);
    head.add(ear);
  });

  const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.56, 0.28, 28), NAVY);
  capB.position.y = 0.72;
  head.add(capB);
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.07, 1.5), NAVY);
  board.position.y = 0.9;
  board.rotation.y = Math.PI / 4;
  head.add(board);
  const knob = sph(0.06, GOLD);
  knob.position.y = 0.96;
  head.add(knob);

  const tas = new THREE.Group();
  tas.position.set(0.7, 0.9, 0.7);
  head.add(tas);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), GOLD);
  cord.position.y = -0.25;
  tas.add(cord);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.2, 12), GOLD);
  tip.position.y = -0.55;
  tas.add(tip);

  const arm = (x) => {
    const g = new THREE.Group();
    g.position.set(x, 0.4, 0);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.62, 16), WHITE);
    a.position.y = -0.3;
    g.add(a);
    const h = sph(0.15, ACC);
    h.position.y = -0.64;
    g.add(h);
    g.add(sph(0.13, ACC));
    ch.add(g);
    return g;
  };
  const aL = arm(-0.82);
  const aR = arm(0.82);

  const th = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.18, 20), ACC);
  th.position.y = -0.8;
  ch.add(th);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.17, 0.55, 16),
    new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 })
  );
  flame.position.y = -1.15;
  flame.rotation.x = Math.PI;
  ch.add(flame);

  const sh = new THREE.Mesh(
    new THREE.CircleGeometry(1, 32),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 })
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = -1.8;
  scene.add(sh);

  const badge = (txt, c) => {
    const k = document.createElement("canvas");
    k.width = k.height = 128;
    const x = k.getContext("2d");
    x.fillStyle = c;
    x.beginPath();
    x.arc(64, 64, 56, 0, 6.283);
    x.fill();
    x.fillStyle = "#fff";
    x.font = "700 44px Manrope,Arial,sans-serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(txt, 64, 68);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(k), transparent: true }));
    sp.scale.set(0.62, 0.62, 1);
    scene.add(sp);
    return sp;
  };

  const bd = [
    ["</>", "#8b7cf6"],
    ["{ }", "#34d399"],
    ["A+", "#38bdf8"],
    ["★", "#fbbf24"],
  ].map((b, i) => ({ s: badge(b[0], b[1]), a: i * 1.571, r: 2.4 + (i % 2) * 0.35, y: 0.5 + i * 0.4 }));

  const N = 200;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 10;
    pos[i * 3 + 1] = Math.random() * 6 - 1.5;
    pos[i * 3 + 2] = -1 - Math.random() * 4;
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(
    pg,
    new THREE.PointsMaterial({ color: 0xb4a9ff, size: 0.04, transparent: true, opacity: 0.7 })
  );
  scene.add(stars);

  return { ch, head, eL, eR, aL, aR, tas, flame, sh, bd, stars };
}
