import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AlertTriangle,
  Camera,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { downloadBlob } from '../../utils/toolExportHelpers';

function detectSoftwareGl(): boolean {
  try {
    const test = document.createElement('canvas');
    const gl = test.getContext('webgl2') || test.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        m?.dispose();
      }
    }
  });
}

function groundGroupOnFloor(group: THREE.Group): void {
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  if (Number.isFinite(box.min.y)) {
    group.position.y -= box.min.y;
  }
}

function createSofaGroup(accentColor: string): THREE.Group {
  const group = new THREE.Group();
  const fabricMat = new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.78 });
  const legMat = new THREE.MeshStandardMaterial({ color: '#4A3525', roughness: 0.55, metalness: 0.1 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 0.85), fabricMat);
  seat.position.set(0, 0.24, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  group.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.45, 0.18), fabricMat);
  back.position.set(0, 0.52, -0.335);
  back.castShadow = true;
  group.add(back);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.85), fabricMat);
  armL.position.set(-0.96, 0.41, 0);
  armL.castShadow = true;
  group.add(armL);

  const armR = armL.clone();
  armR.position.x = 0.96;
  group.add(armR);

  const legGeo = new THREE.CylinderGeometry(0.025, 0.02, 0.1, 10);
  for (const [lx, lz] of [
    [-0.9, -0.34],
    [0.9, -0.34],
    [-0.9, 0.34],
    [0.9, 0.34],
  ]) {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, 0.05, lz);
    group.add(leg);
  }
  groundGroupOnFloor(group);
  return group;
}

function createBedGroup(): THREE.Group {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: '#6E4F3A', roughness: 0.55 });
  const mattressMat = new THREE.MeshStandardMaterial({ color: '#F3EFE7', roughness: 0.85 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: '#C8D3CD', roughness: 0.82 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.28, 2.1), frameMat);
  base.position.set(0, 0.14, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.88, 0.1), frameMat);
  headboard.position.set(0, 0.44, -1.0);
  headboard.castShadow = true;
  group.add(headboard);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.22, 1.95), mattressMat);
  mattress.position.set(0, 0.39, 0.02);
  mattress.castShadow = true;
  group.add(mattress);

  const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 0.34), pillowMat);
  p1.position.set(-0.42, 0.55, -0.72);
  const p2 = p1.clone();
  p2.position.x = 0.42;
  group.add(p1, p2);

  groundGroupOnFloor(group);
  return group;
}

function createTableGroup(): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#7D583C', roughness: 0.45 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.85), woodMat);
  top.position.set(0, 0.74, 0);
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  const legGeo = new THREE.BoxGeometry(0.06, 0.71, 0.06);
  for (const [lx, lz] of [
    [-0.62, -0.35],
    [0.62, -0.35],
    [-0.62, 0.35],
    [0.62, 0.35],
  ]) {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(lx, 0.355, lz);
    leg.castShadow = true;
    group.add(leg);
  }
  groundGroupOnFloor(group);
  return group;
}

function createWardrobeGroup(): THREE.Group {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#DDD4C6', roughness: 0.6 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#5A4A3B', roughness: 0.4, metalness: 0.2 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.1, 0.6), bodyMat);
  body.position.set(0, 1.05, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.04, 0.02), trimMat);
  seam.position.set(0, 1.05, 0.305);
  const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.03), trimMat);
  h1.position.set(-0.08, 1.05, 0.32);
  const h2 = h1.clone();
  h2.position.x = 0.08;
  group.add(seam, h1, h2);

  groundGroupOnFloor(group);
  return group;
}

