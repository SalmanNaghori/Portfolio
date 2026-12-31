/* Real-world halftone 3D globe powered by public-domain Natural Earth land-110m bitmask (240x120). */
(() => {
  'use strict';
  const canvas = document.querySelector('#globe-canvas');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const size = 340;
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  ctx.scale(dpr, dpr);

  const W = 240, H = 120;
  const bin = atob('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAfwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj/z////3EAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/++f///w8AAPADgAEAAOADAAAAAAAAAAAAAAAg3N4f/v///wcAAB8AAAAAAAA4AAAAAAAAAAAAAAADAOAH/P///wcAAA4AAAAAAAAwAAAAAAAAAAAAAAC8cQwBAP///wcAAAAAAIAHAMD/DwDwAAAAAAAAAOAAAAAAAPz//wMAAAAAAGAAAPz/AQAAAAAAAAAAAOBdc/MDAPj//wEAAAAAABjAwP///z9gAAAAA4AAAED8A/P/AOD//////////zjg/v///z//HwAAAPj/A0/8X4PwB/D//wAAAOA/AADh/v///////wM+/P///////////////////wMAnBMgAgAAAAAAAAAAyP///////////////////wEAOAAAAQAAAAAAAAAA5////////////////////8CBBwAAAAAAAAAAAAAAAOD//////88GH8AfAAwAwJ////////////////9/APz//////wNxDIAPAAAA8M///////////////98/APzf/////wHwAwAGAAAA+M///////////////+ADAPAB+P///wHwMwAAAAAA8A//////////////ZBgAAIACgP///wPgfwAAAAAQAAf///////////8fAA4AACAAAP///z/gfwAAAAAwYMf///////////8PAB8AAAQAAP7////5/wMAAABoQOj///////////8DAA8AAAAAgPz////5/wcAAADs+P////////////9/AAcAAAAAAPj////7/wMAAADg+f////////////9/AAEAAAAAAPj/////zwAAAAAw/v////////////+/AAAAAAAAAPD/////Gw4AAACg//////////////8fAAAAAAAAAOD/////HxAAAADA//////////////8fAAAAAAAAAOD//////wAAAACA//9P/vj///////8PAAAAAAAAAOD/////EwAAAACA//wHfPz////////HAAAAAAAAAOD/////AQAAAAD8g/EH8Pj////////gAAAAAAAAAOD/////AAAAAAD8Aebn+fH//////z8AAAAAAAAAAOD///9/AAAAAAD8AGT8//H//////xpgAAAAAAAAAMD///8/AAAAAAD8AMT8//H/////fzggAAAAAAAAAID///8fAAAAAABwdAD8/////////zE4AAAAAAAAAID///8fAAAAAACwfwBD/////////zA/AAAAAAAAAAD+//8PAAAAAAD4fwAA/////////wAHAAAAAAAAAAD8//8DAAAAAAD8/2OA/////////4EAAAAAAAAAAADo//8DAAAAAAD8/+///////////wEAAAAAAAAAAADo/wkCAAAAAAD+//////z//////wEAAAAAAAAAAADYfwACAAAAAID///8///n//////wEAAAAAAAAAAACgfwAWAAAAAMD///9//+H//////wAAAAAAAAAAAAAgfwAAAAAAAMD///9//jPg////fwAAAAAAAAAAAAAAfgAAAAAAAOD//////H/A////PwEAAAAAAAAAAAAAfAAIAAAAAOD//////f/A/+f/BwAAAAAAAAAAAAAAfDBwAAAAAOD/////+X8A/sN/AAAAAAAAAAAAAAAA+DgAAwAAAOD/////+T8A/oB/AwAAAAAAAAAAAAAA4B8AAAAAAOD/////8x8AfoB/AAMAAAAAAAAAAAAAgPwAAAAAAOD/////8wcAPoD+AAEAAAAAAAAAAAAAAPgBAAAAAOD/////7wEAHAD+AQEAAAAAAAAAAAAAAMAAAAAAAOD/////PwAAHAD8AQQAAAAAAAAAAAAAAICAAgAAAMD/////HwMAGADgAAoAAAAAAAAAAAAAAADBfgAAAID//////wMAGABAAAAAAAAAAAAAAAAAAADy/wAAAID//////wEAIAAGAAwAAAAAAAAAAAAAAADw/wEAAAD//////wEAIAAIAAgAAAAAAAAAAAAAAADw/x8AAAD8+P///wAAAAAZYAAAAAAAAAAAAAAAAADg/z8AAAAAwP///wAAAAAbMAAAAAAAAAAAAAAAAADw/z8AAAAAwP//fwAAAAAWfAAAAAAAAAAAAAAAAAD4/38AAAAAwP//HwAAAAAcficAAAAAAAAAAAAAAAD8//8BAAAAwP//DwAAAAAYPiABAAAAAAAAAAAAAAD8//8DAAAAwP//BwAAAAA4vgEaAAAAAAAAAAAAAAD8//8/AAAAgP//BwAAAABwEBL+AAAAAAAAAAAAAAD8////AAAAAP//AwAAAABgAADwAQAAAAAAAAAAAAD8////AQAAAP//AwAAAADABADyAwEAAAAAAAAAAAD4////AQAAAP7/AwAAAAAAHADwBgQAAAAAAAAAAADw////AAAAAP7/BwAAAAAAAAQADAAAAAAAAAAAAADw//9/AAAAAP7/BwAAAAAAAAAAAAAAAAAAAAAAAADg//9/AAAAAP7/BwAAAAAAAICHAAAAAAAAAAAAAADg//8/AAAAAP//BwEAAAAAANDHAAAAAAAAAAAAAADA//8/AAAAAP//hwMAAAAAAPjHAQAAAAAAAAAAAAAA//8/AAAAAP//4QEAAAAAAPzfAQAAAAAAAAAAAAAA/v8/AAAAAP//4AEAAAAAAP7/AwAAAAAAAAAAAAAA/v8fAAAAAP5/wAAAAAAAgP//ByAAAAAAAAAAAAAA/v8fAAAAAP7/4AAAAAAA4P//D0AAAAAAAAAAAAAA/v8HAAAAAPz/4AAAAAAA8P//HwAAAAAAAAAAAAAA/v8AAAAAAPx/YAAAAAAA8P//PwAAAAAAAAAAAAAA/v8AAAAAAPw/AAAAAAAA8P//PwAAAAAAAAAAAAAA/v8AAAAAAPw/AAAAAAAA8P//PwAAAAAAAAAAAAAA/38AAAAAAPgfAAAAAAAA4P//PwAAAAAAAAAAAAAA/z8AAAAAAPAPAAAAAAAA4P//PwAAAAAAAAAAAAAA/x8AAAAAAPAHAAAAAAAA4B/+PwAAAAAAAAAAAAAA/w8AAAAAAPABAAAAAAAA4Af0HwAAAAAAAAAAAAAA/wMAAAAAAAAAAAAAAAAAAADwDwAIAAAAAAAAAACA/wMAAAAAAAAAAAAAAAAAAADgDwAQAAAAAAAAAACA/wEAAAAAAAAAAAAAAAAAAADAAgBwAAAAAAAAAACAfwAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAACAHwAAAAAAAAAAAAAAAAAAAAAABgAQAAAAAAAAAACAHwAAAAAAAAAAAAAAAAAAAAAABgAMAAAAAAAAAADADwAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAADABwAAAAAAAAAAAAAAAAAAAAAAAIADAAAAAAAAAADADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAgwEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAAAADwAAAR4Pv4HAAAAAAAAAAAAAAAACAAAAAAAAAAA4P8/4P//////BwAAAAAAAAAAAAAAPwAAAAAAAADg//8//P///////wMAAAAAAAAAAACAewAAAADI/v////8///////////8BAAAAAAAAABAAeAAAAID///////////////////8DAAAAAAAe4P//fwAAAMD//////////////////38AAADA////////BwAAAPz//////////////////x8AAEDz//////8/AAAA8P///////////////////x8AABj///////8PAIAH/////////////////////38AAADA//////8/gPAD4P///////////////////wcAAAD+////////P4Dx/////////////////////w8AAAD8//////////////////////////////////8AAPz/AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
  const mask = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) mask[i] = bin.charCodeAt(i);
  const isLand = (lonDeg, latDeg) => {
    const col = Math.floor(((lonDeg + 180) / 360) * W) % W;
    const row = Math.min(H - 1, Math.max(0, Math.floor(((90 - latDeg) / 180) * H)));
    const bit = row * W + (col < 0 ? col + W : col);
    return (mask[bit >> 3] & (1 << (bit & 7))) !== 0;
  };

  // Precompute real-world land dots in unit sphere coordinates (x=right, y=up, z=out of screen at lon=0,lat=0)
  const toVec = (lonDeg, latDeg) => {
    const lon = (lonDeg * Math.PI) / 180;
    const lat = (latDeg * Math.PI) / 180;
    const c = Math.cos(lat);
    return { x: c * Math.sin(lon), y: Math.sin(lat), z: c * Math.cos(lon) };
  };

  const landDots = [];
  const latSteps = 72;
  for (let li = 1; li < latSteps; li += 1) {
    const lat = -86 + (li / latSteps) * 172;
    const cosPhi = Math.cos((lat * Math.PI) / 180);
    const lonSteps = Math.max(12, Math.round(cosPhi * 168));
    for (let lj = 0; lj < lonSteps; lj += 1) {
      const lon = -180 + (lj / lonSteps) * 360;
      if (isLand(lon, lat)) landDots.push(toVec(lon, lat));
    }
  }

  // Pin exactly on Ahmedabad, Gujarat, India (23.02° N, 72.57° E)
  const pinLon = 72.57;
  const pinLat = 23.02;
  const pin = toVec(pinLon, pinLat);

  // Initial rotation puts Ahmedabad front-and-center
  let rotY = -(pinLon * Math.PI) / 180;
  let rotX = (pinLat * Math.PI) / 180 * 0.85;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let velY = 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cx = size / 2;
  const cy = size / 2;
  const R = 152;

  const project = (pt) => {
    // Rotate around Y axis (longitude)
    const cy1 = Math.cos(rotY), sy1 = Math.sin(rotY);
    const x1 = pt.x * cy1 + pt.z * sy1;
    const z1 = -pt.x * sy1 + pt.z * cy1;
    // Rotate around X axis (latitude tilt)
    const cx1 = Math.cos(rotX), sx1 = Math.sin(rotX);
    const y2 = pt.y * cx1 - z1 * sx1;
    const z2 = pt.y * sx1 + z1 * cx1;
    return { x: cx + x1 * R, y: cy - y2 * R, z: z2 };
  };

  const draw = () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    ctx.clearRect(0, 0, size, size);

    // Subtle dark sphere backing + soft atmospheric top glow
    const bg = ctx.createRadialGradient(cx, cy - R * 0.35, R * 0.08, cx, cy, R);
    if (isLight) {
      bg.addColorStop(0, 'rgba(14, 165, 233, 0.10)');
      bg.addColorStop(1, 'rgba(15, 23, 42, 0.03)');
    } else {
      bg.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
      bg.addColorStop(0.75, 'rgba(0, 0, 0, 0.25)');
      bg.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
    }
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = bg;
    ctx.fill();

    // Very soft upper-edge atmospheric rim
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw real world continent dots
    for (let i = 0; i < landDots.length; i += 1) {
      const p = project(landDots[i]);
      if (p.z < -0.04) continue;
      const depth = Math.max(0, p.z);
      const r = 0.65 + depth * 0.72;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fillStyle = isLight
        ? `rgba(15, 23, 42, ${(0.18 + depth * 0.65).toFixed(3)})`
        : `rgba(244, 244, 245, ${(0.16 + depth * 0.74).toFixed(3)})`;
      ctx.fill();
    }

    // Glowing pin for Ahmedabad, India
    const pPin = project(pin);
    if (pPin.z > -0.05) {
      const glow = ctx.createRadialGradient(pPin.x, pPin.y, 1, pPin.x, pPin.y, 18);
      glow.addColorStop(0, 'rgba(125, 211, 252, 0.95)');
      glow.addColorStop(0.5, 'rgba(56, 189, 248, 0.35)');
      glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.beginPath();
      ctx.arc(pPin.x, pPin.y, 18, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(pPin.x, pPin.y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#7dd3fc';
      ctx.fill();
      ctx.strokeStyle = isLight ? '#ffffff' : '#020617';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  };

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    rotY += dx * 0.008;
    rotX = Math.max(-1.05, Math.min(1.05, rotX + dy * 0.008));
    velY = dx * 0.0005;
    draw();
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  draw();
  if (!reduced) {
    const tick = () => {
      if (!dragging) {
        rotY += velY || 0.0008;
        velY *= 0.95;
      }
      draw();
      window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  }
})();

// Cursor-following Drag pill on the globe card
(() => {
  const card = document.querySelector('.bento-globe-card');
  const pill = document.querySelector('#globe-drag-pill');
  if (!card || !pill) return;
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    pill.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0) scale(1)`;
  }, { passive: true });
  card.addEventListener('pointerdown', () => card.classList.add('is-dragging'));
  window.addEventListener('pointerup', () => card.classList.remove('is-dragging'));
})();
