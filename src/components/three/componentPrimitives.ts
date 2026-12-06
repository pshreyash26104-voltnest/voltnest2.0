import * as THREE from "three";

export interface ComponentPalette {
  pcbSubstrate: THREE.MeshPhysicalMaterial;
  pcbSubBoard: THREE.MeshPhysicalMaterial;
  copper: THREE.MeshStandardMaterial;
  gold: THREE.MeshStandardMaterial;
  brushedSteel: THREE.MeshStandardMaterial;
  brushedAluminum: THREE.MeshStandardMaterial;
  aluminum: THREE.MeshStandardMaterial;
  icEpoxy: THREE.MeshStandardMaterial;
  warmPolymer: THREE.MeshStandardMaterial;
  charcoalPolymer: THREE.MeshStandardMaterial;
  matteChassis: THREE.MeshStandardMaterial;
  gunmetalScrew: THREE.MeshStandardMaterial;
  lavenderAccent: THREE.MeshStandardMaterial;
  ceramicTan: THREE.MeshStandardMaterial;
  capacitorSleeve: THREE.MeshStandardMaterial;
  silkscreenWhite: THREE.MeshStandardMaterial;
  glassClear: THREE.MeshPhysicalMaterial;
  fpcRibbon: THREE.MeshStandardMaterial;
}

function makeBrushedMetalTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#c8ccd4";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const v = 188 + Math.floor(Math.sin(y * 1.7) * 14 + (y % 6) * 3);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createComponentPalette(): ComponentPalette {
  const brushedTex = makeBrushedMetalTexture();

  return {
    // Realistic satin emerald-green FR4 solder mask (inspired by engineering teardown reference)
    pcbSubstrate: new THREE.MeshPhysicalMaterial({
      color: 0x1b4d36,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.55,
      clearcoatRoughness: 0.24,
    }),
    pcbSubBoard: new THREE.MeshPhysicalMaterial({
      color: 0x153b2b,
      roughness: 0.4,
      metalness: 0.1,
      clearcoat: 0.4,
      clearcoatRoughness: 0.28,
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xc89a67,
      roughness: 0.22,
      metalness: 0.9,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xdfb86c,
      roughness: 0.18,
      metalness: 0.94,
    }),
    brushedSteel: new THREE.MeshStandardMaterial({
      color: 0xd0d3d9,
      roughness: 0.24,
      metalness: 0.92,
    }),
    brushedAluminum: new THREE.MeshStandardMaterial({
      color: 0xd6dae0,
      map: brushedTex,
      roughness: 0.28,
      metalness: 0.88,
    }),
    aluminum: new THREE.MeshStandardMaterial({
      color: 0xd9dce2,
      roughness: 0.2,
      metalness: 0.95,
    }),
    icEpoxy: new THREE.MeshStandardMaterial({
      color: 0x131418,
      roughness: 0.46,
      metalness: 0.08,
    }),
    warmPolymer: new THREE.MeshStandardMaterial({
      color: 0xf2ede3,
      roughness: 0.42,
      metalness: 0.04,
    }),
    charcoalPolymer: new THREE.MeshStandardMaterial({
      color: 0x24262d,
      roughness: 0.46,
      metalness: 0.08,
    }),
    matteChassis: new THREE.MeshStandardMaterial({
      color: 0x1a1b20,
      roughness: 0.62,
      metalness: 0.16,
    }),
    gunmetalScrew: new THREE.MeshStandardMaterial({
      color: 0x353842,
      roughness: 0.26,
      metalness: 0.88,
    }),
    lavenderAccent: new THREE.MeshStandardMaterial({
      color: 0xb5a5ff,
      emissive: 0x6b52ea,
      emissiveIntensity: 0.3,
      roughness: 0.28,
      metalness: 0.28,
    }),
    ceramicTan: new THREE.MeshStandardMaterial({
      color: 0xc29e74,
      roughness: 0.36,
      metalness: 0.05,
    }),
    capacitorSleeve: new THREE.MeshStandardMaterial({
      color: 0x1c1b24,
      roughness: 0.38,
      metalness: 0.15,
    }),
    silkscreenWhite: new THREE.MeshStandardMaterial({
      color: 0xf5f1e8,
      roughness: 0.6,
      metalness: 0.04,
    }),
    glassClear: new THREE.MeshPhysicalMaterial({
      color: 0xeaf0f6,
      roughness: 0.08,
      metalness: 0.0,
      transparent: true,
      opacity: 0.55,
      transmission: 0.45,
    }),
    fpcRibbon: new THREE.MeshStandardMaterial({
      color: 0xe9e6ee,
      roughness: 0.34,
      metalness: 0.18,
      side: THREE.DoubleSide,
    }),
  };
}

