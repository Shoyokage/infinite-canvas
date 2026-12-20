// The popup, animation and extension icons share a single pose.
globalThis.drawSilk = function drawSilk(canvas, stride = 0, walk = 0, blink = 0, look = 0, reachOut = 0, down = 0, grounded = false) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(canvas.width / 128, 0, 0, canvas.height / 128, 0, 0);
  ctx.clearRect(0, 0, 128, 128);
  const ink = '#131316';
  const dot = (x, y, rx, ry, fill) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  };

  const bob = walk * 2.25 * Math.cos(stride * 2) - 2.6 * reachOut;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const phase = stride + (i + (side === 1 ? 1 : 0)) * Math.PI;
      const dx = walk * 3.5 * Math.cos(phase);
      const lift = walk * Math.max(0, Math.sin(phase));
      const reach = [48, 58, 55, 40][i];
      const knee = [17, 43, 66, 87][i];
      const toe = [37, 60, 85, 105][i];
      ctx.lineWidth = canvas.width <= 32 ? 9 : 7;
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.moveTo(64 + side * 21, 39 + i * 15 + bob);
      if(grounded && i >= 2){
        const x = 64 + side * (i === 2 ? 56 : 32) + dx;
        ctx.bezierCurveTo(64+side*40,57+i*5+bob,x-side*3,70+i*5-7*lift,x,108-11*lift);
      }else{
        const up = side===1 && i===0 ? reachOut*21 : 0;
        ctx.quadraticCurveTo(64 + side * (reach - 7) + dx, knee - 6 * lift - up*.28, 64 + side * reach + dx + up*.27, toe - 8 * lift - up);
      }
      ctx.stroke();
    }
  }
  const cy = 61 + bob;
  const shade = ctx.createRadialGradient(48, cy - 25, 3, 64, cy, 42);
  shade.addColorStop(0, '#36363a');
  shade.addColorStop(0.45, '#1d1d20');
  shade.addColorStop(1, '#0b0b0d');
  dot(64, cy, 39.5, 38, shade);
  if (canvas.width > 32) {
    // Stable wisps, so the silhouette doesn't shimmer from frame to frame.
    ctx.lineWidth = 1.45;
    ctx.strokeStyle = '#17171afa';
    ctx.beginPath();
    for (let i = 0; i < 164; i++) {
      const a = i * 2 * Math.PI / 164;
      const r = 40.2 + 1.6 * Math.sin(i * 47) + 1.4 * Math.cos(i * 12.87);
      ctx.moveTo(64 + 37 * Math.cos(a), cy + 36 * Math.sin(a));
      ctx.lineTo(64 + (r + 0.6) * Math.cos(a + 0.04), cy + (r - 1.2) * Math.sin(a + 0.04));
    }
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    const x = 64 + side * 13.8 + look*1.9;
    const h = 1 - 0.96 * blink;
    dot(x, cy + 3.8, 11.45, 14.15 * h, '#fff');
    if (blink < 0.6) {
      dot(x + 2.5 * look, cy + 5 + down*3, 6, 8 * h, '#151518');
      dot(x - 1.4 + 2.5 * look, cy + 2 + down*3, 2.15, 2.15 * h, '#fff');
    }
    if (canvas.width > 32) dot(64 + 24.4 * side, cy + 18.2, 4.2, 2.15, '#ffb6a8');
  }
  if (canvas.width > 32) {
    ctx.beginPath();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff';
    ctx.moveTo(60+look*2, cy + 20);
    ctx.quadraticCurveTo(64+look*2, cy + 24+reachOut*3, 68+look*2, cy + 20);
    ctx.stroke();
  }
};
