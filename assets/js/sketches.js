// Conceptual sketches, played on demand. No animation runs while reading.
function add(svg, tag, attrs) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  svg.append(el);
  return el;
}

const sea = "var(--sea)", rust = "var(--rust)";

function drift(svg) {
  const particles = [];
  for (let i = 0; i < 54; i++) {
    const radius = Math.sqrt((i + 0.5) / 54), angle = i * 2.39996;
    const u = radius * Math.cos(angle), v = radius * Math.sin(angle);
    const side = i % 2 ? 1 : -1;
    const x = 26 + u * 21, y = 52 + v * 32;
    const endX = 133 + u * 25 + side * 6, endY = 53 + side * 25 + v * 17;
    const path = add(svg, "path", {
      d: `M${x} ${y} C65 ${y + 15*u} 80 ${54 + side*23} ${endX} ${endY}`,
      fill: "none", stroke: sea, "stroke-width": 0.75, opacity: 0.16
    });
    add(svg, "circle", {cx: x, cy: y, r: 1.3, fill: sea, opacity: 0.25});
    particles.push({path, length: path.getTotalLength()});
  }
  particles.forEach((p, i) => {
    p.dot = add(svg, "circle", {r: i % 9 ? 1.85 : 2.5, fill: i % 9 ? sea : rust});
  });
  return t => particles.forEach(({path, length, dot}, i) => {
    const pos = path.getPointAtLength(length * Math.min(1, t * (1.25 - i % 7 * 0.04)));
    dot.setAttribute("cx", pos.x);
    dot.setAttribute("cy", pos.y);
  });
}

function graph(svg) {
  const coords = [
    [10,60],[30,48],[30,24],[52,12],[73,24],[73,48],[52,60],[94,60],[115,48],[115,24],
    [136,12],[157,25],[157,49],[136,61],[94,84],[73,96],[52,84],[136,85],[156,96],[10,12]
  ];
  const wires = [
    [0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,1],[5,7],[7,8],[8,9],[9,10],
    [10,11],[11,12],[12,13],[13,8],[7,14],[14,15],[15,16],[16,6],[13,17],[17,18],[2,19]
  ];
  const edges = wires.map(() => add(svg, "line", {stroke: sea, "stroke-width": 1.5}));
  const nodes = coords.map((_, i) => add(svg, "circle", {
    r: i % 6 === 1 ? 4.7 : 3.7, stroke: i % 6 === 1 ? rust : sea, "stroke-width": 1.6,
    fill: i % 6 === 1 ? rust : i % 3 ? "var(--theme)" : sea
  }));
  return t => {
    const points = coords.map(([x,y], i) => [
      x*t + (12 + i*59 % 147)*(1-t), y*t + (10 + i*43 % 87)*(1-t)
    ]);
    nodes.forEach((node, i) => {
      node.setAttribute("cx", points[i][0]);
      node.setAttribute("cy", points[i][1]);
    });
    edges.forEach((edge, i) => {
      const [from, to] = wires[i], p = points[from], q = points[to];
      const s = Math.max(0, Math.min(1, (t - 0.12 - 0.025*i)*3.1));
      edge.setAttribute("x1", p[0]);
      edge.setAttribute("y1", p[1]);
      edge.setAttribute("x2", p[0] + s*(q[0]-p[0]));
      edge.setAttribute("y2", p[1] + s*(q[1]-p[1]));
      edge.setAttribute("opacity", 0.76*s);
    });
  };
}

const sketches = {drift, graph};
const buttons = document.querySelectorAll("[data-sketch]");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
for (const button of buttons) {
  const draw = sketches[button.dataset.sketch](button.querySelector("svg"));
  let frame, initial = false;
  draw(1);
  button.addEventListener("click", () => {
    cancelAnimationFrame(frame);
    if (reducedMotion.matches) {
      initial = !initial;
      draw(initial ? 0 : 1);
      return;
    }
    const start = performance.now();
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - start) / 1250));
      draw(t*t*(3-2*t));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  });
}