function makeLabelTexture(
  lines: string[],
  bg: string,
  fg: string,
  accent?: string
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (accent) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
  }

  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, idx) => {
    ctx.font = idx === 0 ? "600 34px monospace" : "500 24px monospace";
    const y = canvas.height / 2 + (idx - (lines.length - 1) / 2) * 44;
    ctx.fillText(line, canvas.width / 2, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function roundedRectShape(w: number, d: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

export function addRoundedPcbWithStandoffs(
  parent: THREE.Group,
  w: number,
  d: number,
  thickness: number,
  boardId: string,
  pal: ComponentPalette,
  boardTitleCode: string
): THREE.MeshPhysicalMaterial {
  const mat = pal.pcbSubstrate.clone();
  const shape = roundedRectShape(w, d, 0.06);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -thickness / 2, 0);

  const pcb = new THREE.Mesh(geo, mat);
  pcb.userData = { boardId };
  parent.add(pcb);

  // Subtle exposed copper bus traces on PCB surface
  for (const [tx, tz, tw, td] of [
    [-w * 0.12, -d * 0.16, w * 0.34, 0.014],
    [w * 0.1, d * 0.18, w * 0.28, 0.014],
    [0.08, 0.0, 0.014, d * 0.42],
  ]) {
    const tr = new THREE.Mesh(
      new THREE.BoxGeometry(tw, 0.004, td),
      pal.copper
    );
    tr.position.set(tx, thickness / 2 + 0.006, tz);
    parent.add(tr);
  }

  // Warm-White silkscreen perimeter line
  const pts = shape
    .getPoints(24)
    .map((p) => new THREE.Vector3(p.x, thickness / 2 + 0.007, -p.y));
  pts.push(pts[0].clone());
  const silkLoop = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({
      color: 0xf5f1e8,
      transparent: true,
      opacity: 0.48,
    })
  );
  parent.add(silkLoop);

  const tex = makeLabelTexture(
    [boardTitleCode, "VOLTNEST"],
    "#1b4d36",
    "#f5f1e8",
    "#b5a5ff"
  );
  if (tex) {
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(0.4, 0.13),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.9 })
    );
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(0, thickness / 2 + 0.008, d / 2 - 0.1);
    parent.add(decal);
  }

  // Gold mounting pads + copper hex standoffs
  const padGeo = new THREE.CylinderGeometry(0.052, 0.052, thickness + 0.012, 20);
  const holeGeo = new THREE.CylinderGeometry(0.022, 0.022, thickness + 0.016, 12);
  const corners: Array<[number, number]> = [
    [-w / 2 + 0.09, -d / 2 + 0.09],
    [w / 2 - 0.09, -d / 2 + 0.09],
    [-w / 2 + 0.09, d / 2 - 0.09],
    [w / 2 - 0.09, d / 2 - 0.09],
  ];

  for (const [cx, cz] of corners) {
    const pad = new THREE.Mesh(padGeo, pal.gold);
    pad.position.set(cx, 0, cz);
    pad.userData = { boardId };
    parent.add(pad);

    const hole = new THREE.Mesh(holeGeo, pal.icEpoxy);
    hole.position.set(cx, 0, cz);
    parent.add(hole);
  }

  return mat;
}

