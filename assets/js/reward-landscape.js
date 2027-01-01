// A schematic reward surface with two peaks, independent of the paper figures.
const canvas = document.querySelector(".reward-landscape");
const ctx = canvas.getContext("2d");
const route = [[36, 123], [62, 101], [87, 85], [120, 80], [146, 68], [161, 43], [182, 31]];
const compact = matchMedia("(max-width: 720px)");
ctx.scale(3, 3);

function project(x, y) {
  const height = 94 * Math.exp(-3.8 * (x - .28) ** 2 - 3.2 * (y + .18) ** 2)
               + 58 * Math.exp(-6 * (x + .6) ** 2 - 5 * (y - .43) ** 2);
  return [146 + x * 96 - y * 51, 135 + y * 40 + x * 10 - height];
}

function drawLandscape() {
  const style = getComputedStyle(canvas);
  const paper = style.getPropertyValue("--theme");
  const ink = style.getPropertyValue("--sea");
  const accent = style.getPropertyValue("--rust");
  // Leave space between contours when the illustration sits next to the name.
  const steps = compact.matches ? 17 : 35;
  ctx.clearRect(0, 0, 300, 200);

  // Draw back to front. Each slice masks the lines behind its ridge.
  ctx.fillStyle = paper;
  ctx.strokeStyle = ink;
  ctx.lineWidth = compact.matches ? 1.55 : .65;
  for (let i = -steps; i <= steps; i++) {
    const y = i / steps;
    ctx.beginPath();
    for (let j = -80; j <= 80; j++) ctx.lineTo(...project(j / 80, y));
    ctx.globalAlpha = .18 + .59 * Math.cos(y * 1.36);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.lineTo(project(1, y)[0], 200);
    ctx.lineTo(project(-1, y)[0], 200);
    ctx.fill();
  }

  ctx.strokeStyle = accent;
  ctx.lineWidth = compact.matches ? 2 : 1.2;
  ctx.setLineDash(compact.matches ? [3, 5] : [2, 3]);
  ctx.beginPath();
  for (const point of route) ctx.lineTo(...point);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = accent;
  ctx.strokeStyle = paper;
  ctx.lineWidth = 1;
  route.forEach(([x, y], i) => {
    ctx.beginPath();
    const radius = i === route.length - 1 ? 4.6 : 2.5;
    ctx.arc(x, y, radius * (compact.matches ? 1.4 : 1), 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
  });
}

drawLandscape();
compact.addEventListener("change", drawLandscape);
new MutationObserver(drawLandscape).observe(document.body, { attributeFilter: ["class"] });
