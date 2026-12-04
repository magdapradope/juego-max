import { resolveAssetUrl } from './assetUrl';
import type {
  LulaExpression,
  SimbaExpression,
} from './types';

export type PortraitMap = Record<string, string>;

function renderLulaPortrait(exp: LulaExpression): string {
  const size = 220;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Soft sunny meadow backdrop
  const bg = ctx.createRadialGradient(110, 98, 22, 110, 110, 128);
  bg.addColorStop(0, '#fff7ed');
  bg.addColorStop(1, '#fde6c4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle floral halo
  ctx.fillStyle = 'rgba(244, 114, 182, 0.16)';
  ctx.beginPath();
  ctx.arc(110, 118, 84, 0, Math.PI * 2);
  ctx.fill();

  // Tall rabbit ears (left tilted slightly when curiosa)
  const drawEar = (cx: number, cy: number, rot: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = '#e7c9a2';
    ctx.strokeStyle = '#9c6e44';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f8a5b8';
    ctx.beginPath();
    ctx.ellipse(0, 4, 9, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawEar(78, 56, exp === 'curiosa' ? -0.34 : -0.18);
  drawEar(142, 56, exp === 'preocupada' ? 0.34 : 0.18);

  // Emerald gardener neckerchief / apron collar
  ctx.fillStyle = '#10b981';
  ctx.strokeStyle = '#065f46';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(110, 198, 66, 36, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Flower pin on scarf
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(110, 184, 9, 0, Math.PI * 2);
  ctx.fill();

  // Round rabbit head + cream cheeks
  ctx.fillStyle = '#eed6b3';
  ctx.strokeStyle = '#9c6e44';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(110, 128, 56, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff8ee';
  ctx.beginPath();
  ctx.ellipse(110, 144, 42, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 114, 182, 0.35)';
  ctx.beginPath();
  ctx.ellipse(72, 138, 11, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(148, 138, 11, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyes
  const drawEye = (ex: number, ey: number) => {
    ctx.fillStyle = '#241409';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 9, exp === 'emocionada' ? 10.5 : 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 3, ey - 3, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + 3, ey + 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
  };
  drawEye(86, 120);
  drawEye(134, 120);

  // Eyebrows per expression
  ctx.strokeStyle = '#7c502c';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (exp === 'preocupada') {
    ctx.moveTo(74, 107);
    ctx.lineTo(95, 102);
    ctx.moveTo(125, 102);
    ctx.lineTo(146, 107);
  } else if (exp === 'curiosa') {
    ctx.moveTo(74, 104);
    ctx.lineTo(94, 98);
    ctx.moveTo(126, 105);
    ctx.lineTo(146, 105);
  } else {
    ctx.moveTo(75, 103);
    ctx.quadraticCurveTo(86, 98, 96, 103);
    ctx.moveTo(124, 103);
    ctx.quadraticCurveTo(134, 98, 145, 103);
  }
  ctx.stroke();

  // Cute pink rabbit nose
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.moveTo(103, 134);
  ctx.lineTo(117, 134);
  ctx.lineTo(110, 142);
  ctx.closePath();
  ctx.fill();

  // Mouth + buck-tooth smile
  ctx.strokeStyle = '#6b4226';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  if (exp === 'preocupada') {
    ctx.arc(110, 156, 8, Math.PI + 0.3, -0.3);
  } else if (exp === 'emocionada') {
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.arc(110, 147, 10, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(106, 147, 8, 4);
  } else {
    ctx.moveTo(100, 148);
    ctx.quadraticCurveTo(105, 155, 110, 148);
    ctx.quadraticCurveTo(115, 155, 120, 148);
  }
  ctx.stroke();

  if (exp === 'emocionada') {
    // Golden sparkles
    ctx.fillStyle = '#fbbf24';
    for (const [sx, sy] of [
      [34, 62],
      [186, 66],
      [182, 132],
    ]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return canvas.toDataURL('image/png');
}

function renderSimbaPortrait(exp: SimbaExpression): string {
  const size = 220;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Warm sunlit Great Oak workshop backdrop
  const bg = ctx.createRadialGradient(110, 98, 22, 110, 110, 128);
  bg.addColorStop(0, '#fff7e6');
  bg.addColorStop(1, '#f7d8a8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Fan of spiky brown hedgehog quills behind head
  ctx.fillStyle = '#5c3419';
  ctx.strokeStyle = '#3b1e0c';
  ctx.lineWidth = 2.5;
  for (let i = -5; i <= 5; i++) {
    const angle = -Math.PI / 2 + i * 0.25;
    ctx.save();
    ctx.translate(110 + Math.cos(angle) * 44, 118 + Math.sin(angle) * 44);
    ctx.rotate(angle + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(0, -34);
    ctx.lineTo(14, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Red carpenter neckerchief
  ctx.fillStyle = '#dc2626';
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(110, 198, 66, 36, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hedgehog ears
  for (const ex of [62, 158]) {
    ctx.fillStyle = '#d49a6a';
    ctx.strokeStyle = '#6b3e1e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ex, 106, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f4b59c';
    ctx.beginPath();
    ctx.arc(ex, 106, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Round warm tan head + cream muzzle
  ctx.fillStyle = '#d9a06c';
  ctx.strokeStyle = '#6b3e1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(110, 128, 54, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fce8cc';
  ctx.beginPath();
  ctx.ellipse(110, 142, 42, 28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Yellow-rimmed blue carpenter goggles perched on forehead
  for (const gx of [86, 134]) {
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(gx, 78, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const lens = ctx.createLinearGradient(gx - 12, 66, gx + 12, 90);
    lens.addColorStop(0, '#7dd3fc');
    lens.addColorStop(1, '#0284c7');
    ctx.fillStyle = lens;
    ctx.beginPath();
    ctx.arc(gx, 78, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(gx - 4, 73, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#78350f';
  ctx.fillRect(102, 74, 16, 6);

  // Expressive eyes
  for (const ex of [88, 132]) {
    ctx.fillStyle = '#241409';
    ctx.beginPath();
    ctx.ellipse(ex, 120, 8.5, exp === 'emocionado' ? 10 : 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 2.5, 117, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows
  ctx.strokeStyle = '#5c3419';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (exp === 'preocupado') {
    ctx.moveTo(75, 108);
    ctx.lineTo(96, 102);
    ctx.moveTo(124, 102);
    ctx.lineTo(145, 108);
  } else if (exp === 'explicando') {
    ctx.moveTo(76, 103);
    ctx.lineTo(96, 98);
    ctx.moveTo(124, 103);
    ctx.lineTo(144, 103);
  } else {
    ctx.moveTo(77, 104);
    ctx.quadraticCurveTo(88, 99, 97, 104);
    ctx.moveTo(123, 104);
    ctx.quadraticCurveTo(132, 99, 143, 104);
  }
  ctx.stroke();

  // Dark shiny hedgehog nose
  ctx.fillStyle = '#241208';
  ctx.beginPath();
  ctx.ellipse(110, 134, 9, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(107, 132, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  ctx.strokeStyle = '#5c3419';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  if (exp === 'preocupado') {
    ctx.arc(110, 155, 8, Math.PI + 0.35, -0.35);
    ctx.stroke();
  } else if (exp === 'emocionado') {
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.arc(110, 146, 12, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.arc(110, 144, 11, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  if (exp === 'emocionado') {
    ctx.fillStyle = '#34d399';
    for (const [sx, sy] of [
      [34, 60],
      [186, 62],
      [182, 134],
    ]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return canvas.toDataURL('image/png');
}

const STATIC_PORTRAITS: PortraitMap = {
  'max:hablando': resolveAssetUrl('/assets/portraits/max_hablando.jpg'),
  'max:feliz': resolveAssetUrl('/assets/portraits/max_feliz.jpg'),
  'max:sorpresa': resolveAssetUrl('/assets/portraits/max_sorpresa.jpg'),
  'max:pista': resolveAssetUrl('/assets/portraits/max_pista.jpg'),
  'nala:alegre': resolveAssetUrl('/assets/portraits/nala_alegre.jpg'),
  'nala:juguetona': resolveAssetUrl('/assets/portraits/nala_juguetona.jpg'),
  'nala:curiosa': resolveAssetUrl('/assets/portraits/nala_curiosa.jpg'),
  'nala:emocionada': resolveAssetUrl('/assets/portraits/nala_emocionada.jpg'),
  'hunter:alegre': resolveAssetUrl('/assets/portraits/hunter_alegre.jpg'),
  'hunter:sorprendido': resolveAssetUrl('/assets/portraits/hunter_sorprendido.jpg'),
  'hunter:guino': resolveAssetUrl('/assets/portraits/hunter_guino.jpg'),
  'hunter:riendo': resolveAssetUrl('/assets/portraits/hunter_riendo.jpg'),
  'hunter:neutral': resolveAssetUrl('/assets/portraits/hunter_neutral.jpg'),
  'hunter:pensativo': resolveAssetUrl('/assets/portraits/hunter_pensativo.jpg'),
  'luna:sabia': resolveAssetUrl('/assets/portraits/luna_sabia.jpg'),
  'luna:alegre': resolveAssetUrl('/assets/portraits/luna_alegre.jpg'),
  'luna:sorprendida': resolveAssetUrl('/assets/portraits/luna_sorprendida.jpg'),
  'luna:feliz': resolveAssetUrl('/assets/portraits/luna_feliz.jpg'),
};

let cachedPortraits: PortraitMap | null = null;

export function getInitialPortraits(): PortraitMap {
  if (cachedPortraits) return cachedPortraits;
  const map: PortraitMap = { ...STATIC_PORTRAITS };
  if (typeof document !== 'undefined') {
    (['alegre', 'curiosa', 'preocupada', 'emocionada'] as LulaExpression[]).forEach((exp) => {
      map[`lula:${exp}`] = renderLulaPortrait(exp);
    });
    (['alegre', 'explicando', 'preocupado', 'emocionado'] as SimbaExpression[]).forEach((exp) => {
      map[`simba:${exp}`] = renderSimbaPortrait(exp);
    });
    cachedPortraits = map;
  }
  return map;
}

export async function loadCharacterPortraits(
  onUpdate?: (portraits: PortraitMap) => void,
): Promise<PortraitMap> {
  const portraits = getInitialPortraits();
  if (onUpdate) {
    onUpdate(portraits);
  }
  return portraits;
}