export function addEspRfModule(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  mcuLabel: string,
  boardId: string,
  pal: ComponentPalette
) {
  const mod = new THREE.Group();
  mod.position.set(x, y, z);

  const carrierW = 0.62;
  const carrierD = 0.44;
  const carrierT = 0.022;
  const carrier = new THREE.Mesh(
    new THREE.BoxGeometry(carrierW, carrierT, carrierD),
    pal.pcbSubBoard
  );
  carrier.position.y = carrierT / 2;
  carrier.userData = { boardId };
  mod.add(carrier);

  const castGeo = new THREE.CylinderGeometry(0.012, 0.012, carrierT + 0.008, 10);
  for (let i = 0; i < 9; i++) {
    const ox = -0.14 + i * 0.052;
    for (const sz of [-carrierD / 2, carrierD / 2]) {
      const c = new THREE.Mesh(castGeo, pal.gold);
      c.position.set(ox, carrierT / 2, sz);
      c.userData = { boardId };
      mod.add(c);
    }
  }
  for (let i = 0; i < 6; i++) {
    const oz = -0.13 + i * 0.052;
    const c = new THREE.Mesh(castGeo, pal.gold);
    c.position.set(carrierW / 2, carrierT / 2, oz);
    c.userData = { boardId };
    mod.add(c);
  }

  const shieldShape = roundedRectShape(0.42, 0.38, 0.025);
  const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  shieldGeo.rotateX(-Math.PI / 2);
  const shield = new THREE.Mesh(shieldGeo, pal.brushedSteel);
  shield.position.set(0.08, carrierT, 0);
  shield.userData = { boardId };
  mod.add(shield);

  const tex = makeLabelTexture(
    [mcuLabel, "2.4GHz RF"],
    "#cfd2d8",
    "#242424",
    "#7f68eb"
  );
  if (tex) {
    const etch = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.24),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    etch.rotation.x = -Math.PI / 2;
    etch.position.set(0.08, carrierT + 0.087, 0);
    mod.add(etch);
  }

  const segs: Array<[number, number, number, number]> = [
    [-0.17, 0.0, 0.02, 0.28],
    [-0.21, 0.13, 0.08, 0.02],
    [-0.25, 0.04, 0.02, 0.2],
    [-0.21, -0.06, 0.08, 0.02],
    [-0.25, -0.12, 0.02, 0.12],
    [-0.21, -0.17, 0.08, 0.02],
  ];
  for (const [sx, sz, sw, sd] of segs) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.006, sd), pal.gold);
    s.position.set(sx, carrierT + 0.003, sz);
    s.userData = { boardId };
    mod.add(s);
  }

  parent.add(mod);
}

export function addShieldedIoPort(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  boardId: string,
  pal: ComponentPalette
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    pal.brushedSteel
  );
  shell.position.y = h / 2;
  shell.userData = { boardId };
  g.add(shell);

  const cavity = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.72, h * 0.65, 0.03),
    pal.icEpoxy
  );
  cavity.position.set(0, h / 2, d / 2 - 0.01);
  g.add(cavity);

  parent.add(g);
}

export function addSoicIc(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  pinsPerSide: number,
  boardId: string,
  pal: ComponentPalette,
  rotY = 0
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const length = pinsPerSide * 0.032 + 0.03;
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.036, length),
    pal.icEpoxy
  );
  body.position.y = 0.026;
  body.userData = { boardId };
  g.add(body);

  const dot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.004, 12),
    pal.warmPolymer
  );
  dot.position.set(-0.035, 0.045, -length / 2 + 0.03);
  g.add(dot);

  const leadGeo = new THREE.BoxGeometry(0.042, 0.008, 0.014);
  for (let i = 0; i < pinsPerSide; i++) {
    const pz = (i - (pinsPerSide - 1) / 2) * 0.032;
    for (const side of [-1, 1]) {
      const lead = new THREE.Mesh(leadGeo, pal.aluminum);
      lead.position.set(side * 0.075, 0.012, pz);
      lead.userData = { boardId };
      g.add(lead);
    }
  }

  parent.add(g);
}

