// The player character: a lighthouse relief worker in an oilskin coat, drawn by canvas
// primitives. Drawn with a simple two-frame walk cycle driven by world.steps, and a facing
// direction. No images, all vector, deterministic.
export function drawActor(ctx, x, groundY, facing, steps, busy) {
  const bob = busy || (steps % 30 < 15) ? 0 : 1;
  const legSwing = busy ? 0 : Math.sin(steps * 0.35) * 6;
  const y = groundY + bob;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);

  // boots
  ctx.fillStyle = '#241d16';
  ctx.fillRect(-14 + legSwing, -10, 14, 10);
  ctx.fillRect(2 - legSwing, -10, 14, 10);
  // legs
  ctx.fillStyle = '#31435c';
  ctx.fillRect(-12 + legSwing * 0.6, -34, 10, 26);
  ctx.fillRect(2 - legSwing * 0.6, -34, 10, 26);
  // oilskin coat
  ctx.fillStyle = '#c9a13a';
  ctx.beginPath();
  ctx.moveTo(-16, -78);
  ctx.lineTo(16, -78);
  ctx.lineTo(20, -32);
  ctx.lineTo(-20, -32);
  ctx.closePath();
  ctx.fill();
  // coat shadow line
  ctx.fillStyle = '#a98430';
  ctx.fillRect(6, -74, 4, 40);
  // scarf
  ctx.fillStyle = '#7fd1c0';
  ctx.fillRect(-10, -80, 20, 8);
  // head
  ctx.fillStyle = '#d8a878';
  ctx.beginPath();
  ctx.arc(0, -92, 13, 0, Math.PI * 2);
  ctx.fill();
  // sou'wester hat
  ctx.fillStyle = '#e8e3d5';
  ctx.beginPath();
  ctx.moveTo(-18, -96);
  ctx.quadraticCurveTo(0, -114, 18, -96);
  ctx.quadraticCurveTo(0, -102, -18, -96);
  ctx.closePath();
  ctx.fill();
  // eye
  ctx.fillStyle = '#22262e';
  ctx.fillRect(5, -95, 3, 3);

  // arm holding the highlighted item
  ctx.fillStyle = '#c9a13a';
  ctx.fillRect(14, -72, 8, 26);
  if (busy) {
    ctx.fillStyle = '#7fd1c0';
    ctx.beginPath();
    ctx.arc(24, -46, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
