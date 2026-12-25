// Seamless 360° Interactive Turntable Anatomy Stage (64 virtual angles from 33 WebP frames, 100% offline)
(function () {
  function createTurntable360(container, callbacks) {
    const onSelectMuscle = callbacks.onSelectMuscle || function () {};
    const onAngleChange = callbacks.onAngleChange || function () {};

    const FRAME_COUNT = 33;      // f_00 (0° Front) .. f_32 (180° Back)
    const VIRTUAL_STEPS = 64;    // 0..32 normal, 33..63 mirrored -> seamless 360° loop!
    const frames = new Array(FRAME_COUNT);
    let loadedCount = 0;

    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 720;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.objectFit = "contain";
    canvas.style.display = "block";
    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";
    container.innerHTML = "";
    container.appendChild(canvas);

    const ctx = canvas.getContext("2d");

    // Preload all 33 frames
    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        loadedCount++;
        if (i === 0 || loadedCount === FRAME_COUNT) draw();
      };
      img.src = `./turntable/f_${String(i).padStart(2, "0")}.webp`;
      frames[i] = img;
    }

    // Rotation state (step in [0, 64), wraps seamlessly)
    let step = 4;        // Start at sleek ~22° slight diagonal athletic pose
    let targetStep = 4;
    let vel = 0;
    let isDragging = false;
    let lastX = 0, lastY = 0, totalMove = 0;
    let lastReportedDeg = -1;
    let rafId = null;

    function normStep(s) {
      return ((s % VIRTUAL_STEPS) + VIRTUAL_STEPS) % VIRTUAL_STEPS;
    }

    function stepToDeg(s) {
      return Math.round((normStep(s) / VIRTUAL_STEPS) * 360) % 360;
    }

    function draw() {
      const s = normStep(step);
      const idx = Math.round(s) % VIRTUAL_STEPS;
      const mirrored = idx > 32;
      const frameIdx = mirrored ? (VIRTUAL_STEPS - idx) : idx;
      const img = frames[frameIdx] && frames[frameIdx].complete && frames[frameIdx].naturalWidth
        ? frames[frameIdx]
        : frames[0];

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (img && img.complete && img.naturalWidth) {
        ctx.save();
        if (mirrored) {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      // Subtle glowing 360° orbital ring beneath feet
      ctx.save();
      ctx.strokeStyle = "rgba(212, 255, 0, 0.34)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 7]);
      ctx.beginPath();
      ctx.ellipse(240, 678, 152, 22, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating angle indicator dot on the orbital ring
      const rad = (normStep(step) / VIRTUAL_STEPS) * Math.PI * 2;
      const dotX = 240 + Math.sin(rad) * 152;
      const dotY = 678 + Math.cos(rad) * 22;
      ctx.setLineDash([]);
      ctx.fillStyle = "#d4ff00";
      ctx.shadowColor = "#d4ff00";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Angle-aware muscle hit detection in normalized [0..1] image coords
    function hitTestMuscle(nx, ny, deg) {
      // Outside figure horizontally/vertically
      if (ny < 0.16 || ny > 0.94 || nx < 0.12 || nx > 0.88) return null;

      const isFront = deg < 75 || deg > 285;
      const isBack = deg >= 105 && deg <= 255;
      const isSide = !isFront && !isBack;

      // Legs (front or back)
      if (ny >= 0.51) {
        const legSide = (deg >= 90 && deg <= 270) ? "back" : "front";
        return { group: "Bacak", legSide };
      }

      // Side profile view: center shoulder/arms are huge & easy to tap
      if (isSide) {
        if (ny >= 0.18 && ny <= 0.33 && nx >= 0.30 && nx <= 0.70) return { group: "Omuz" };
        if (ny > 0.33 && ny <= 0.48 && nx >= 0.32 && nx <= 0.68) {
          // Slight front vs rear bias on side view
          const lookingLeft = deg < 180;
          const frontSide = lookingLeft ? nx < 0.5 : nx > 0.5;
          return { group: frontSide ? "Biceps" : "Triceps" };
        }
        return { group: deg < 180 ? "Sırt" : "Göğüs" };
      }

      // Front or Back view
      const distCenter = Math.abs(nx - 0.5);

      // Shoulders (outer top caps)
      if (ny >= 0.19 && ny <= 0.31 && distCenter >= 0.13 && distCenter <= 0.34) {
        return { group: "Omuz" };
      }

      // Upper arms (Biceps front / Triceps back)
      if (ny > 0.29 && ny <= 0.46 && distCenter >= 0.17 && distCenter <= 0.38) {
        return { group: isBack ? "Triceps" : "Biceps" };
      }

      // Upper torso (Chest front / Back rear)
      if (ny >= 0.18 && ny <= 0.36 && distCenter < 0.18) {
        return { group: isBack ? "Sırt" : "Göğüs" };
      }

      // Mid torso (Abs front / Back rear)
      if (ny > 0.36 && ny < 0.51 && distCenter < 0.18) {
        return { group: isBack ? "Sırt" : "Karın" };
      }

      return null;
    }

    canvas.addEventListener("pointerdown", (e) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      totalMove = 0;
      vel = 0;
      canvas.style.cursor = "grabbing";
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      totalMove += Math.hypot(dx, dy);
      // Dragging right rotates body naturally
      const deltaStep = -dx * 0.14;
      targetStep += deltaStep;
      vel = deltaStep * 0.72;
    });

    function endDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      canvas.style.cursor = "grab";
      if (totalMove < 9 && e) {
        const rect = canvas.getBoundingClientRect();
        // Account for object-fit: contain letterboxing inside canvas element
        const imgAspect = 480 / 720;
        const boxAspect = rect.width / rect.height;
        let renderW = rect.width, renderH = rect.height, offX = 0, offY = 0;
        if (boxAspect > imgAspect) {
          renderW = rect.height * imgAspect;
          offX = (rect.width - renderW) / 2;
        } else {
          renderH = rect.width / imgAspect;
          offY = (rect.height - renderH) / 2;
        }
        const nx = (e.clientX - rect.left - offX) / renderW;
        const ny = (e.clientY - rect.top - offY) / renderH;
        const hit = hitTestMuscle(nx, ny, stepToDeg(step));
        if (hit) {
          onSelectMuscle(hit.group, hit.legSide || null);
        }
      }
    }

    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", () => { isDragging = false; canvas.style.cursor = "grab"; });

    function loop() {
      rafId = requestAnimationFrame(loop);
      if (!isDragging) {
        targetStep += vel;
        vel *= 0.90;
        if (Math.abs(vel) < 0.004) vel = 0;
      }
      const diff = targetStep - step;
      if (Math.abs(diff) > 0.005) {
        step += diff * 0.22;
        draw();
      }
      const deg = stepToDeg(step);
      if (deg !== lastReportedDeg) {
        lastReportedDeg = deg;
        onAngleChange(deg);
      }
    }
    loop();

    return {
      setState() {},
      snapToDeg(deg) {
        vel = 0;
        const curNorm = normStep(targetStep);
        const goalNorm = ((deg % 360) / 360) * VIRTUAL_STEPS;
        let delta = goalNorm - curNorm;
        if (delta > VIRTUAL_STEPS / 2) delta -= VIRTUAL_STEPS;
        if (delta < -VIRTUAL_STEPS / 2) delta += VIRTUAL_STEPS;
        targetStep += delta;
      },
      resize() { draw(); },
      destroy() { cancelAnimationFrame(rafId); }
    };
  }

  window.createTurntable360 = createTurntable360;
})();