export function addSmdPassivesRow(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  count: number,
  isResistor: boolean,
  boardId: string,
  pal: ComponentPalette
) {
  const bodyGeo = new THREE.BoxGeometry(0.046, 0.022, 0.026);
  const capGeo = new THREE.BoxGeometry(0.012, 0.024, 0.028);
  for (let i = 0; i < count; i++) {
    const oz = z + (i - (count - 1) / 2) * 0.055;
    const body = new THREE.Mesh(
      bodyGeo,
      isResistor ? pal.icEpoxy : pal.ceramicTan
    );
    body.position.set(x, y + 0.012, oz);
    body.userData = { boardId };
    parent.add(body);

    for (const side of [-0.02, 0.02]) {
      const end = new THREE.Mesh(capGeo, pal.aluminum);
      end.position.set(x + side, y + 0.012, oz);
      parent.add(end);
    }
  }
}

export function addTactileSwitch(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  boardId: string,
  pal: ComponentPalette
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.032, 0.09),
    pal.warmPolymer
  );
  base.position.y = 0.016;
  base.userData = { boardId };
  g.add(base);

  const bezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.082, 0.012, 0.082),
    pal.brushedSteel
  );
  bezel.position.y = 0.034;
  g.add(bezel);

  const button = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.03, 16),
    pal.charcoalPolymer
  );
  button.position.y = 0.048;
  button.userData = { boardId };
  g.add(button);

  parent.add(g);
}

export function addIndustrialRelay(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  boardId: string,
  pal: ComponentPalette,
  channelIndex: number
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const skirt = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.03, 0.27),
    pal.charcoalPolymer
  );
  skirt.position.y = 0.015;
  skirt.userData = { boardId };
  g.add(skirt);

  const shellShape = roundedRectShape(0.4, 0.25, 0.022);
  const shellGeo = new THREE.ExtrudeGeometry(shellShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  shellGeo.rotateX(-Math.PI / 2);
  const mat = channelIndex % 2 === 0 ? pal.warmPolymer : pal.charcoalPolymer;
  const shell = new THREE.Mesh(shellGeo, mat);
  shell.position.y = 0.03;
  shell.userData = { boardId };
  g.add(shell);

  const tex = makeLabelTexture(
    [`CH-${channelIndex + 1} RELAY`, "CONCEPT MODULE"],
    channelIndex % 2 === 0 ? "#f0ebe0" : "#262830",
    channelIndex % 2 === 0 ? "#242424" : "#f5f1e8"
  );
  if (tex) {
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.16),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    label.rotation.x = -Math.PI / 2;
    label.position.set(0, 0.265, 0);
    g.add(label);
  }

  parent.add(g);
}

export function addPhoenixScrewTerminal(
  parent: THREE.Group,
  ports: number,
  x: number,
  y: number,
  z: number,
  boardId: string,
  pal: ComponentPalette
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const pitch = 0.16;
  const totalD = ports * pitch + 0.05;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.18, totalD),
    pal.warmPolymer
  );
  body.position.y = 0.09;
  body.userData = { boardId };
  g.add(body);

  const topLip = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.03, totalD - 0.02),
    pal.charcoalPolymer
  );
  topLip.position.set(-0.02, 0.19, 0);
  g.add(topLip);

  for (let i = 0; i < ports; i++) {
    const pz = (i - (ports - 1) / 2) * pitch;

    const cavity = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.08, 0.09),
      pal.icEpoxy
    );
    cavity.position.set(0.095, 0.075, pz);
    g.add(cavity);

    const cage = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.05, 0.06),
      pal.copper
    );
    cage.position.set(0.08, 0.075, pz);
    g.add(cage);

    const screw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, 0.025, 16),
      pal.copper
    );
    screw.position.set(-0.02, 0.205, pz);
    screw.userData = { boardId };
    g.add(screw);

    const slot = new THREE.Mesh(
      new THREE.BoxGeometry(0.056, 0.012, 0.014),
      pal.icEpoxy
    );
    slot.position.set(-0.02, 0.218, pz);
    g.add(slot);
  }

  parent.add(g);
}

