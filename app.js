(() => {
  "use strict";

  const STORAGE_KEY = "ar-old-photo-calibration-v1";

  const video = document.getElementById("camera");
  const stage = document.getElementById("stage");
  const photo = document.getElementById("photo");
  const handlesEl = document.getElementById("handles");
  const fileInput = document.getElementById("fileInput");
  const opacityInput = document.getElementById("opacity");
  const toggleCalibrateBtn = document.getElementById("toggleCalibrate");
  const resetBtn = document.getElementById("resetPoints");
  const saveBtn = document.getElementById("save");
  const loadBtn = document.getElementById("load");
  const zoomInBtn = document.getElementById("zoomIn");
  const zoomOutBtn = document.getElementById("zoomOut");
  const hint = document.getElementById("hint");

  let naturalW = 0;
  let naturalH = 0;
  let points = null; // [{x,y}, {x,y}, {x,y}, {x,y}] in stage pixel coords, order: TL, TR, BR, BL
  let handleEls = [];
  let cameraScale = 1;
  let currentFileName = null;

  // ---------- Camera ----------
  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      video.srcObject = stream;
    } catch (err) {
      hint.textContent = "Brak dostępu do kamery: " + err.message;
    }
  }

  function applyCameraZoom() {
    video.style.transform = `scale(${cameraScale})`;
  }

  zoomInBtn.addEventListener("click", () => {
    cameraScale = Math.min(cameraScale + 0.05, 3);
    applyCameraZoom();
  });
  zoomOutBtn.addEventListener("click", () => {
    cameraScale = Math.max(cameraScale - 0.05, 1);
    applyCameraZoom();
  });

  // ---------- Photo loading ----------
  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    currentFileName = file.name;
    const url = URL.createObjectURL(file);
    photo.onload = () => {
      naturalW = photo.naturalWidth;
      naturalH = photo.naturalHeight;
      const saved = tryLoadFromStorage(currentFileName);
      if (saved) {
        points = saved;
      } else {
        resetPointsToDefault();
      }
      buildHandles();
      updateTransform();
      hint.textContent = "Przeciągnij 4 rogi, aż zdjęcie idealnie nałoży się na widok kamery.";
    };
    photo.src = url;
  });

  function resetPointsToDefault() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const aspect = naturalW / naturalH;
    let w = vw * 0.7;
    let h = w / aspect;
    if (h > vh * 0.7) {
      h = vh * 0.7;
      w = h * aspect;
    }
    const cx = vw / 2;
    const cy = vh / 2;
    points = [
      { x: cx - w / 2, y: cy - h / 2 }, // TL
      { x: cx + w / 2, y: cy - h / 2 }, // TR
      { x: cx + w / 2, y: cy + h / 2 }, // BR
      { x: cx - w / 2, y: cy + h / 2 }, // BL
    ];
  }

  // ---------- Handles / dragging ----------
  function buildHandles() {
    handlesEl.innerHTML = "";
    handleEls = points.map((p, i) => {
      const el = document.createElement("div");
      el.className = "handle";
      el.textContent = String(i + 1);
      el.style.left = p.x + "px";
      el.style.top = p.y + "px";
      el.addEventListener("pointerdown", (ev) => startDrag(ev, i));
      handlesEl.appendChild(el);
      return el;
    });
  }

  function startDrag(ev, index) {
    ev.preventDefault();
    const el = handleEls[index];
    el.setPointerCapture(ev.pointerId);

    const onMove = (moveEv) => {
      points[index].x = moveEv.clientX;
      points[index].y = moveEv.clientY;
      el.style.left = points[index].x + "px";
      el.style.top = points[index].y + "px";
      updateTransform();
    };
    const onUp = () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp, { once: true });
  }

  // ---------- Homography: pixel-space image (0,0)-(W,0)-(W,H)-(0,H) -> arbitrary quad ----------
  function computeMatrix3d(w, h, pts) {
    const [p0, p1, p2, p3] = pts; // TL, TR, BR, BL
    const x0 = p0.x, y0 = p0.y;
    const x1 = p1.x, y1 = p1.y;
    const x2 = p2.x, y2 = p2.y;
    const x3 = p3.x, y3 = p3.y;

    const dx1 = x1 - x2, dx2 = x3 - x2;
    const dy1 = y1 - y2, dy2 = y3 - y2;
    const dx3 = x0 - x1 + x2 - x3;
    const dy3 = y0 - y1 + y2 - y3;

    const det = dx1 * dy2 - dx2 * dy1;

    let g, hh;
    if (Math.abs(det) < 1e-10) {
      g = 0;
      hh = 0;
    } else {
      const bigG = (dx3 * dy2 - dx2 * dy3) / det;
      const bigH = (dx1 * dy3 - dy1 * dx3) / det;
      g = bigG / w;
      hh = bigH / h;
    }

    const a = x1 * g + (x1 - x0) / w;
    const b = x3 * hh + (x3 - x0) / h;
    const c = x0;
    const d = y1 * g + (y1 - y0) / w;
    const e = y3 * hh + (y3 - y0) / h;
    const f = y0;

    // CSS matrix3d is column-major
    return [
      a, d, 0, g,
      b, e, 0, hh,
      0, 0, 1, 0,
      c, f, 0, 1,
    ];
  }

  function updateTransform() {
    if (!points || !naturalW || !naturalH) return;
    const m = computeMatrix3d(naturalW, naturalH, points);
    photo.style.transform = `matrix3d(${m.join(",")})`;
  }

  // ---------- Opacity ----------
  opacityInput.addEventListener("input", () => {
    photo.style.opacity = opacityInput.value;
  });
  photo.style.opacity = opacityInput.value;

  // ---------- Calibration mode toggle ----------
  let calibrating = true;
  function setCalibrating(on) {
    calibrating = on;
    document.body.classList.toggle("calibrating", on);
    toggleCalibrateBtn.classList.toggle("active", on);
  }
  toggleCalibrateBtn.addEventListener("click", () => setCalibrating(!calibrating));
  setCalibrating(true);

  // ---------- Reset ----------
  resetBtn.addEventListener("click", () => {
    if (!naturalW) return;
    resetPointsToDefault();
    buildHandles();
    updateTransform();
  });

  // ---------- Save / load ----------
  function allCalibrations() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  saveBtn.addEventListener("click", () => {
    if (!currentFileName || !points) return;
    const all = allCalibrations();
    all[currentFileName] = { points, opacity: opacityInput.value };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    hint.textContent = "Zapisano dopasowanie dla: " + currentFileName;
  });

  function tryLoadFromStorage(fileName) {
    const all = allCalibrations();
    const entry = all[fileName];
    if (!entry) return null;
    if (entry.opacity !== undefined) opacityInput.value = entry.opacity;
    photo.style.opacity = opacityInput.value;
    return entry.points;
  }

  loadBtn.addEventListener("click", () => {
    if (!currentFileName) return;
    const saved = tryLoadFromStorage(currentFileName);
    if (saved) {
      points = saved;
      buildHandles();
      updateTransform();
      hint.textContent = "Wczytano zapisane dopasowanie.";
    } else {
      hint.textContent = "Brak zapisanego dopasowania dla tego pliku.";
    }
  });

  window.addEventListener("resize", updateTransform);

  startCamera();
})();
