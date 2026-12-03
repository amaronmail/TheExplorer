(() => {
  const canvas = document.querySelector(".hero-ocean");
  const container = canvas && canvas.parentElement;
  if (!canvas || !container) return;

  if (!window.THREE) {
    console.warn("Three.js did not load; keeping the illustrated ocean.");
    return;
  }

  const THREE = window.THREE;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power"
    });
  } catch (error) {
    console.warn("The 3D ocean could not start; keeping the illustrated ocean.", error);
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  camera.position.set(0, 2.4, 8.5);
  camera.lookAt(0, -1.25, 0);

  const uniforms = { uTime: { value: 0 } };
  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(15, 4, 88, 32),
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: `
        uniform float uTime;
        varying float vHeight;
        varying vec2 vUv;
        void main() {
          vec3 point = position;
          float longWave = sin(point.x * 1.25 + uTime * 0.8) * 0.16;
          float crossWave = cos(point.y * 1.65 - uTime * 0.68) * 0.1;
          float smallWave = sin((point.x + point.y) * 0.82 + uTime * 1.1) * 0.06;
          point.z = longWave + crossWave + smallWave;
          vHeight = point.z;
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying float vHeight;
        varying vec2 vUv;
        void main() {
          vec3 deepSea = vec3(0.05, 0.29, 0.34);
          vec3 sunlitSea = vec3(0.16, 0.57, 0.57);
          vec3 warmGlint = vec3(0.96, 0.76, 0.44);
          float shimmer = smoothstep(0.04, 0.19, vHeight + 0.06);
          float ripple = sin(vUv.y * 24.0 + sin(vUv.x * 10.0 + uTime * 0.45) * 2.4 - uTime * 1.35);
          float crest = smoothstep(0.78, 0.97, ripple);
          vec3 color = mix(deepSea, sunlitSea, 0.35 + vUv.y * 0.42);
          color = mix(color, warmGlint, shimmer * 0.18 + crest * 0.45);
          float alpha = 0.34 + vUv.y * 0.06 + shimmer * 0.12 + crest * 0.18;
          gl_FragColor = vec4(color, alpha);
        }
      `
    })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, -3, 2.35);
  scene.add(water);

  const glintPositions = [];
  for (let index = 0; index < 38; index += 1) {
    const x = ((index * 37) % 101) / 100 * 11.5 - 5.75;
    const depth = ((index * 53) % 97) / 96 * 3.6 - 1.8;
    glintPositions.push(x, depth, 0.04);
  }
  const glintGeometry = new THREE.BufferGeometry();
  glintGeometry.setAttribute("position", new THREE.Float32BufferAttribute(glintPositions, 3));
  const glintMaterial = new THREE.PointsMaterial({
    color: 0xf1d09a,
    size: 0.11,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    sizeAttenuation: true
  });
  const glints = new THREE.Points(glintGeometry, glintMaterial);
  glints.rotation.x = -Math.PI / 2;
  glints.position.set(0, -2.78, 2.35);
  scene.add(glints);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let isVisible = true;
  let animationFrame = 0;

  function render(timestamp) {
    animationFrame = 0;
    if (!isVisible || document.hidden) return;

    const time = reducedMotion.matches ? 0 : timestamp * 0.001;
    uniforms.uTime.value = time;
    glintMaterial.opacity = reducedMotion.matches ? 0.52 : 0.5 + Math.sin(time * 1.8) * 0.24;
    renderer.render(scene, camera);

    if (!reducedMotion.matches) animationFrame = window.requestAnimationFrame(render);
  }

  function startRendering() {
    if (isVisible && !document.hidden && !animationFrame) {
      animationFrame = window.requestAnimationFrame(render);
    }
  }

  function stopRendering() {
    if (!animationFrame) return;
    window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }

  function resizeRenderer() {
    const bounds = container.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.updateProjectionMatrix();
    if (reducedMotion.matches) renderer.render(scene, camera);
  }

  resizeRenderer();
  renderer.render(scene, camera);
  canvas.classList.add("is-ready");

  if ("ResizeObserver" in window) {
    new ResizeObserver(resizeRenderer).observe(container);
  }
  window.addEventListener("resize", resizeRenderer, { passive: true });

  if ("IntersectionObserver" in window) {
    isVisible = false;
    const visibilityObserver = new IntersectionObserver((entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
      if (isVisible) startRendering();
      else stopRendering();
    });
    visibilityObserver.observe(container);
  } else {
    startRendering();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopRendering();
    else startRendering();
  });

  if (typeof reducedMotion.addEventListener === "function") {
    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) {
        stopRendering();
        uniforms.uTime.value = 0;
        renderer.render(scene, camera);
      } else {
        startRendering();
      }
    });
  }
})();