export function addElectrolyticCapacitor(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  radius: number,
  height: number,
  boardId: string,
  pal: ComponentPalette
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(radius, 0),
    new THREE.Vector2(radius, height * 0.82),
    new THREE.Vector2(radius * 0.88, height * 0.88),
    new THREE.Vector2(radius * 0.96, height * 0.95),
    new THREE.Vector2(radius * 0.9, height),
    new THREE.Vector2(0.001, height),
  ];
  const bodyGeo = new THREE.LatheGeometry(pts, 24);
  const body = new THREE.Mesh(bodyGeo, pal.capacitorSleeve);
  body.userData = { boardId };
  g.add(body);

  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(
      radius + 0.002,
      radius + 0.002,
      height * 0.78,
      16,
      1,
      true,
      0,
      Math.PI * 0.28
    ),
    pal.lavenderAccent
  );
  stripe.position.y = height * 0.42;
  g.add(stripe);

  const capTop = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, 0.008, 20),
    pal.aluminum
  );
  capTop.position.y = height + 0.002;
  g.add(capTop);

  for (const ang of [0, Math.PI / 2]) {
    const score = new THREE.Mesh(
      new THREE.BoxGeometry(radius * 1.4, 0.004, 0.008),
      pal.charcoalPolymer
    );
    score.rotation.y = ang;
    score.position.y = height + 0.007;
    g.add(score);
  }

  parent.add(g);
}

export function addToroidalInductor(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  boardId: string,
  pal: ComponentPalette
) {
  const g = new THREE.Group();
  g.position.set(x, y + 0.085, z);

  const core = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.042, 16, 32),
    pal.icEpoxy
  );
  core.rotation.x = Math.PI / 2;
  core.userData = { boardId };
  g.add(core);

  const turns = 18;
  const wireGeo = new THREE.TorusGeometry(0.052, 0.011, 8, 16);
  for (let i = 0; i < turns; i++) {
    const angle = (i / turns) * Math.PI * 2;
    const turn = new THREE.Mesh(wireGeo, pal.copper);
    turn.position.set(Math.cos(angle) * 0.11, 0, Math.sin(angle) * 0.11);
    turn.rotation.y = -angle;
    turn.userData = { boardId };
    g.add(turn);
  }

  parent.add(g);
}

export function addGlassFuseInClips(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  boardId: string,
  pal: ComponentPalette
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  for (const ox of [-0.11, 0.11]) {
    const clip = new THREE.Mesh(
      new THREE.BoxGeometry(0.035, 0.075, 0.07),
      pal.brushedSteel
    );
    clip.position.set(ox, 0.038, 0);
    clip.userData = { boardId };
    g.add(clip);

    const endCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.05, 16),
      pal.aluminum
    );
    endCap.rotation.z = Math.PI / 2;
    endCap.position.set(ox * 0.9, 0.05, 0);
    g.add(endCap);
  }

  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.16, 16),
    pal.glassClear
  );
  glass.rotation.z = Math.PI / 2;
  glass.position.y = 0.05;
  g.add(glass);

  const filament = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.15, 8),
    pal.copper
  );
  filament.rotation.z = Math.PI / 2;
  filament.position.y = 0.05;
  g.add(filament);

  parent.add(g);
}

export function addPinHeaderStrip(
  parent: THREE.Group,
  count: number,
  x: number,
  y: number,
  z: number,
  alongZ: boolean,
  boardId: string,
  pal: ComponentPalette
) {
  const pitch = 0.072;
  const insGeo = new THREE.BoxGeometry(0.062, 0.052, 0.062);
  const pinShaftGeo = new THREE.BoxGeometry(0.017, 0.12, 0.017);
  const pinTipGeo = new THREE.ConeGeometry(0.012, 0.024, 4);

  for (let i = 0; i < count; i++) {
    const offset = (i - (count - 1) / 2) * pitch;
    const px = alongZ ? x : x + offset;
    const pz = alongZ ? z + offset : z;

    const ins = new THREE.Mesh(insGeo, pal.charcoalPolymer);
    ins.position.set(px, y + 0.026, pz);
    ins.userData = { boardId };
    parent.add(ins);

    const pin = new THREE.Mesh(pinShaftGeo, pal.gold);
    pin.position.set(px, y + 0.052, pz);
    pin.userData = { boardId };
    parent.add(pin);

    const tip = new THREE.Mesh(pinTipGeo, pal.gold);
    tip.position.set(px, y + 0.124, pz);
    parent.add(tip);
  }
}