export const RoomPreview3DTool: React.FC = () => {
  const { lang } = useApp();
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [lengthFt, setLengthFt] = useState(16);
  const [widthFt, setWidthFt] = useState(13);
  const [heightFt, setHeightFt] = useState(10);
  const [wallColor, setWallColor] = useState('#F2EDE2');
  const [accentWallColor, setAccentWallColor] = useState('#4E6E5D');
  const [floorColor, setFloorColor] = useState('#C7B299');
  const [showCeiling, setShowCeiling] = useState(false);

  const [hasSofa, setHasSofa] = useState(true);
  const [hasBed, setHasBed] = useState(false);
  const [hasTable, setHasTable] = useState(true);
  const [hasWardrobe, setHasWardrobe] = useState(true);

  const [webglError, setWebglError] = useState<string | null>(null);

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    dynamicGroup: THREE.Group;
    requestRender: () => void;
  } | null>(null);

  const rebuildRoomGeometry = useCallback(() => {
    const ctx = sceneRefs.current;
    if (!ctx) return;

    disposeObjectTree(ctx.dynamicGroup);
    ctx.dynamicGroup.clear();

    const L = Math.max(2.4, lengthFt * 0.3048);
    const W = Math.max(2.4, widthFt * 0.3048);
    const H = Math.max(2.2, heightFt * 0.3048);
    const wallThick = 0.16;

    // Floor slab (top surface strictly at y = 0)
    const floorMat = new THREE.MeshStandardMaterial({
      color: floorColor,
      roughness: 0.72,
      metalness: 0.04,
    });
    const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(L + wallThick * 2, 0.16, W + wallThick * 2), floorMat);
    floorMesh.position.set(0, -0.08, 0);
    floorMesh.receiveShadow = true;
    ctx.dynamicGroup.add(floorMesh);

    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.85 });
    const accentMat = new THREE.MeshStandardMaterial({ color: accentWallColor, roughness: 0.82 });

    // Back wall (Accent)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(L + wallThick * 2, H, wallThick), accentMat);
    backWall.position.set(0, H / 2, -W / 2 - wallThick / 2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    ctx.dynamicGroup.add(backWall);

    // Left wall
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, H, W), wallMat);
    leftWall.position.set(-L / 2 - wallThick / 2, H / 2, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    ctx.dynamicGroup.add(leftWall);

    // Low cutaway front & right walls so room outline is crisp without blocking view
    const lowH = 0.32;
    const frontRim = new THREE.Mesh(new THREE.BoxGeometry(L + wallThick * 2, lowH, wallThick), wallMat);
    frontRim.position.set(0, lowH / 2, W / 2 + wallThick / 2);
    const rightRim = new THREE.Mesh(new THREE.BoxGeometry(wallThick, lowH, W), wallMat);
    rightRim.position.set(L / 2 + wallThick / 2, lowH / 2, 0);
    ctx.dynamicGroup.add(frontRim, rightRim);

    // Window frame visual on Left Wall
    const winGlass = new THREE.Mesh(
      new THREE.BoxGeometry(wallThick + 0.03, Math.min(1.2, H * 0.42), Math.min(1.8, W * 0.42)),
      new THREE.MeshStandardMaterial({ color: '#B7D4E0', roughness: 0.15, metalness: 0.1 }),
    );
    winGlass.position.set(-L / 2 - wallThick / 2, H * 0.52, 0);
    ctx.dynamicGroup.add(winGlass);

    if (showCeiling) {
      const ceilMesh = new THREE.Mesh(
        new THREE.BoxGeometry(L + wallThick * 2, 0.12, W + wallThick * 2),
        wallMat,
      );
      ceilMesh.position.set(0, H + 0.06, 0);
      ctx.dynamicGroup.add(ceilMesh);
    }

    // Composite furniture blocks placed inside bounds
    if (hasSofa) {
      const sofa = createSofaGroup(accentWallColor);
      sofa.position.set(-L * 0.18, 0, -W / 2 + 0.55);
      ctx.dynamicGroup.add(sofa);
    }
    if (hasTable) {
      const table = createTableGroup();
      table.position.set(-L * 0.16, 0, W * 0.15);
      ctx.dynamicGroup.add(table);
    }
    if (hasBed) {
      const bed = createBedGroup();
      bed.position.set(L * 0.2, 0, -W / 2 + 1.15);
      ctx.dynamicGroup.add(bed);
    }
    if (hasWardrobe) {
      const ward = createWardrobeGroup();
      ward.rotation.y = Math.PI / 2;
      ward.position.set(-L / 2 + 0.36, 0, W * 0.18);
      ctx.dynamicGroup.add(ward);
    }

    ctx.requestRender();
  }, [
    lengthFt,
    widthFt,
    heightFt,
    wallColor,
    accentWallColor,
    floorColor,
    showCeiling,
    hasSofa,
    hasBed,
    hasTable,
    hasWardrobe,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSwGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSwGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(
        lang === 'hi'
          ? 'इस डिवाइस या ब्राउज़र में WebGL 3D उपलब्ध नहीं है। आप 2D फ़्लोर प्लान मेकर का उपयोग कर सकते हैं।'
          : 'WebGL 3D is unavailable in this browser/device. You can continue using the 2D Floor Plan Maker.',
      );
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSwGl ? 1 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSwGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 640, container.clientHeight || 440);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EAE6DC');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.6;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      45,
      (container.clientWidth || 640) / (container.clientHeight || 440),
      0.1,
      100,
    );
    camera.position.set(6.2, 4.8, 6.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSwGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.5;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 0.9, 0);

    const hemi = new THREE.HemisphereLight('#DCE8F2', '#B5A894', 0.45);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#FFF3DC', 2.4);
    key.position.set(5, 8, 5);
    key.castShadow = !isSwGl;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    let rafId = 0;
    let needsRender = true;
    const requestRender = () => {
      needsRender = true;
    };

    const tick = () => {
      rafId = window.requestAnimationFrame(tick);
      if (controls.enableDamping) controls.update();
      if (needsRender) {
        renderer.render(scene, camera);
        needsRender = false;
      }
    };
    tick();

    const onControlChange = () => requestRender();
    controls.addEventListener('change', onControlChange);

    const onLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError(
        lang === 'hi'
          ? '3D ग्राफ़िक्स संदर्भ रुक गया—कृपया पेज रीलोड करें।'
          : '3D WebGL context was lost—please reload or switch back.',
      );
    };
    const onRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(240, Math.floor(entry.contentRect.width));
        const h = Math.max(260, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    ro.observe(container);

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      controls,
      dynamicGroup,
      requestRender,
    };

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      disposeObjectTree(dynamicGroup);
      envRT.dispose();
      renderer.dispose();
      sceneRefs.current = null;
    };
  }, [lang]);

  useEffect(() => {
    rebuildRoomGeometry();
  }, [rebuildRoomGeometry]);

  const setCameraPreset = (preset: 'iso' | 'front' | 'top') => {
    const ctx = sceneRefs.current;
    if (!ctx) return;
    if (preset === 'iso') ctx.camera.position.set(6.2, 4.8, 6.8);
    if (preset === 'front') ctx.camera.position.set(0, 2.2, 7.6);
    if (preset === 'top') ctx.camera.position.set(0, 9.5, 0.8);
    ctx.controls.target.set(0, 0.9, 0);
    ctx.controls.update();
    ctx.requestRender();
  };

  const handleDownloadScreenshot = () => {
    const ctx = sceneRefs.current;
    if (!ctx) return;
    ctx.renderer.render(ctx.scene, ctx.camera);
    ctx.renderer.domElement.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'mn-construction-3d-room-preview.png');
    }, 'image/png');
  };

  return (
    <div className="space-y-5">
      {/* Concept & Export Limitation Note */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <p>
          {lang === 'hi'
            ? 'यह केवल एक सरल 3D दृश्य अवधारणा (concept preview) है—यह स्ट्रक्चरल CAD/BIM मॉडल नहीं है। इस निःशुल्क ब्राउज़र टूल में पूर्ण CAD/BIM/GLB एक्सपोर्ट उपलब्ध नहीं है; आप स्क्रीनशॉट PNG डाउनलोड कर सकते हैं।'
            : 'Visual concept only—NOT a structural CAD/BIM model or permit drawing. Full CAD/BIM/GLB export is not supported in this free browser preview; use the PNG Screenshot button to save your view.'}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Panel */}
        <div className="space-y-4 rounded-2xl border border-[#E4E0D8] bg-white p-5 lg:col-span-4">
          <h3 className="font-display text-base font-bold text-[#1C1B18]">
            {lang === 'hi' ? 'कमरा व सामग्री सेटिंग्स' : 'Room & Finish Controls'}
          </h3>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div>
              <label className="font-medium text-[#5F5D57]">
                {lang === 'hi' ? 'लंबाई (ft)' : 'Length (ft)'}
              </label>
              <input
                type="number"
                min={8}
                max={36}
                value={lengthFt}
                onChange={(e) => setLengthFt(Math.max(8, Math.min(36, Number(e.target.value) || 8)))}
                className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2"
              />
            </div>
            <div>
              <label className="font-medium text-[#5F5D57]">
                {lang === 'hi' ? 'चौड़ाई (ft)' : 'Width (ft)'}
              </label>
              <input
                type="number"
                min={8}
                max={30}
                value={widthFt}
                onChange={(e) => setWidthFt(Math.max(8, Math.min(30, Number(e.target.value) || 8)))}
                className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2"
              />
            </div>
            <div>
              <label className="font-medium text-[#5F5D57]">
                {lang === 'hi' ? 'ऊँचाई (ft)' : 'Height (ft)'}
              </label>
              <input
                type="number"
                min={8}
                max={16}
                value={heightFt}
                onChange={(e) => setHeightFt(Math.max(8, Math.min(16, Number(e.target.value) || 8)))}
                className="font-mono-num mt-1 min-h-[38px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <label className="block">
              <span className="font-medium text-[#5F5D57]">{lang === 'hi' ? 'दीवार' : 'Walls'}</span>
              <input
                type="color"
                value={wallColor}
                onChange={(e) => setWallColor(e.target.value)}
                className="mt-1 h-9 w-full cursor-pointer rounded border border-[#D8D3C8]"
              />
            </label>
            <label className="block">
              <span className="font-medium text-[#5F5D57]">{lang === 'hi' ? 'एक्सेंट' : 'Accent'}</span>
              <input
                type="color"
                value={accentWallColor}
                onChange={(e) => setAccentWallColor(e.target.value)}
                className="mt-1 h-9 w-full cursor-pointer rounded border border-[#D8D3C8]"
              />
            </label>
            <label className="block">
              <span className="font-medium text-[#5F5D57]">{lang === 'hi' ? 'फ़र्श' : 'Floor'}</span>
              <input
                type="color"
                value={floorColor}
                onChange={(e) => setFloorColor(e.target.value)}
                className="mt-1 h-9 w-full cursor-pointer rounded border border-[#D8D3C8]"
              />
            </label>
          </div>

          <div className="space-y-2 border-t border-[#E4E0D8] pt-3 text-xs">
            <p className="font-semibold text-[#1C1B18]">
              {lang === 'hi' ? 'फर्नीचर व छत ब्लॉक' : 'Furniture & Roof Blocks'}
            </p>
            {[
              { label: lang === 'hi' ? 'सोफा सेट' : 'Sofa', val: hasSofa, set: setHasSofa },
              { label: lang === 'hi' ? 'टेबल / डाइनिंग' : 'Table', val: hasTable, set: setHasTable },
              { label: lang === 'hi' ? 'बेड' : 'Bed', val: hasBed, set: setHasBed },
              { label: lang === 'hi' ? 'वार्डरोब' : 'Wardrobe', val: hasWardrobe, set: setHasWardrobe },
              { label: lang === 'hi' ? 'छत (Ceiling/Roof)' : 'Show Roof / Ceiling', val: showCeiling, set: setShowCeiling },
            ].map((item) => (
              <label key={item.label} className="flex items-center gap-2 text-[#1C1B18]">
                <input
                  type="checkbox"
                  checked={item.val}
                  onChange={(e) => item.set(e.target.checked)}
                  className="h-4 w-4 accent-[#1F4D3A]"
                />
                {item.label}
              </label>
            ))}
          </div>

          <div className="space-y-2 border-t border-[#E4E0D8] pt-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCameraPreset('iso')}
                className="min-h-[36px] flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 text-xs font-medium"
              >
                {lang === 'hi' ? 'आइसो व्यू' : 'Isometric'}
              </button>
              <button
                type="button"
                onClick={() => setCameraPreset('front')}
                className="min-h-[36px] flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 text-xs font-medium"
              >
                {lang === 'hi' ? 'सामने' : 'Front'}
              </button>
              <button
                type="button"
                onClick={() => setCameraPreset('top')}
                className="min-h-[36px] flex-1 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 text-xs font-medium"
              >
                {lang === 'hi' ? 'टॉप' : 'Top'}
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setCameraPreset('iso')}
                className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-3 text-xs font-medium text-[#5F5D57]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'कैमरा रीसेट' : 'Reset view'}
              </button>
              <button
                type="button"
                onClick={handleDownloadScreenshot}
                disabled={Boolean(webglError)}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1F4D3A] px-3 text-xs font-semibold text-white disabled:opacity-50"
              >
                <Camera className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'PNG स्क्रीनशॉट' : 'PNG Screenshot'}
              </button>
            </div>
          </div>
        </div>

        {/* Dedicated Three.js Viewport */}
        <div className="rounded-2xl border border-[#E4E0D8] bg-white p-4 lg:col-span-8">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F5D57]">
            <span>
              {lang === 'hi'
                ? 'खींचकर घुमाएँ · स्क्रॉल/पिंच से ज़ूम करें'
                : 'Drag to orbit · Scroll/pinch to zoom'}
            </span>
            <span className="font-mono-num font-semibold text-[#1C1B18]">
              {lengthFt} × {widthFt} × {heightFt} ft ({Math.round(lengthFt * widthFt)} sq ft)
            </span>
          </div>

          {webglError ? (
            <div className="flex h-[420px] items-center justify-center rounded-xl border border-dashed border-[#D8D3C8] bg-[#FAF9F6] p-6 text-center text-sm text-[#5F5D57]">
              {webglError}
            </div>
          ) : (
            <div
              ref={mountRef}
              className="h-[420px] w-full overflow-hidden rounded-xl border border-[#D8D3C8] bg-[#EAE6DC]"
            />
          )}
        </div>
      </div>
    </div>
  );
};
