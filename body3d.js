// Interactive 360° Sculpted 3D Male Anatomy Stage (Three.js, 100% offline)
(function () {
  if (typeof THREE === "undefined") return;

  function createBody3D(container, callbacks) {
    const onSelectMuscle = callbacks.onSelectMuscle || function () {};
    const onAngleChange = callbacks.onAngleChange || function () {};

    const scene = new THREE.Scene();

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 460;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.15, 5.75);
    camera.lookAt(0, -0.05, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Sculptural 3-point dark studio lighting
    const hemi = new THREE.HemisphereLight(0xa8bbd8, 0x10131a, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xf4f7ff, 1.35);
    keyLight.position.set(2.8, 4.2, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9ec5ff, 1.15);
    rimLight.position.set(-3.2, 2.8, -3.8);
    scene.add(rimLight);

    const backFill = new THREE.DirectionalLight(0xdce6f7, 0.55);
    backFill.position.set(2.0, 1.2, -3.5);
    scene.add(backFill);

    const floorGlow = new THREE.PointLight(0xd4ff00, 0.35, 3.2);
    floorGlow.position.set(0, -1.65, 0.4);
    scene.add(floorGlow);

    // Root pivot rotated by finger drag
    const pivot = new THREE.Group();
    scene.add(pivot);

    // Materials
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x7e8796,
      roughness: 0.52,
      metalness: 0.14
    });

    const muscleGroups = ["Omuz", "Göğüs", "Sırt", "Biceps", "Triceps", "Karın", "Bacak"];
    const muscleMats = {};
    for (const g of muscleGroups) {
      muscleMats[g] = new THREE.MeshStandardMaterial({
        color: 0xa0aab9,
        roughness: 0.42,
        metalness: 0.16,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0
      });
    }

    const clickableMeshes = [];

    function addPart(geo, mat, pos, rot, scale, muscleGroup, meta) {
      const mesh = new THREE.Mesh(geo, mat);
      if (pos) mesh.position.set(pos[0], pos[1], pos[2]);
      if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
      if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
      if (muscleGroup) {
        mesh.userData.muscleGroup = muscleGroup;
        if (meta) Object.assign(mesh.userData, meta);
        clickableMeshes.push(mesh);
      }
      pivot.add(mesh);
      return mesh;
    }

    function addSym(geo, mat, pos, rot, scale, muscleGroup, meta) {
      addPart(geo, mat, [pos[0], pos[1], pos[2]], rot, scale, muscleGroup, meta);
      const r2 = rot ? [rot[0], -rot[1], -rot[2]] : null;
      addPart(geo, mat, [-pos[0], pos[1], pos[2]], r2, scale, muscleGroup, meta);
    }

    const sph = new THREE.SphereGeometry(1, 28, 22);
    const cap = new THREE.CapsuleGeometry(0.5, 1, 14, 24);

    // --- BASE ANATOMICAL SKELETON / CORE SILHOUETTE ---
    // Head & Jaw
    addPart(sph, baseMat, [0, 1.54, 0.01], null, [0.165, 0.215, 0.185]);
    addPart(sph, baseMat, [0, 1.40, 0.06], [0.15, 0, 0], [0.115, 0.095, 0.125]);
    // Neck
    addPart(cap, baseMat, [0, 1.25, -0.01], null, [0.22, 0.18, 0.22]);
    // Upper Ribcage Core
    addPart(sph, baseMat, [0, 0.80, -0.01], null, [0.37, 0.42, 0.225]);
    // Mid Torso / Waist Core
    addPart(sph, baseMat, [0, 0.34, -0.01], null, [0.295, 0.36, 0.19]);
    // Pelvis / Hips
    addPart(sph, baseMat, [0, -0.05, 0.0], null, [0.315, 0.24, 0.205]);

    // Forearms (slight athletic A-pose)
    addSym(cap, baseMat, [0.64, 0.22, 0.04], [0.06, 0, -0.22], [0.165, 0.44, 0.165]);
    // Hands
    addSym(sph, baseMat, [0.74, -0.08, 0.07], [0.1, 0, -0.18], [0.075, 0.115, 0.048]);
    // Elbows
    addSym(sph, baseMat, [0.55, 0.46, -0.01], null, [0.085, 0.085, 0.085]);
    // Knees
    addSym(sph, baseMat, [0.20, -0.84, 0.03], null, [0.105, 0.105, 0.105]);
    // Shins / Ankles
    addSym(cap, baseMat, [0.20, -1.24, 0.01], [0.02, 0, 0.02], [0.145, 0.50, 0.155]);
    // Feet
    addSym(sph, baseMat, [0.20, -1.61, 0.08], null, [0.095, 0.058, 0.18]);

    // --- CLICKABLE SCULPTED MUSCLE GROUPS ---

    // 1. OMUZ (3-Headed Sculpted Deltoids: Anterior, Lateral, Posterior)
    const mOmuz = muscleMats["Omuz"];
    // Lateral (side cap)
    addSym(sph, mOmuz, [0.475, 0.99, 0.0], [0, 0, -0.22], [0.155, 0.185, 0.155], "Omuz");
    // Anterior (front head)
    addSym(sph, mOmuz, [0.415, 0.98, 0.105], [0.12, 0.35, -0.15], [0.125, 0.155, 0.125], "Omuz");
    // Posterior (rear head)
    addSym(sph, mOmuz, [0.415, 0.99, -0.11], [-0.1, -0.35, -0.15], [0.125, 0.15, 0.125], "Omuz");

    // 2. GÖĞÜS (Sculpted Pectorals: Upper Clavicular + Lower Sternal)
    const mGogus = muscleMats["Göğüs"];
    addSym(sph, mGogus, [0.185, 0.90, 0.165], [0.12, -0.16, 0.08], [0.195, 0.155, 0.12], "Göğüs");
    addSym(sph, mGogus, [0.195, 1.00, 0.135], [-0.24, -0.18, 0.25], [0.165, 0.085, 0.095], "Göğüs");

    // 3. SIRT (Traps + Rhomboids + Wide Lats + Erectors)
    const mSirt = muscleMats["Sırt"];
    // Upper Traps (hood)
    addSym(sph, mSirt, [0.155, 1.15, -0.075], [0.25, 0, -0.58], [0.185, 0.125, 0.125], "Sırt");
    // Mid-Back / Rhomboids
    addSym(sph, mSirt, [0.135, 0.89, -0.185], [0.05, 0.18, 0.1], [0.155, 0.22, 0.11], "Sırt");
    // Wide Lats (V-taper wings)
    addSym(sph, mSirt, [0.275, 0.69, -0.115], [0.06, -0.25, -0.26], [0.175, 0.285, 0.135], "Sırt");
    // Lower Back / Erectors
    addSym(sph, mSirt, [0.085, 0.38, -0.155], null, [0.095, 0.25, 0.085], "Sırt");

    // 4. BICEPS (Front Upper Arm Bellies)
    const mBiceps = muscleMats["Biceps"];
    addSym(sph, mBiceps, [0.50, 0.70, 0.075], [0.08, 0.15, -0.16], [0.102, 0.205, 0.105], "Biceps");

    // 5. TRICEPS (Back Upper Arm Horseshoe)
    const mTriceps = muscleMats["Triceps"];
    addSym(sph, mTriceps, [0.515, 0.72, -0.072], [-0.05, -0.12, -0.18], [0.105, 0.215, 0.11], "Triceps");

    // 6. KARIN (6-Pack Abs + Side Obliques)
    const mKarin = muscleMats["Karın"];
    const abRows = [0.66, 0.49, 0.32];
    abRows.forEach((y, i) => {
      const w = 0.092 - i * 0.008;
      addSym(sph, mKarin, [0.092, y, 0.178 - i * 0.006], null, [w, 0.085, 0.068], "Karın");
    });
    // Lower Ab V
    addPart(sph, mKarin, [0, 0.15, 0.162], null, [0.12, 0.11, 0.065], "Karın");
    // Obliques
    addSym(sph, mKarin, [0.225, 0.44, 0.07], [0, 0.35, -0.12], [0.095, 0.24, 0.11], "Karın");

    // 7. BACAK (Quads + Adductors + Glutes/Hamstrings + Diamond Calves)
    const mBacak = muscleMats["Bacak"];
    // Quads (Front outer sweep + teardrop)
    addSym(sph, mBacak, [0.22, -0.44, 0.085], [0.04, 0, 0.05], [0.155, 0.37, 0.145], "Bacak", { legSide: "front" });
    addSym(sph, mBacak, [0.155, -0.64, 0.09], null, [0.095, 0.16, 0.095], "Bacak", { legSide: "front" });
    // Inner Thigh (Adductors)
    addSym(sph, mBacak, [0.115, -0.34, 0.02], [0, 0, -0.15], [0.10, 0.24, 0.11], "Bacak", { legSide: "front" });
    // Glutes (Back)
    addSym(sph, mBacak, [0.165, -0.10, -0.125], null, [0.165, 0.185, 0.155], "Bacak", { legSide: "back" });
    // Hamstrings (Back thigh)
    addSym(sph, mBacak, [0.20, -0.48, -0.085], null, [0.135, 0.34, 0.135], "Bacak", { legSide: "back" });
    // Calves (Back diamond gastrocnemius)
    addSym(sph, mBacak, [0.205, -1.12, -0.078], null, [0.115, 0.24, 0.115], "Bacak", { legSide: "back" });

    // --- 3D ORBITAL DEGREE RING PEDESTAL AT FEET ---
    const ringGeo1 = new THREE.RingGeometry(0.92, 0.945, 72);
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xd4ff00, transparent: true, opacity: 0.42, side: THREE.DoubleSide });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = -Math.PI / 2;
    ring1.position.y = -1.66;
    pivot.add(ring1);

    const ringGeo2 = new THREE.RingGeometry(0.66, 0.675, 64);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, side: THREE.DoubleSide });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI / 2;
    ring2.position.y = -1.66;
    pivot.add(ring2);

    // Tick marks around the 3D ring every 30°
    const tickMat = new THREE.MeshBasicMaterial({ color: 0xd4ff00, transparent: true, opacity: 0.55 });
    const tickGeo = new THREE.BoxGeometry(0.015, 0.005, 0.09);
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      const tick = new THREE.Mesh(tickGeo, tickMat);
      tick.position.set(Math.sin(rad) * 0.98, -1.658, Math.cos(rad) * 0.98);
      tick.rotation.y = rad;
      pivot.add(tick);
    }

    // --- ORBIT, INERTIA & RAYCASTING STATE ---
    let rotY = 0.28; // Start at a sleek slight 3/4 diagonal athletic pose!
    let targetRotY = 0.28;
    let rotVelY = 0;
    let tiltX = 0.04;
    let targetTiltX = 0.04;
    let isDragging = false;
    let downX = 0, downY = 0, lastX = 0, lastY = 0, totalMove = 0;
    let lastReportedDeg = -1;
    let animId = null;
    let activeGroupName = null;
    let doneGroupSet = new Set();

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    function updateHighlightMaterials() {
      for (const g of muscleGroups) {
        const mat = muscleMats[g];
        const isActive = g === activeGroupName;
        const isDone = doneGroupSet.has(g);
        if (isActive && isDone) {
          mat.color.setHex(0x6ee7b7);
          mat.emissive.setHex(0x34d399);
          mat.emissiveIntensity = 0.52;
        } else if (isActive) {
          mat.color.setHex(0xe5ff66);
          mat.emissive.setHex(0xd4ff00);
          mat.emissiveIntensity = 0.48;
        } else if (isDone) {
          mat.color.setHex(0x88cfb3);
          mat.emissive.setHex(0x34d399);
          mat.emissiveIntensity = 0.24;
        } else {
          mat.color.setHex(0xa0aab9);
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
        }
      }
    }

    const dom = renderer.domElement;
    dom.style.touchAction = "none";
    dom.style.cursor = "grab";

    dom.addEventListener("pointerdown", (e) => {
      isDragging = true;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      totalMove = 0;
      rotVelY = 0;
      dom.style.cursor = "grabbing";
      try { dom.setPointerCapture(e.pointerId); } catch {}
    });

    dom.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      totalMove += Math.hypot(dx, dy);
      targetRotY += dx * 0.012;
      rotVelY = dx * 0.008;
      targetTiltX = Math.max(-0.28, Math.min(0.36, targetTiltX + dy * 0.005));
    });

    function endDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      dom.style.cursor = "grab";
      if (totalMove < 9 && e) {
        const rect = dom.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickableMeshes, false);
        if (hits.length) {
          const hit = hits[0].object;
          const grp = hit.userData.muscleGroup;
          if (grp) {
            onSelectMuscle(grp, hit.userData.legSide || null);
          }
        }
      }
    }

    dom.addEventListener("pointerup", endDrag);
    dom.addEventListener("pointercancel", () => { isDragging = false; dom.style.cursor = "grab"; });

    function handleResize() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    window.addEventListener("resize", handleResize);

    function animate() {
      animId = requestAnimationFrame(animate);
      if (!isDragging) {
        targetRotY += rotVelY;
        rotVelY *= 0.91;
        if (Math.abs(rotVelY) < 0.0002) rotVelY = 0;
      }
      rotY += (targetRotY - rotY) * 0.16;
      tiltX += (targetTiltX - tiltX) * 0.14;
      pivot.rotation.y = rotY;
      pivot.rotation.x = tiltX;

      const normDeg = ((Math.round((rotY * 180) / Math.PI) % 360) + 360) % 360;
      if (normDeg !== lastReportedDeg) {
        lastReportedDeg = normDeg;
        onAngleChange(normDeg);
      }

      renderer.render(scene, camera);
    }
    animate();

    return {
      setState(activeGroup, doneSet) {
        activeGroupName = activeGroup;
        doneGroupSet = doneSet || new Set();
        updateHighlightMaterials();
      },
      snapToDeg(deg) {
        rotVelY = 0;
        const curTurns = Math.round(targetRotY / (Math.PI * 2));
        targetRotY = curTurns * Math.PI * 2 + (deg * Math.PI) / 180;
        targetTiltX = 0.04;
      },
      resize: handleResize,
      destroy() {
        cancelAnimationFrame(animId);
        window.removeEventListener("resize", handleResize);
        renderer.dispose();
      }
    };
  }

  window.createBody3D = createBody3D;
})();
