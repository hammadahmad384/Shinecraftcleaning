import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ShineCraftLogo } from './ShineCraftLogo';
import { computeBrushSweepPose } from '../utils/revealTrajectory';

interface ShineCraftCleanRevealProps {
  enabled?: boolean;
  onComplete?: () => void;
}

const SESSION_KEY = 'shinecraft_reveal_done_v1';

// Module-scoped scratch helpers for zero-allocation per-frame updates
const _dummy = new THREE.Object3D();
const _tint = new THREE.Color();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface BrushSceneProps {
  isSoftwareGl: boolean;
  durationMs: number;
  onMaskErase: (normX: number, normY: number, progress: number) => void;
  onSweepFinish: () => void;
}

function CleaningBrushScene({
  isSoftwareGl,
  durationMs,
  onMaskErase,
  onSweepFinish,
}: BrushSceneProps) {
  const { gl, scene, viewport, invalidate } = useThree();
  const brushRef = useRef<THREE.Group | null>(null);
  const bristlesRef = useRef<THREE.InstancedMesh | null>(null);

  const lastTickTimeRef = useRef<number | null>(null);
  const elapsedMsRef = useRef<number>(0);
  const dampedRotRef = useRef({ x: 0.32, y: -0.22, z: -0.26 });
  const completedRef = useRef(false);
  const fenceTimerRef = useRef<number>(0);
  const cancelledRef = useRef(false);

  // Setup warm daylight RoomEnvironment reflections once
  useEffect(() => {
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.08;

    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    return () => {
      cancelledRef.current = true;
      window.clearTimeout(fenceTimerRef.current);
      scene.environment = null;
      envTex.dispose();
    };
  }, [gl, scene]);

  // Procedural geometries memoized once
  const { headGeo, handleGeo, gripGeo } = useMemo(() => {
    const headShape = new THREE.Shape();
    const hw = 1.15;
    const hh = 0.28;
    const r = 0.12;
    headShape.moveTo(-hw + r, -hh);
    headShape.lineTo(hw - r, -hh);
    headShape.quadraticCurveTo(hw, -hh, hw, -hh + r);
    headShape.lineTo(hw, hh - r);
    headShape.quadraticCurveTo(hw, hh, hw - r, hh);
    headShape.lineTo(-hw + r, hh);
    headShape.quadraticCurveTo(-hw, hh, -hw, hh - r);
    headShape.lineTo(-hw, -hh + r);
    headShape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

    const extrudedHead = new THREE.ExtrudeGeometry(headShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    extrudedHead.center();

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.6, -0.05),
      new THREE.Vector3(0, 1.35, -0.32),
      new THREE.Vector3(0, 2.15, -0.58),
      new THREE.Vector3(0, 2.75, -0.72),
    ]);
    const shaftGeo = new THREE.TubeGeometry(handleCurve, 24, 0.125, 16, false);

    const gripCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.55, -0.39),
      new THREE.Vector3(0, 2.18, -0.59),
      new THREE.Vector3(0, 2.68, -0.71),
    ]);
    const sleeveGeo = new THREE.TubeGeometry(gripCurve, 18, 0.142, 16, false);

    return {
      headGeo: extrudedHead,
      handleGeo: shaftGeo,
      gripGeo: sleeveGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      headGeo.dispose();
      handleGeo.dispose();
      gripGeo.dispose();
    };
  }, [headGeo, handleGeo, gripGeo]);

  // Populate instanced natural unbleached cream bristles once
  const bristleCount = 22 * 5;
  useEffect(() => {
    const mesh = bristlesRef.current;
    if (!mesh) return;
    const cols = 22;
    const rows = 5;
    let idx = 0;

    for (let c = 0; c < cols; c++) {
      for (let row = 0; row < rows; row++) {
        const u = c / (cols - 1) - 0.5;
        const v = row / (rows - 1) - 0.5;
        _dummy.position.set(u * 2.1, -0.27, v * 0.36);
        _dummy.rotation.set(v * 0.1, 0, -u * 0.06);
        _dummy.scale.set(1, 0.94 + ((c + row) % 3) * 0.04, 1);
        _dummy.updateMatrix();
        mesh.setMatrixAt(idx, _dummy.matrix);

        _tint.setHex(row === 0 || row === rows - 1 ? 0xe8e2d6 : 0xf4f0e8);
        mesh.setColorAt(idx, _tint);
        idx++;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  const scheduleAfterDraw = () => {
    const ctx = gl.getContext() as WebGL2RenderingContext;
    const sync = ctx.fenceSync ? ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    ctx.flush();
    const poll = () => {
      if (cancelledRef.current || completedRef.current) return;
      const status =
        sync && ctx.getSyncParameter ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS) : ctx.SIGNALED;
      if (status === ctx.UNSIGNALED) {
        fenceTimerRef.current = window.setTimeout(poll, 8);
      } else {
        if (sync && ctx.deleteSync) ctx.deleteSync(sync);
        fenceTimerRef.current = window.setTimeout(() => {
          if (!cancelledRef.current && !completedRef.current) {
            invalidate();
          }
        }, 16);
      }
    };
    fenceTimerRef.current = window.setTimeout(poll, 8);
  };

  useEffect(() => {
    if (isSoftwareGl) {
      invalidate();
    }
  }, [isSoftwareGl, invalidate]);

  const responsiveScale = viewport.width < 4.5 ? 0.72 : 1.05;

  useFrame((state) => {
    if (cancelledRef.current) return;
    const now = performance.now();
    let dtSec = 0.016;
    if (lastTickTimeRef.current === null) {
      lastTickTimeRef.current = now;
    } else {
      const dtMs = Math.min(now - lastTickTimeRef.current, 80);
      lastTickTimeRef.current = now;
      elapsedMsRef.current += dtMs;
      dtSec = dtMs / 1000;
    }

    const elapsed = elapsedMsRef.current;
    const rawT = Math.min(1, elapsed / durationMs);
    const pose = computeBrushSweepPose(rawT);

    const worldX = (pose.normX - 0.5) * viewport.width * 1.02;
    const worldY = -(pose.normY - 0.5) * viewport.height * 0.94;

    // Smooth wrist rotation damping
    dampedRotRef.current.x = THREE.MathUtils.damp(dampedRotRef.current.x, pose.rotX, 10, dtSec);
    dampedRotRef.current.y = THREE.MathUtils.damp(dampedRotRef.current.y, pose.rotY, 10, dtSec);
    dampedRotRef.current.z = THREE.MathUtils.damp(dampedRotRef.current.z, pose.rotZ, 10, dtSec);

    if (brushRef.current) {
      brushRef.current.position.set(worldX, worldY, 0.35);
      brushRef.current.rotation.set(
        dampedRotRef.current.x,
        dampedRotRef.current.y,
        dampedRotRef.current.z
      );
      brushRef.current.scale.setScalar(responsiveScale);
    }

    onMaskErase(pose.normX, pose.normY, rawT);

    if (isSoftwareGl) {
      state.gl.render(state.scene, state.camera);
    }

    if (rawT >= 1) {
      if (!completedRef.current) {
        completedRef.current = true;
        onSweepFinish();
      }
      return;
    }

    if (isSoftwareGl) {
      scheduleAfterDraw();
    }
  }, isSoftwareGl ? 1 : 0);

  return (
    <>
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#fff7eb" />
      <hemisphereLight args={['#e8eff6', '#141e2e', 1.1]} />
      <directionalLight position={[-5, 2, -3]} intensity={1.1} color="#dce6f2" />

      {/* 3D Tactile Squeegee & Brush Assembly */}
      <group ref={brushRef}>
        <mesh geometry={headGeo} position={[0, 0.18, 0]}>
          <meshPhysicalMaterial
            color="#162133"
            roughness={0.38}
            metalness={0.12}
            clearcoat={0.55}
            clearcoatRoughness={0.25}
          />
        </mesh>

        {/* Muted architectural slate-teal rubber bumper */}
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[2.38, 0.12, 0.56]} />
          <meshPhysicalMaterial
            color="#3b7882"
            roughness={0.42}
            metalness={0.05}
            clearcoat={0.4}
            clearcoatRoughness={0.25}
          />
        </mesh>

        {/* Soft natural silicone wiper lip */}
        <mesh position={[0, -0.02, 0.24]}>
          <boxGeometry args={[2.36, 0.08, 0.06]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.05} />
        </mesh>

        {/* Brushed satin aluminum collar */}
        <mesh position={[0, 0.52, -0.02]} rotation={[-0.35, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.22, 0.28, 24]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.24} metalness={0.86} />
        </mesh>

        {/* Curved ergonomic handle shaft */}
        <mesh geometry={handleGeo}>
          <meshPhysicalMaterial
            color="#162133"
            roughness={0.38}
            metalness={0.12}
            clearcoat={0.55}
            clearcoatRoughness={0.25}
          />
        </mesh>

        {/* Muted mineral-slate ergonomic grip */}
        <mesh geometry={gripGeo}>
          <meshPhysicalMaterial
            color="#3b7882"
            roughness={0.45}
            metalness={0.05}
            clearcoat={0.35}
            clearcoatRoughness={0.3}
          />
        </mesh>

        {/* Satin aluminum end cap */}
        <mesh position={[0, 2.76, -0.72]}>
          <sphereGeometry args={[0.145, 16, 16]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.24} metalness={0.86} />
        </mesh>

        {/* Precision rivets */}
        {[-0.85, 0.85].map((xPos) => (
          <mesh key={xPos} position={[xPos, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.56, 12]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.24} metalness={0.86} />
          </mesh>
        ))}

        {/* Natural unbleached cream bristle tufts */}
        <instancedMesh
          ref={bristlesRef}
          args={[undefined, undefined, bristleCount]}
          frustumCulled={false}
        >
          <cylinderGeometry args={[0.022, 0.015, 0.54, 6]} />
          <meshStandardMaterial color="#ffffff" roughness={0.78} metalness={0.02} />
        </instancedMesh>
      </group>
    </>
  );
}

export function ShineCraftCleanReveal({
  enabled = true,
  onComplete,
}: ShineCraftCleanRevealProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (params.get('reveal') === '1') return enabled;
    if (sessionStorage.getItem(SESSION_KEY) === '1') return false;
    return enabled;
  });

  const [fadingOut, setFadingOut] = useState(false);
  const [hasErased, setHasErased] = useState(false);
  const [webglReady, setWebglReady] = useState(true);
  const [isSoftwareGl] = useState(() =>
    typeof window !== 'undefined' ? detectSoftwareGl() : false
  );

  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevPosRef = useRef<{ x: number; y: number } | null>(null);
  const finishedRef = useRef(false);

  const completeIntro = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage failure
    }
    setFadingOut(true);
    window.setTimeout(() => {
      setVisible(false);
      onComplete?.();
    }, 280);
  };

  useEffect(() => {
    if (!enabled && visible) {
      setVisible(false);
    }
  }, [enabled, visible]);

  // Synchronously paint frosted morning condensation veil before browser first paint
  useLayoutEffect(() => {
    if (!visible) return;
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    maskCanvas.width = Math.floor(width * dpr);
    maskCanvas.height = Math.floor(height * dpr);
    const ctx = maskCanvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, 'rgba(241, 245, 249, 0.98)');
    grad.addColorStop(0.5, 'rgba(232, 238, 245, 0.98)');
    grad.addColorStop(1, 'rgba(222, 230, 238, 0.98)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let s = 0; s < 12; s++) {
      const sx = ((s * 0.13 + 0.07) % 1) * width;
      const sy = ((s * 0.29 + 0.11) % 1) * height;
      const cloud = ctx.createRadialGradient(sx, sy, 12, sx, sy, 180);
      cloud.addColorStop(0, 'rgba(148, 163, 184, 0.18)');
      cloud.addColorStop(1, 'rgba(148, 163, 184, 0)');
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.arc(sx, sy, 180, 0, Math.PI * 2);
      ctx.fill();
    }

    prevPosRef.current = { x: -120, y: height * 0.31 };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') completeIntro();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible]);

  const handleMaskErase = (normX: number, normY: number) => {
    if (!hasErased) setHasErased(true);
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return;
    const ctx = maskCanvas.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const screenX = normX * width;
    const screenY = normY * height;
    const prev = prevPosRef.current || { x: screenX, y: screenY };

    const brushRadius = Math.max(96, Math.min(width * 0.28, height * 0.26));
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const steps = Math.max(1, Math.ceil(Math.hypot(screenX - prev.x, screenY - prev.y) / 20));
    for (let s = 0; s <= steps; s++) {
      const ix = prev.x + ((screenX - prev.x) * s) / steps;
      const iy = prev.y + ((screenY - prev.y) * s) / steps;
      const eraseGrad = ctx.createRadialGradient(ix, iy, brushRadius * 0.35, ix, iy, brushRadius);
      eraseGrad.addColorStop(0, 'rgba(0,0,0,1)');
      eraseGrad.addColorStop(0.76, 'rgba(0,0,0,0.92)');
      eraseGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = eraseGrad;
      ctx.beginPath();
      ctx.arc(ix, iy, brushRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    prevPosRef.current = { x: screenX, y: screenY };
  };

  const handleSweepFinish = () => {
    const maskCanvas = maskCanvasRef.current;
    if (maskCanvas) {
      const ctx = maskCanvas.getContext('2d');
      ctx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
    window.setTimeout(completeIntro, 140);
  };

  useEffect(() => {
    if (!visible || webglReady) return;
    const t = window.setTimeout(completeIntro, 1200);
    return () => window.clearTimeout(t);
  }, [visible, webglReady]);

  if (!visible || typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-testid="shinecraft-clean-reveal"
      aria-label="ShineCraft visual clean reveal animation"
      className={`fixed inset-0 z-50 overflow-hidden transition-opacity duration-300 ${
        !hasErased ? 'bg-[#DCE2E8]' : ''
      } ${fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      <canvas
        ref={maskCanvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {webglReady && (
        <div
          data-testid="reveal-r3f-stage"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <Canvas
            dpr={isSoftwareGl ? 1 : [1, 2]}
            frameloop={isSoftwareGl ? 'demand' : 'always'}
            camera={{ position: [0, 0.15, 7.6], fov: 40, near: 0.1, far: 50 }}
            gl={{
              antialias: !isSoftwareGl,
              alpha: true,
              powerPreference: 'high-performance',
            }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0);
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setWebglReady(false);
              });
              gl.domElement.addEventListener('webglcontextrestored', () => {
                setWebglReady(true);
              });
            }}
          >
            <CleaningBrushScene
              isSoftwareGl={isSoftwareGl}
              durationMs={isSoftwareGl ? 2000 : 2300}
              onMaskErase={handleMaskErase}
              onSweepFinish={handleSweepFinish}
            />
          </Canvas>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-6 left-6 z-20">
        <div className="bg-brand px-4 py-2 rounded-xl border border-white/15 shadow-lg">
          <ShineCraftLogo variant="light" size="sm" />
        </div>
      </div>

      <div className="absolute bottom-6 right-6 z-20">
        <button
          type="button"
          onClick={completeIntro}
          className="px-4 py-2 rounded-lg bg-brand text-[#F8FAFC] text-xs font-semibold tracking-wide border border-white/20 hover:bg-brand-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-colors cursor-pointer whitespace-nowrap"
        >
          Skip Intro
        </button>
      </div>
    </div>,
    document.body
  );
}