export function addShroudedIdcHeader(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  boardId: string,
  pal: ComponentPalette
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.03, 0.52),
    pal.charcoalPolymer
  );
  base.position.y = 0.015;
  base.userData = { boardId };
  g.add(base);

  for (const [wx, wz, ww, wd] of [
    [0, -0.245, 0.18, 0.03],
    [0, 0.245, 0.18, 0.03],
    [0.075, 0, 0.03, 0.52],
    [-0.075, -0.145, 0.03, 0.23],
    [-0.075, 0.145, 0.03, 0.23],
  ]) {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(ww, 0.125, wd),
      pal.charcoalPolymer
    );
    wall.position.set(wx, 0.072, wz);
    wall.userData = { boardId };
    g.add(wall);
  }

  const pinGeo = new THREE.BoxGeometry(0.015, 0.1, 0.015);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 5; col++) {
      const pin = new THREE.Mesh(pinGeo, pal.gold);
      pin.position.set((row - 0.5) * 0.06, 0.068, (col - 2) * 0.082);
      pin.userData = { boardId };
      g.add(pin);
    }
  }

  parent.add(g);
}

export function addZifFpcConnector(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  rotY: number,
  boardId: string,
  pal: ComponentPalette
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.04, 0.34),
    pal.warmPolymer
  );
  base.position.y = 0.02;
  base.userData = { boardId };
  g.add(base);

  const latch = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.03, 0.36),
    pal.charcoalPolymer
  );
  latch.position.set(-0.02, 0.045, 0);
  latch.userData = { boardId };
  g.add(latch);

  parent.add(g);
}

export function addCylindricalDiode(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  boardId: string,
  pal: ComponentPalette
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.075, 12),
    pal.icEpoxy
  );
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.028;
  body.userData = { boardId };
  g.add(body);

  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.021, 0.021, 0.015, 12),
    pal.aluminum
  );
  band.rotation.z = Math.PI / 2;
  band.position.set(0.022, 0.028, 0);
  g.add(band);

  const lead = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.13, 8),
    pal.aluminum
  );
  lead.rotation.z = Math.PI / 2;
  lead.position.y = 0.028;
  g.add(lead);

  for (const lx of [-0.065, 0.065]) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8),
      pal.aluminum
    );
    leg.position.set(lx, 0.015, 0);
    g.add(leg);
  }

  parent.add(g);
}

// --- EXPLODED CHASSIS & HARDWARE FASTENERS (INSPIRED BY REFERENCE IMAGE) ---

