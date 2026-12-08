function setup() {
  const canvas = createCanvas(windowWidth, windowHeight);
  installMissuseTouch(canvas.elt);
  pixelDensity(1);

  textFont("Special Elite");
  textSize(16);
  textLeading(28);

  SketchManager.setMode("videoText");
}

function draw() {
  SketchManager.update();
}

function mousePressed(event) {
  if (missuseTouchActive || Date.now() < missuseIgnoreMouseUntil ||
      (event && (event.type === "touchstart" || event.sourceCapabilities?.firesTouchEvents))) return;
  SketchManager.mousePressed();
}

function keyPressed() {
  SketchManager.keyPressed(key);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);

  if (SketchManager.current && SketchManager.current.onResize) {
    SketchManager.current.onResize();
  }
}

// Embedded browsers may restrict session storage. Reading must still work.
function readMissusePosition() {
  try { return sessionStorage.getItem("missuse-position"); }
  catch (_) { return 0; }
}
function saveMissusePosition(value) {
  try { sessionStorage.setItem("missuse-position", String(value)); }
  catch (_) { /* The reader still works without saved position. */ }
}

// Touch navigation is scoped to this canvas, not the surrounding portfolio.
let missuseTouchActive = false;
let missuseIgnoreMouseUntil = 0;
function installMissuseTouch(canvas) {
  let gesture = null;
  const threshold = 12;
  const pageThreshold = 48;
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));

  canvas.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) { gesture = null; return; }
    const sketch = SketchManager.current;
    if (!sketch) return;
    const t = event.changedTouches[0];
    gesture = { id: t.identifier, x: t.clientX, y: t.clientY,
      lastY: t.clientY, axis: null, edgeTravel: 0, sketch,
      blocked: transitioning };
    missuseTouchActive = true;
    missuseIgnoreMouseUntil = Date.now() + 700;
    if (event.cancelable) event.preventDefault();
  }, { passive: false });

  canvas.addEventListener("touchmove", event => {
    if (event.cancelable) event.preventDefault();
    if (!gesture || gesture.blocked || event.touches.length !== 1) return;
    const t = Array.from(event.touches).find(t => t.identifier === gesture.id);
    if (!t) return;
    const dx = gesture.x - t.clientX;
    const dy = gesture.y - t.clientY;
    if (!gesture.axis && Math.max(Math.abs(dx), Math.abs(dy)) >= threshold) {
      gesture.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y";
    }
    if (gesture.axis === "y" && !transitioning) {
      const sketch = gesture.sketch;
      const delta = gesture.lastY - t.clientY;
      const old = sketch.localScroll;
      sketch.localScroll = clamp(old + delta, 0, sketch.maxScroll);
      const remainder = delta - (sketch.localScroll - old);
      if (Math.abs(remainder) > 0.01) {
        if (Math.sign(remainder) !== Math.sign(gesture.edgeTravel)) gesture.edgeTravel = 0;
        gesture.edgeTravel += remainder;
      } else { gesture.edgeTravel = 0; }
    }
    if (gesture.axis) gesture.lastY = t.clientY;
  }, { passive: false });

  canvas.addEventListener("touchend", event => {
    if (event.cancelable) event.preventDefault();
    if (gesture) {
      const t = Array.from(event.changedTouches).find(t => t.identifier === gesture.id);
      if (!t) return;
      const dx = gesture.x - t.clientX;
      if (!gesture.blocked && !transitioning) {
        if (gesture.axis === "x" && Math.abs(dx) >= pageThreshold) {
          startParagraphTransition(gesture.sketch, Math.sign(dx), "x");
        } else if (gesture.axis === "y" && Math.abs(gesture.edgeTravel) >= pageThreshold) {
          startParagraphTransition(gesture.sketch, Math.sign(gesture.edgeTravel), "y");
        } else if (!gesture.axis && Math.abs(dx) < threshold && Math.abs(gesture.y - t.clientY) < threshold) {
          const rect = canvas.getBoundingClientRect();
          const x = (t.clientX - rect.left) * width / rect.width;
          const y = (t.clientY - rect.top) * height / rect.height;
          if (y > height - 62) {
            if (x > width * 0.57) startParagraphTransition(gesture.sketch, 1, "x");
            else if (x < width * 0.43) startParagraphTransition(gesture.sketch, -1, "x");
          }
        }
      }
    }
    gesture = null;
    missuseTouchActive = false;
    missuseIgnoreMouseUntil = Date.now() + 700;
  }, { passive: false });

  canvas.addEventListener("touchcancel", () => {
    gesture = null;
    missuseTouchActive = false;
    missuseIgnoreMouseUntil = Date.now() + 700;
  }, { passive: true });
}
