export type FortuneCardData = {
  stickLabel: string; kanji: string; levelName: string; greeting: string; message: string;
  zodiac: string; number: string; mission: string; matchLabel: string; match: number; footer: string; url: string;
};

const W = 1080, H = 1920;

function wrap(ctx: CanvasRenderingContext2D, value: string, maxWidth: number): string[] {
  const words = /[぀-ヿ一-鿿]/.test(value) ? [...value] : value.split(/(\s+)/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const next = line + word;
    if (ctx.measureText(next).width > maxWidth && line.trim()) { lines.push(line.trim()); line = word.trimStart(); }
    else line = next;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

export async function renderFortuneCard(data: FortuneCardData): Promise<Blob> {
  if (document.fonts?.ready) await document.fonts.ready;
  const serif = getComputedStyle(document.documentElement).getPropertyValue('--serif').trim() || 'Georgia, serif';
  const sans = getComputedStyle(document.body).fontFamily || 'system-ui, sans-serif';
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#efe4f6'); bg.addColorStop(0.5, '#f8efe6'); bg.addColorStop(1, '#f6d9c6');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = i % 3 ? '#efb8c2' : '#c8b6e3';
    ctx.beginPath();
    ctx.ellipse((i * 263) % W, (i * 547) % H, 10, 16, i, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#b8453c';
  ctx.beginPath(); ctx.moveTo(250, 90); ctx.quadraticCurveTo(540, 135, 830, 90); ctx.lineTo(815, 135); ctx.quadraticCurveTo(540, 170, 265, 135); ctx.closePath(); ctx.fill();
  ctx.fillRect(320, 185, 440, 24); ctx.fillRect(340, 140, 36, 200); ctx.fillRect(704, 140, 36, 200);

  const content = (draw: boolean) => {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8c7b6b'; ctx.font = `600 30px ${sans}`;
    if (draw) ctx.fillText(`${data.stickLabel} · 御神籤 OMIKUJI`, W / 2, 400);
    if (draw) {
      ctx.save(); ctx.translate(W / 2, 570); ctx.rotate(-0.12);
      ctx.fillStyle = '#fff4ee'; ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b8453c'; ctx.lineWidth = 10; ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 132, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#b8453c';
      ctx.font = `700 ${data.kanji.length > 2 ? 84 : 120}px ${serif}`;
      ctx.textBaseline = 'middle'; ctx.fillText(data.kanji, 0, -12);
      let size = 28; do { ctx.font = `600 ${size}px ${sans}`; size -= 2; } while (ctx.measureText(data.levelName).width > 200 && size > 16);
      ctx.fillText(data.levelName, 0, 84);
      ctx.restore(); ctx.textBaseline = 'alphabetic';
    }
    const text = (value: string, y: number, width: number, lineHeight: number, maxLines: number) => {
      const lines = wrap(ctx, value, width).slice(0, maxLines);
      if (draw) lines.forEach((line, i) => ctx.fillText(line, W / 2, y + i * lineHeight));
      return y + lines.length * lineHeight;
    };
    ctx.fillStyle = '#3f3027'; ctx.font = `500 58px ${serif}`;
    let y = text(data.greeting, 810, 760, 68, 2);
    ctx.fillStyle = '#5f4f42'; ctx.font = `400 34px ${sans}`;
    y = text(data.message, y + 20, 740, 48, 4);
    if (draw) { ctx.fillStyle = '#e2d3bd'; ctx.fillRect(190, y + 10, 700, 2); }
    ctx.fillStyle = '#8e3030'; ctx.font = `600 38px ${sans}`;
    y = text(data.zodiac, y + 80, 760, 50, 1);
    y = text(data.number, y + 4, 760, 50, 2);
    ctx.font = `500 32px ${sans}`;
    const missionLines = wrap(ctx, data.mission, 640).slice(0, 3);
    const boxTop = y + 10, boxHeight = 60 + missionLines.length * 46;
    if (draw) {
      ctx.fillStyle = '#f3ecf8'; ctx.fillRect(180, boxTop, 720, boxHeight);
      ctx.fillStyle = '#8b7caa'; ctx.fillRect(180, boxTop, 10, boxHeight);
      ctx.fillStyle = '#3f3027';
      missionLines.forEach((line, i) => ctx.fillText(line, W / 2 + 5, boxTop + 62 + i * 46));
    }
    const meter = boxTop + boxHeight + 70;
    if (draw) {
      ctx.fillStyle = '#8c7b6b'; ctx.font = `600 28px ${sans}`;
      ctx.fillText(data.matchLabel, W / 2, meter);
      ctx.fillStyle = '#eadfcf'; ctx.fillRect(240, meter + 26, 600, 22);
      const bar = ctx.createLinearGradient(240, 0, 840, 0);
      bar.addColorStop(0, '#efb8c2'); bar.addColorStop(0.5, '#b4a4d6'); bar.addColorStop(1, '#b8453c');
      ctx.fillStyle = bar; ctx.fillRect(240, meter + 26, 6 * data.match, 22);
      ctx.fillStyle = '#b8453c'; ctx.font = `600 64px ${serif}`;
      ctx.fillText(`${data.match}%`, W / 2, meter + 120);
    }
    return meter + 170;
  };

  const paperBottom = Math.min(1700, Math.max(1500, content(false)));
  ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = '#d8c4a7'; ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(110,72,51,.18)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
  ctx.fillRect(110, 330, 860, paperBottom - 330); ctx.shadowColor = 'transparent'; ctx.strokeRect(110, 330, 860, paperBottom - 330);
  ctx.fillStyle = '#9c4f50'; ctx.fillRect(95, 318, 890, 22); ctx.fillRect(95, paperBottom - 10, 890, 22);
  content(true);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#6e4833'; ctx.font = `500 40px ${serif}`;
  ctx.fillText(data.footer, W / 2, paperBottom + 100);
  ctx.fillStyle = '#8c7b6b'; ctx.font = `400 28px ${sans}`;
  ctx.fillText(data.url.replace(/^https?:\/\//, ''), W / 2, paperBottom + 150);

  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Canvas export failed')), 'image/png'));
}