export function buildMoldedBezelFrame(
  w: number,
  d: number,
  boardId: string,
  pal: ComponentPalette
): THREE.Group {
  const g = new THREE.Group();

  const outer = roundedRectShape(w, d, 0.12);
  const inner = roundedRectShape(w - 0.34, d - 0.34, 0.06);
  outer.holes.push(inner);

  const frameGeo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  frameGeo.rotateX(-Math.PI / 2);
  const frame = new THREE.Mesh(frameGeo, pal.matteChassis);
  frame.userData = { boardId };
  g.add(frame);

  // Subtle top lip rim
  const lipOuter = roundedRectShape(w + 0.1, d + 0.1, 0.14);
  const lipInner = roundedRectShape(w - 0.14, d - 0.14, 0.08);
  lipOuter.holes.push(lipInner);
  const lipGeo = new THREE.ExtrudeGeometry(lipOuter, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  lipGeo.rotateX(-Math.PI / 2);
  const lip = new THREE.Mesh(lipGeo, pal.matteChassis);
  lip.position.y = -0.02;
  lip.userData = { boardId };
  g.add(lip);

  return g;
}

export function buildMoldedBottomTray(
  w: number,
  d: number,
  boardId: string,
  pal: ComponentPalette
): THREE.Group {
  const g = new THREE.Group();

  const baseGeo = new THREE.ExtrudeGeometry(roundedRectShape(w, d, 0.12), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  baseGeo.rotateX(-Math.PI / 2);
  const base = new THREE.Mesh(baseGeo, pal.matteChassis);
  base.userData = { boardId };
  g.add(base);

  // Raised perimeter rim wall
  const wallOuter = roundedRectShape(w + 0.06, d + 0.06, 0.13);
  const wallInner = roundedRectShape(w - 0.18, d - 0.18, 0.07);
  wallOuter.holes.push(wallInner);
  const wallGeo = new THREE.ExtrudeGeometry(wallOuter, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  wallGeo.rotateX(-Math.PI / 2);
  const wall = new THREE.Mesh(wallGeo, pal.matteChassis);
  wall.position.y = 0.06;
  wall.userData = { boardId };
  g.add(wall);

  return g;
}

export function buildExtrudedAluminumRail(
  length: number,
  height: number,
  boardId: string,
  pal: ComponentPalette
): THREE.Group {
  const g = new THREE.Group();

  // Cross-section C-channel profile with inner PCB guide ribs (like reference aluminum extrusion)
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(length, height, 0.06),
    pal.brushedAluminum
  );
  plate.userData = { boardId };
  g.add(plate);

  // Top & bottom extrusion flanges
  for (const fy of [-height / 2 + 0.035, height / 2 - 0.035]) {
    const flange = new THREE.Mesh(
      new THREE.BoxGeometry(length, 0.055, 0.16),
      pal.brushedAluminum
    );
    flange.position.set(0, fy, -0.055);
    flange.userData = { boardId };
    g.add(flange);
  }

  // Internal PCB slot guide ribs
  for (const ry of [-0.08, 0.08]) {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(length - 0.06, 0.022, 0.08),
      pal.brushedAluminum
    );
    rib.position.set(0, ry, -0.045);
    g.add(rib);
  }

  // Dark corner screw bosses / holes
  for (const sx of [-length / 2 + 0.12, length / 2 - 0.12]) {
    for (const sy of [-height / 2 + 0.1, height / 2 - 0.1]) {
      const hole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.066, 12),
        pal.icEpoxy
      );
      hole.rotation.x = Math.PI / 2;
      hole.position.set(sx, sy, 0);
      g.add(hole);
    }
  }

  return g;
}

export function buildMachineScrew(
  boardId: string,
  pal: ComponentPalette
): THREE.Group {
  const g = new THREE.Group();
  const head = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.026, 16),
    pal.gunmetalScrew
  );
  head.position.y = 0.045;
  head.userData = { boardId };
  g.add(head);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.012, 0.075, 12),
    pal.gunmetalScrew
  );
  shaft.userData = { boardId };
  g.add(shaft);
  return g;
}

export function buildRibbonGeometry(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  bowOut: THREE.Vector3
): THREE.BufferGeometry {
  const mid1 = new THREE.Vector3().lerpVectors(p1, p2, 0.3).add(bowOut);
  const mid2 = new THREE.Vector3().lerpVectors(p1, p2, 0.7).add(bowOut);
  const curve = new THREE.CatmullRomCurve3([p1, mid1, mid2, p2]);
  const divisions = 20;
  const width = 0.16;
  const points = curve.getPoints(divisions);

  const vertices: number[] = [];
  const indices: number[] = [];
  const sideDir = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i < points.length; i++) {
    const pt = points[i];
    const tangent = curve.getTangent(i / divisions);
    const binormal = new THREE.Vector3().crossVectors(tangent, sideDir).normalize();
    if (binormal.lengthSq() < 0.01) {
      binormal.set(1, 0, 0);
    }
    const half = binormal.multiplyScalar(width / 2);
    const left = pt.clone().sub(half);
    const right = pt.clone().add(half);
    vertices.push(left.x, left.y, left.z, right.x, right.y, right.z);

    if (i < points.length - 1) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
