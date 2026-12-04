import * as THREE from 'three';

export interface GameTextureSet {
  stoneFloor: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  woodGrain: THREE.CanvasTexture;
  forestGrass: THREE.CanvasTexture;
  maxBandana: THREE.CanvasTexture;
  maxBackpackPaw: THREE.CanvasTexture;
  nalaBandana: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  plaqueC: THREE.CanvasTexture;
  plaqueD: THREE.CanvasTexture;
  plaqueU: THREE.CanvasTexture;
  gateRelief: THREE.CanvasTexture;
  waterRipple: THREE.CanvasTexture;
  hunterTail: THREE.CanvasTexture;
  totemRelief: THREE.CanvasTexture;
  cavernStone: THREE.CanvasTexture;
  lunaScarf: THREE.CanvasTexture;
  bronzeDoorRelief: THREE.CanvasTexture;
  lulaRibbon: THREE.CanvasTexture;
  flowerArchRelief: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeColorTex(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createGameTextures(maxAnisotropy: number): GameTextureSet {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // 1. Mossy Greenhouse Stone Flagstone + Bump
  const [stoneC, sctx] = makeCanvas(512, 512);
  const [bumpC, bctx] = makeCanvas(512, 512);
  sctx.fillStyle = '#5f6852';
  sctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, 512, 512);

  const cols = 4;
  const rows = 4;
  const cellW = 512 / cols;
  const cellH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : cellW * 0.5;
    for (let c = -1; c <= cols; c++) {
      const x = c * cellW + offset + 5;
      const y = r * cellH + 5;
      const w = cellW - 10;
      const h = cellH - 10;
      const shade = 112 + ((r * 17 + c * 31) % 24);
      sctx.fillStyle = `rgb(${shade + 8}, ${shade + 4}, ${shade - 8})`;
      sctx.beginPath();
      sctx.roundRect(x, y, w, h, 10);
      sctx.fill();

      bctx.fillStyle = `rgb(${180 + ((r * 13 + c * 7) % 35)}, ${180}, ${180})`;
      bctx.beginPath();
      bctx.roundRect(x, y, w, h, 10);
      bctx.fill();
    }
  }
  // Subtle moss patches in cracks
  for (let i = 0; i < 160; i++) {
    const mx = (i * 97) % 512;
    const my = (i * 173) % 512;
    sctx.fillStyle = i % 2 === 0 ? 'rgba(84, 126, 62, 0.35)' : 'rgba(65, 98, 48, 0.3)';
    sctx.beginPath();
    sctx.arc(mx, my, 4 + (i % 9), 0, Math.PI * 2);
    sctx.fill();
  }
  const stoneFloor = finalizeColorTex(stoneC, 6, 7, aniso);
  const stoneBump = new THREE.CanvasTexture(bumpC);
  stoneBump.wrapS = THREE.RepeatWrapping;
  stoneBump.wrapT = THREE.RepeatWrapping;
  stoneBump.repeat.set(6, 7);

