export function drawCircuitCanvas(canvas, { placed, voltage, resistance, isShort, current }) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  ctx.strokeStyle = isShort ? "#fb7185" : "rgba(255,255,255,0.85)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(60, 60);
  ctx.lineTo(W - 60, 60);
  ctx.lineTo(W - 60, H - 60);
  ctx.lineTo(60, H - 60);
  ctx.closePath();
  ctx.stroke();

  const bx = 60;
  const by = H / 2;
  ctx.strokeStyle = "#34d399";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(bx - 12, by - 14);
  ctx.lineTo(bx - 12, by + 14);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 12, by - 8);
  ctx.lineTo(bx + 12, by + 8);
  ctx.stroke();
  ctx.fillStyle = "#34d399";
  ctx.font = "bold 12px Manrope, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`${voltage}V`, bx, by + 30);

  const rx = W / 2;
  const ry = 60;
  ctx.fillStyle = "#111114";
  ctx.fillRect(rx - 26, ry - 11, 52, 22);
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 2;
  ctx.strokeRect(rx - 26, ry - 11, 52, 22);
  ctx.fillStyle = "#fbbf24";
  ctx.fillText(`${resistance}Ω`, rx, ry + 32);

  if (!isShort) {
    ctx.fillStyle = "#f5f5f7";
    ctx.fillText(`I = ${current.toFixed(3)}A`, W - 64, H / 2);
  }

  placed.forEach((comp, i) => {
    const cx2 = 120 + (i % 4) * 80;
    const cy2 = 120 + Math.floor(i / 4) * 56;
    ctx.fillStyle = comp.color + "22";
    ctx.strokeStyle = comp.color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx2 - 22, cy2 - 15, 44, 30, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = comp.color;
    ctx.fillText(comp.symbol, cx2, cy2 + 5);
  });
}
