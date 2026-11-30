// Adapted from Componentry spiral-3d-slider (MIT, https://github.com/harshjdhv/componentry). Changes: no wheel or
// page-scroll handling (drag, keys and the apiRef drive it), no auto-rotate, the slide count is a whole number of
// laps so the spiral wraps cleanly, it reports the active slide, and rendering stops while `active` is false.
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import {
  WebGLErrorBoundary,
  WebGLFallback
} from "@/components/ui/webgl-error-boundary";
import { cn } from "@/lib/utils";
import {
  Color,
  DoubleSide,
  LinearFilter,
  SRGBColorSpace,
  TextureLoader
} from "three";
import {
  Suspense,
  useEffect,
  useMemo,
  useRef
} from "react";
const vertexShader = `
  uniform float uBend;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 transformed = position;
    float curve = 1.0 - cos(position.x * 3.14159265);
    transformed.z -= curve * uBend;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  }
`;
const fragmentShader = `
  uniform sampler2D uTexture;
  uniform float uImageAspect;
  uniform float uPlaneAspect;
  uniform float uBlur;
  uniform float uFade;
  uniform vec3 uBg;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv) {
    vec2 scale = vec2(1.0);
    if (uImageAspect > uPlaneAspect) {
      scale.x = uPlaneAspect / uImageAspect;
    } else {
      scale.y = uImageAspect / uPlaneAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 uv = coverUv(vUv);
    vec2 stepSize = vec2(0.0065) * uBlur;
    vec4 color = texture2D(uTexture, uv) * 0.23;

    color += texture2D(uTexture, uv + vec2(stepSize.x, 0.0)) * 0.12;
    color += texture2D(uTexture, uv - vec2(stepSize.x, 0.0)) * 0.12;
    color += texture2D(uTexture, uv + vec2(stepSize.x * 2.0, 0.0)) * 0.06;
    color += texture2D(uTexture, uv - vec2(stepSize.x * 2.0, 0.0)) * 0.06;
    color += texture2D(uTexture, uv + vec2(0.0, stepSize.y)) * 0.12;
    color += texture2D(uTexture, uv - vec2(0.0, stepSize.y)) * 0.12;
    color += texture2D(uTexture, uv + vec2(0.0, stepSize.y * 2.0)) * 0.06;
    color += texture2D(uTexture, uv - vec2(0.0, stepSize.y * 2.0)) * 0.06;
    color += texture2D(uTexture, uv + stepSize) * 0.025;
    color += texture2D(uTexture, uv - stepSize) * 0.025;

    // Rounded corners with a thin light edge, then fade toward the page colour (all in linear light).
    vec2 p = (vUv - 0.5) * vec2(uPlaneAspect, 1.0);
    vec2 hs = vec2(uPlaneAspect, 1.0) * 0.5;
    float d = length(max(abs(p) - hs + 0.07, 0.0)) - 0.07;
    if (d > 0.0) discard;
    vec3 rgb = mix(color.rgb, vec3(0.62, 0.8, 0.8), smoothstep(-0.012, -0.004, d) * 0.55);
    gl_FragColor = vec4(mix(rgb, uBg, uFade), 1.0);
    #include <colorspace_fragment>
  }
`;
function wrappedPosition(value, length) {
  const wrapped = (value % length + length) % length;
  return wrapped > length / 2 ? wrapped - length : wrapped;
}
function imageAspect(texture) {
  const image = texture.image;
  const width = image?.naturalWidth ?? image?.width ?? 1;
  const height = image?.naturalHeight ?? image?.height ?? 1;
  return width / Math.max(height, 1);
}
function SpiralScene({
  items,
  targetProgress,
  radius,
  verticalGap,
  cardWidth,
  cardAspectRatio,
  onActive,
  smoothing,
  blurStrength,
  bend,
  reducedMotion
}) {
  const sceneItems = useMemo(
    () => Array.from({ length: items.length * Math.ceil(12 / items.length) }, (_, index) => items[index % items.length]),
    [items]
  );
  const textures = useLoader(
    TextureLoader,
    sceneItems.map((item) => item.src)
  );
  const { gl, viewport } = useThree();
  const progress = useRef(0);
  const lastActive = useRef(-1);
  const meshes = useRef([]);
  const materials = useRef([]);
  const uniforms = useMemo(
    () => textures.map((texture) => ({
      uTexture: { value: texture },
      uImageAspect: { value: imageAspect(texture) },
      uPlaneAspect: { value: cardAspectRatio },
      uBlur: { value: 0 },
      uFade: { value: 0 },
      uBg: { value: new Color("#04131a") },
      uBend: { value: 0 }
    })),
    [cardAspectRatio, textures]
  );
  useEffect(() => {
    textures.forEach((texture) => {
      texture.colorSpace = SRGBColorSpace;
      texture.minFilter = LinearFilter;
      texture.magFilter = LinearFilter;
      texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      texture.needsUpdate = true;
    });
  }, [gl, textures]);
  useFrame((_state, delta) => {
    const frameScale = Math.min(delta * 60, 3);
    const ease = reducedMotion.current ? 1 : 1 - Math.pow(1 - smoothing, frameScale);
    progress.current += (targetProgress.current - progress.current) * ease;
    const n = items.length, now = (Math.round(targetProgress.current) % n + n) % n;
    if (now !== lastActive.current) { lastActive.current = now; onActive?.(now); }
    const factor = Math.max(viewport.factor, 1);
    const planeWidth = Math.min(cardWidth / factor, viewport.width * 0.36);
    const planeHeight = planeWidth / cardAspectRatio;
    const spiralRadius = Math.min(radius / factor, viewport.width * 0.245);
    const gap = Math.min(verticalGap / factor, viewport.height * 0.115);
    const count = sceneItems.length;
    meshes.current.forEach((mesh, index) => {
      const material = materials.current[index];
      if (!mesh || !material) return;
      const position = wrappedPosition(index - progress.current, count);
      const angle = position * 0.78;
      const depth = (Math.cos(angle) + 1) / 2;
      const distance = Math.min(Math.abs(position) / (count * 0.43), 1);
      const scale = 0.74 + depth * 0.26;
      mesh.position.set(
        Math.sin(angle) * spiralRadius,
        -position * gap,
        Math.cos(angle) * 2.55
      );
      mesh.rotation.set(0, Math.sin(angle) * -1.12, 0);
      mesh.scale.set(planeWidth * scale, planeHeight * scale, 1);
      mesh.visible = Math.abs(position) <= 3.5; // seven planes at most
      material.uniforms.uFade.value = Math.min(Math.abs(position) / 3, 1) * 0.85;
      material.uniforms.uBlur.value = Math.pow(distance, 1.28) * blurStrength * 0.5;
      material.uniforms.uBend.value = planeWidth * bend;
      material.uniforms.uPlaneAspect.value = cardAspectRatio;
    });
  });
  return <>{sceneItems.map((item, index) => <mesh
    key={`${item.src}-${index}`}
    ref={(node) => {
      meshes.current[index] = node;
    }}
    frustumCulled={false}
  ><planeGeometry args={[1, 1, 48, 2]} /><shaderMaterial
    ref={(node) => {
      materials.current[index] = node;
    }}
    uniforms={uniforms[index]}
    vertexShader={vertexShader}
    fragmentShader={fragmentShader}
    side={DoubleSide}
    depthTest
    depthWrite
  /></mesh>)}</>;
}
export function Spiral3DSlider({
  items,
  className,
  radius = 190,
  verticalGap = 84,
  cardWidth = 340,
  cardAspectRatio = 8 / 5,
  smoothing = 0.09,
  blurStrength = 1.65,
  bend = 0.17,
  fov = 44,
  active = true,
  onActive,
  apiRef,
  ariaLabel = "Spiral image gallery"
}) {
  const targetProgress = useRef(0);
  const reducedMotion = useRef(false);
  const drag = useRef(null);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion.current = q.matches;
  }, []);
  const move = (d) => { targetProgress.current = Math.round(targetProgress.current) + d; };
  if (apiRef) apiRef.current = { move };
  // Drag: a mouse moves along the spiral vertically, touch sideways (vertical touch still scrolls the page).
  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, start: targetProgress.current, on: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    const delta = e.pointerType === "mouse" ? -dy : -dx;
    if (!d.on && Math.abs(delta) > 6) { d.on = true; e.currentTarget.setPointerCapture(e.pointerId); }
    if (d.on) targetProgress.current = d.start + delta / 90;
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.on) targetProgress.current = Math.round(targetProgress.current);
  };
  const onKeyDown = (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    move(d);
  };
  if (!items.length) return null;
  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      className={cn("spiral-stage relative w-full overflow-hidden", className)}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <WebGLErrorBoundary fallback={<WebGLFallback className="absolute inset-0 h-full w-full" />}>
        <div className="absolute inset-0">
          <Canvas
            flat
            dpr={[1, 1.5]}
            frameloop={active ? "always" : "never"}
            camera={{ position: [0, 0, 10], fov, near: 0.1, far: 100 }}
            gl={{ alpha: true, antialias: true }}
          >
            <Suspense fallback={null}>
              <SpiralScene
                items={items}
                targetProgress={targetProgress}
                radius={radius}
                verticalGap={verticalGap}
                cardWidth={cardWidth}
                cardAspectRatio={cardAspectRatio}
                smoothing={smoothing}
                blurStrength={blurStrength}
                bend={bend}
                onActive={onActive}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          </Canvas>
        </div>
      </WebGLErrorBoundary>
    </div>
  );
}

export default Spiral3DSlider;