  // 2. Oak Wood Grain (shelves & machine)
  const [woodC, wctx] = makeCanvas(256, 256);
  wctx.fillStyle = '#8b5a2b';
  wctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    wctx.fillStyle = y % 8 === 0 ? 'rgba(62, 35, 14, 0.25)' : 'rgba(165, 112, 62, 0.18)';
    wctx.fillRect(0, y, 256, 2);
  }
  const woodGrain = finalizeColorTex(woodC, 2, 2, aniso);

  // 3. Surrounding Magical Forest Meadow
  const [grassC, gctx] = makeCanvas(512, 512);
  gctx.fillStyle = '#3d6b35';
  gctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const gx = (i * 53) % 512;
    const gy = (i * 89) % 512;
    gctx.fillStyle = i % 3 === 0 ? '#4e8341' : i % 3 === 1 ? '#2f5629' : '#65984b';
    gctx.fillRect(gx, gy, 4 + (i % 5), 4 + (i % 4));
  }
  const forestGrass = finalizeColorTex(grassC, 16, 16, aniso);

  // 4. Max Red/Black Plaid Bandana with "Max" & White Paw
  const [maxBC, mbctx] = makeCanvas(256, 256);
  mbctx.fillStyle = '#c81e1e';
  mbctx.fillRect(0, 0, 256, 256);
  mbctx.fillStyle = 'rgba(20, 12, 12, 0.55)';
  for (let i = 0; i < 256; i += 32) {
    mbctx.fillRect(i, 0, 14, 256);
    mbctx.fillRect(0, i, 256, 14);
  }
  mbctx.fillStyle = '#ffffff';
  mbctx.font = 'bold 48px Georgia, serif';
  mbctx.textAlign = 'center';
  mbctx.fillText('Max', 128, 120);
  mbctx.beginPath();
  mbctx.arc(128, 168, 16, 0, Math.PI * 2);
  mbctx.arc(105, 145, 7, 0, Math.PI * 2);
  mbctx.arc(120, 138, 7, 0, Math.PI * 2);
  mbctx.arc(136, 138, 7, 0, Math.PI * 2);
  mbctx.arc(151, 145, 7, 0, Math.PI * 2);
  mbctx.fill();
  const maxBandana = finalizeColorTex(maxBC, 1, 1, aniso);

  // 5. Max Blue Backpack Yellow Paw Emblem
  const [bpC, bpctx] = makeCanvas(128, 128);
  bpctx.fillStyle = '#1d5fd1';
  bpctx.fillRect(0, 0, 128, 128);
  bpctx.fillStyle = '#facc15';
  bpctx.beginPath();
  bpctx.arc(64, 78, 22, 0, Math.PI * 2);
  bpctx.arc(36, 48, 10, 0, Math.PI * 2);
  bpctx.arc(54, 38, 10, 0, Math.PI * 2);
  bpctx.arc(74, 38, 10, 0, Math.PI * 2);
  bpctx.arc(92, 48, 10, 0, Math.PI * 2);
  bpctx.fill();
  const maxBackpackPaw = finalizeColorTex(bpC, 1, 1, aniso);

  // 6. Nala Purple/Coral Plaid Bandana
  const [nalaBC, nbctx] = makeCanvas(256, 256);
  nbctx.fillStyle = '#2d234a';
  nbctx.fillRect(0, 0, 256, 256);
  for (let i = -256; i < 512; i += 44) {
    nbctx.strokeStyle = 'rgba(217, 88, 110, 0.78)';
    nbctx.lineWidth = 18;
    nbctx.beginPath();
    nbctx.moveTo(i, 0);
    nbctx.lineTo(i + 256, 256);
    nbctx.stroke();

    nbctx.strokeStyle = 'rgba(130, 175, 195, 0.45)';
    nbctx.lineWidth = 10;
    nbctx.beginPath();
    nbctx.moveTo(i + 256, 0);
    nbctx.lineTo(i, 256);
    nbctx.stroke();
  }
  const nalaBandana = finalizeColorTex(nalaBC, 1, 1, aniso);

  // 7. Soft Radial Contact Shadow
  const [shadC, shctx] = makeCanvas(128, 128);
  const grad = shctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(14, 18, 10, 0.65)');
  grad.addColorStop(0.55, 'rgba(14, 18, 10, 0.25)');
  grad.addColorStop(1, 'rgba(14, 18, 10, 0)');
  shctx.fillStyle = grad;
  shctx.fillRect(0, 0, 128, 128);
  const contactShadow = finalizeColorTex(shadC, 1, 1, aniso);

  // 8. Tube Plaques C / D / U
  const makePlaque = (letter: string, sub: string, accent: string) => {
    const [pc, pctx] = makeCanvas(256, 256);
    pctx.fillStyle = '#2b2116';
    pctx.fillRect(0, 0, 256, 256);
    pctx.strokeStyle = accent;
    pctx.lineWidth = 14;
    pctx.strokeRect(14, 14, 228, 228);
    pctx.fillStyle = accent;
    pctx.font = 'bold 124px Georgia, serif';
    pctx.textAlign = 'center';
    pctx.fillText(letter, 128, 146);
    pctx.fillStyle = '#f8f0dc';
    pctx.font = 'bold 28px sans-serif';
    pctx.fillText(sub, 128, 208);
    return finalizeColorTex(pc, 1, 1, aniso);
  };

  const plaqueC = makePlaque('C', 'CENTENAS', '#f59e0b');
  const plaqueD = makePlaque('D', 'DECENAS', '#34d399');
  const plaqueU = makePlaque('U', 'UNIDADES', '#fbbf24');

  // 9. Gate Relief Texture
  const [gateC, gtctx] = makeCanvas(256, 256);
  gtctx.fillStyle = '#5e6357';
  gtctx.fillRect(0, 0, 256, 256);
  gtctx.strokeStyle = '#d4a359';
  gtctx.lineWidth = 10;
  gtctx.beginPath();
  gtctx.arc(128, 128, 104, 0, Math.PI * 2);
  gtctx.stroke();
  gtctx.strokeStyle = '#8fa382';
  gtctx.lineWidth = 6;
  gtctx.beginPath();
  gtctx.arc(128, 128, 72, 0, Math.PI * 2);
  gtctx.stroke();
  gtctx.fillStyle = '#d4a359';
  gtctx.beginPath();
  gtctx.arc(128, 128, 22, 0, Math.PI * 2);
  gtctx.fill();
  const gateRelief = finalizeColorTex(gateC, 1, 1, aniso);

  // 10. Rushing Canyon River Water & White Foam Streaks
  const [waterC, wtctx] = makeCanvas(512, 512);
  wtctx.fillStyle = '#15628f';
  wtctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    const wx = (i * 71) % 512;
    const wy = (i * 113) % 512;
    wtctx.fillStyle = i % 3 === 0 ? 'rgba(186, 230, 253, 0.34)' : 'rgba(14, 116, 144, 0.45)';
    wtctx.beginPath();
    wtctx.ellipse(wx, wy, 26 + (i % 24), 5 + (i % 5), 0.1, 0, Math.PI * 2);
    wtctx.fill();
  }
  const waterRipple = finalizeColorTex(waterC, 4, 3, aniso);

  // 11. Hunter Cross-Hatched Paddle Tail Texture
  const [tailC, tlctx] = makeCanvas(256, 256);
  tlctx.fillStyle = '#5c3720';
  tlctx.fillRect(0, 0, 256, 256);
  tlctx.strokeStyle = 'rgba(38, 20, 10, 0.55)';
  tlctx.lineWidth = 4;
  for (let i = -256; i < 512; i += 24) {
    tlctx.beginPath();
    tlctx.moveTo(i, 0);
    tlctx.lineTo(i + 256, 256);
    tlctx.stroke();
    tlctx.beginPath();
    tlctx.moveTo(i + 256, 0);
    tlctx.lineTo(i, 256);
    tlctx.stroke();
  }
  const hunterTail = finalizeColorTex(tailC, 1, 1, aniso);

  // 12. Stone Totem Relief Texture (Level 2 Cave Unlock)
  const [totemC, ttctx] = makeCanvas(256, 256);
  ttctx.fillStyle = '#475569';
  ttctx.fillRect(0, 0, 256, 256);
  ttctx.strokeStyle = '#38bdf8';
  ttctx.lineWidth = 10;
  ttctx.beginPath();
  ttctx.arc(128, 128, 98, 0, Math.PI * 2);
  ttctx.stroke();
  ttctx.strokeStyle = '#fbbf24';
  ttctx.lineWidth = 6;
  ttctx.strokeRect(84, 84, 88, 88);
  const totemRelief = finalizeColorTex(totemC, 1, 1, aniso);

  // 13. Icy Cavern Floor Stone with Frost & Crystal Veins (Level 3)
  const [cavC, cctx] = makeCanvas(512, 512);
  cctx.fillStyle = '#242e3e';
  cctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 180; i++) {
    const cx = (i * 83) % 512;
    const cy = (i * 139) % 512;
    cctx.fillStyle = i % 3 === 0 ? 'rgba(125, 211, 252, 0.14)' : 'rgba(51, 65, 85, 0.45)';
    cctx.beginPath();
    cctx.ellipse(cx, cy, 18 + (i % 24), 10 + (i % 14), (i % 5) * 0.4, 0, Math.PI * 2);
    cctx.fill();
  }
  cctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
  cctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    cctx.beginPath();
    cctx.moveTo((i * 41) % 512, 0);
    cctx.lineTo(((i * 97) + 140) % 512, 512);
    cctx.stroke();
  }
  const cavernStone = finalizeColorTex(cavC, 6, 7, aniso);

  // 14. Luna Teal & Gold Explorer Scarf
  const [lsC, lsctx] = makeCanvas(256, 256);
  lsctx.fillStyle = '#1f7a8c';
  lsctx.fillRect(0, 0, 256, 256);
  lsctx.strokeStyle = '#e6b84c';
  lsctx.lineWidth = 8;
  for (let i = -256; i < 512; i += 48) {
    lsctx.beginPath();
    lsctx.moveTo(i, 0);
    lsctx.lineTo(i + 256, 256);
    lsctx.stroke();
  }
  const lunaScarf = finalizeColorTex(lsC, 1, 1, aniso);

  // 15. Ornate Bronze Door Relief
  const [bdC, bdctx] = makeCanvas(256, 256);
  bdctx.fillStyle = '#6b4423';
  bdctx.fillRect(0, 0, 256, 256);
  bdctx.strokeStyle = '#d99b38';
  bdctx.lineWidth = 10;
  bdctx.strokeRect(14, 14, 228, 228);
  bdctx.beginPath();
  bdctx.arc(128, 114, 58, 0, Math.PI * 2);
  bdctx.stroke();
  bdctx.fillStyle = '#38bdf8';
  bdctx.beginPath();
  bdctx.arc(128, 114, 20, 0, Math.PI * 2);
  bdctx.fill();
  bdctx.fillStyle = '#1e140a';
  bdctx.beginPath();
  bdctx.arc(128, 178, 16, 0, Math.PI * 2);
  bdctx.fill();
  bdctx.fillRect(118, 178, 20, 34);
  const bronzeDoorRelief = finalizeColorTex(bdC, 1, 1, aniso);

  // 16. Lula Emerald & Blossom Apron/Scarf Ribbon
  const [lrC, lrctx] = makeCanvas(256, 256);
  lrctx.fillStyle = '#10b981';
  lrctx.fillRect(0, 0, 256, 256);
  lrctx.fillStyle = '#d1fae5';
  for (let y = 24; y < 256; y += 56) {
    for (let x = 24; x < 256; x += 56) {
      lrctx.beginPath();
      lrctx.arc(x, y, 7, 0, Math.PI * 2);
      lrctx.fill();
    }
  }
  const lulaRibbon = finalizeColorTex(lrC, 1, 1, aniso);

  // 17. Arco de Flores Mágicas Emblem Relief
  const [faC, factx] = makeCanvas(256, 256);
  factx.fillStyle = '#2d4a22';
  factx.fillRect(0, 0, 256, 256);
  factx.strokeStyle = '#fde047';
  factx.lineWidth = 10;
  factx.beginPath();
  factx.arc(128, 128, 96, 0, Math.PI * 2);
  factx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    factx.fillStyle = i % 2 === 0 ? '#f472b6' : '#fbbf24';
    factx.beginPath();
    factx.arc(128 + Math.cos(a) * 64, 128 + Math.sin(a) * 64, 15, 0, Math.PI * 2);
    factx.fill();
  }
  factx.fillStyle = '#34d399';
  factx.beginPath();
  factx.arc(128, 128, 28, 0, Math.PI * 2);
  factx.fill();
  const flowerArchRelief = finalizeColorTex(faC, 1, 1, aniso);

  return {
    stoneFloor,
    stoneBump,
    woodGrain,
    forestGrass,
    maxBandana,
    maxBackpackPaw,
    nalaBandana,
    contactShadow,
    plaqueC,
    plaqueD,
    plaqueU,
    gateRelief,
    waterRipple,
    hunterTail,
    totemRelief,
    cavernStone,
    lunaScarf,
    bronzeDoorRelief,
    lulaRibbon,
    flowerArchRelief,
  };
}
