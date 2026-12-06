"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { VoltNestLogo } from "@/components/brand/VoltNestLogo";

function createChamferedOctagonShape(radius: number, chamfer: number): THREE.Shape {
  const s = new THREE.Shape();
  const c = radius - chamfer;
  s.moveTo(-c, radius);
  s.lineTo(c, radius);
  s.lineTo(radius, c);
  s.lineTo(radius, -c);
  s.lineTo(c, -radius);
  s.lineTo(-c, -radius);
  s.lineTo(-radius, -c);
  s.lineTo(-radius, c);
  s.closePath();
  return s;
}

function createTraceExtrusion(
  points: Array<[number, number]>,
  thickness: number,
  depth: number
): THREE.ExtrudeGeometry {
  // Build thick stroke ribbon around polyline segments
  const shape = new THREE.Shape();
  const half = thickness / 2;

  if (points.length === 2) {
    const [x1, y1] = points[0];
    const [x2, y2] = points[1];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * half;
    const ny = (dx / len) * half;
    shape.moveTo(x1 + nx, y1 + ny);
    shape.lineTo(x2 + nx, y2 + ny);
    shape.lineTo(x2 - nx, y2 - ny);
    shape.lineTo(x1 - nx, y1 - ny);
    shape.closePath();
  } else {
    // Stepped trace polygon via offset top & bottom profiles
    const topPts: Array<[number, number]> = [];
    const botPts: Array<[number, number]> = [];
    for (let i = 0; i < points.length; i++) {
      const [px, py] = points[i];
      topPts.push([px, py + half]);
      botPts.unshift([px, py - half]);
    }
    const all = [...topPts, ...botPts];
    shape.moveTo(all[0][0], all[0][1]);
    for (let i = 1; i < all.length; i++) {
      shape.lineTo(all[i][0], all[i][1]);
    }
    shape.closePath();
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

export function CircuitHero3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const container = containerRef.current;
    if (!container) return;

    let testCanvas: HTMLCanvasElement | null = document.createElement("canvas");
    const gl =
      testCanvas.getContext("webgl2") ||
      testCanvas.getContext("webgl") ||
      testCanvas.getContext("experimental-webgl");
    testCanvas = null;

    if (!gl) {
      setWebglReady(false);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x141418, 0.045);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0.3, 0.35, 6.2);
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    envScene.dispose();

    // Studio Lighting — Warm White + Lavender + Copper rim
    scene.add(new THREE.AmbientLight(0xf5f1e8, 0.55));

    const keyLight = new THREE.DirectionalLight(0xf5f1e8, 1.85);
    keyLight.position.set(4.5, 6.5, 6.0);
    scene.add(keyLight);

    const lavenderRim = new THREE.PointLight(0xb5a5ff, 3.6, 16);
    lavenderRim.position.set(-3.2, 2.2, 3.0);
    scene.add(lavenderRim);

    const copperRim = new THREE.PointLight(0xc49b6e, 2.5, 14);
    copperRim.position.set(3.4, -2.0, 2.2);
    scene.add(copperRim);

    // Restrained architectural ground grid
    const gridHelper = new THREE.GridHelper(16, 24, 0x453e66, 0x26262c);
    gridHelper.position.y = -2.05;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = 0.28;
    scene.add(gridHelper);

    const logoGroup = new THREE.Group();
    scene.add(logoGroup);

    // Materials matching VoltNest Brand System
    const warmWhiteMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5f1e8,
      roughness: 0.28,
      metalness: 0.14,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
    });

    const charcoalMat = new THREE.MeshPhysicalMaterial({
      color: 0x23242a,
      roughness: 0.36,
      metalness: 0.45,
      clearcoat: 0.35,
    });

    const lavenderMat = new THREE.MeshPhysicalMaterial({
      color: 0xb5a5ff,
      emissive: 0x7f68eb,
      emissiveIntensity: 0.58,
      roughness: 0.2,
      metalness: 0.35,
      clearcoat: 0.6,
    });

    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xc89a67,
      metalness: 0.9,
      roughness: 0.22,
    });

    // 1. Outer Chamfered Octagonal Nest Enclosure (SVG coords mapped to [-1.6, 1.6])
    const outerShape = createChamferedOctagonShape(1.56, 0.46);
    const innerHole = createChamferedOctagonShape(1.32, 0.38);
    outerShape.holes.push(innerHole);

    const frameGeo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.03,
      bevelSegments: 3,
    });
    frameGeo.translate(0, 0, -0.17);
    const outerFrame = new THREE.Mesh(frameGeo, warmWhiteMat);
    logoGroup.add(outerFrame);

    // Subtle dark inner inlay bezel inside the outer octagon
    const inlayShape = createChamferedOctagonShape(1.33, 0.38);
    const inlayHole = createChamferedOctagonShape(1.24, 0.35);
    inlayShape.holes.push(inlayHole);
    const inlayGeo = new THREE.ExtrudeGeometry(inlayShape, {
      depth: 0.38,
      bevelEnabled: false,
    });
    inlayGeo.translate(0, 0, -0.19);
    const inlayMesh = new THREE.Mesh(inlayGeo, charcoalMat);
    logoGroup.add(inlayMesh);

    // 2. Upper Lavender PCB Resonance Path (M13 18 H20 L24 14 L28 18 H35)
    // Mapped from [0..48] SVG -> ((x - 24) / 12)
    const upperTraceGeo = createTraceExtrusion(
      [
        [-0.92, 0.5],
        [-0.33, 0.5],
        [0.0, 0.84],
        [0.33, 0.5],
        [0.92, 0.5],
      ],
      0.13,
      0.18
    );
    const upperTrace = new THREE.Mesh(upperTraceGeo, lavenderMat);
    upperTrace.position.z = 0.08;
    logoGroup.add(upperTrace);

    // 3. Lower Warm-White Architectural Trace Path (M13 30 H20 L24 34 L28 30 H35)
    const lowerTraceGeo = createTraceExtrusion(
      [
        [-0.92, -0.5],
        [-0.33, -0.5],
        [0.0, -0.84],
        [0.33, -0.5],
        [0.92, -0.5],
      ],
      0.12,
      0.16
    );
    const lowerTrace = new THREE.Mesh(lowerTraceGeo, warmWhiteMat);
    lowerTrace.position.z = -0.06;
    logoGroup.add(lowerTrace);

    // 4. Vertical Copper Bus Pillars (M18 13 V21 & M30 27 V35)
    const copperBusGeo1 = createTraceExtrusion(
      [
        [-0.5, 0.92],
        [-0.5, 0.24],
      ],
      0.11,
      0.16
    );
    const copperBus1 = new THREE.Mesh(copperBusGeo1, copperMat);
    copperBus1.position.z = -0.02;
    logoGroup.add(copperBus1);

    const copperBusGeo2 = createTraceExtrusion(
      [
        [0.5, -0.24],
        [0.5, -0.92],
      ],
      0.11,
      0.16
    );
    const copperBus2 = new THREE.Mesh(copperBusGeo2, copperMat);
    copperBus2.position.z = 0.02;
    logoGroup.add(copperBus2);

    // 5. Central Faceted Diamond Smart Core (45° rotated prism + metallic collar)
    const diamondGroup = new THREE.Group();
    const diamondShape = new THREE.Shape();
    diamondShape.moveTo(0, 0.42);
    diamondShape.lineTo(0.42, 0);
    diamondShape.lineTo(0, -0.42);
    diamondShape.lineTo(-0.42, 0);
    diamondShape.closePath();

    const coreGeo = new THREE.ExtrudeGeometry(diamondShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    coreGeo.translate(0, 0, -0.14);
    const coreMesh = new THREE.Mesh(coreGeo, lavenderMat);
    diamondGroup.add(coreMesh);

    const collarGeo = new THREE.TorusGeometry(0.62, 0.022, 12, 4);
    const collarMesh = new THREE.Mesh(collarGeo, charcoalMat);
    diamondGroup.add(collarMesh);

    logoGroup.add(diamondGroup);

    // 6. Subtle Lavender Particle Field
    const particleCount = 75;
    const pGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.0;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xb5a5ff,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Pointer parallax & drag rotation (desktop + touch)
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let pointerX = 0;
    let pointerY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (isDragging) {
        dragRotY += (e.clientX - prevX) * 0.01;
        dragRotX = Math.max(-0.55, Math.min(0.55, dragRotX + (e.clientY - prevY) * 0.008));
        prevX = e.clientX;
        prevY = e.clientY;
      }
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const t = clock.getElapsedTime();
      if (!mq.matches) {
        const targetY = Math.sin(t * 0.45) * 0.24 + pointerX * 0.24 + dragRotY;
        const targetX = Math.cos(t * 0.35) * 0.08 + pointerY * 0.14 + dragRotX;
        logoGroup.rotation.y += (targetY - logoGroup.rotation.y) * 0.1;
        logoGroup.rotation.x += (targetX - logoGroup.rotation.x) * 0.1;
        logoGroup.position.y = Math.sin(t * 1.1) * 0.08;

        // Subtle kinetic depth float on inner logo layers
        upperTrace.position.z = 0.1 + Math.sin(t * 1.3) * 0.04;
        lowerTrace.position.z = -0.08 - Math.sin(t * 1.3) * 0.04;
        diamondGroup.position.z = 0.05 + Math.cos(t * 1.5) * 0.05;
        diamondGroup.rotation.z = Math.sin(t * 0.6) * 0.06;
        particles.rotation.y = t * 0.04;
      } else {
        logoGroup.rotation.y = dragRotY + 0.16;
        logoGroup.rotation.x = dragRotX + 0.08;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("resize", handleResize);
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      pGeo.dispose();
      pMat.dispose();
      frameGeo.dispose();
      inlayGeo.dispose();
      upperTraceGeo.dispose();
      lowerTraceGeo.dispose();
      copperBusGeo1.dispose();
      copperBusGeo2.dispose();
      coreGeo.dispose();
      collarGeo.dispose();
      warmWhiteMat.dispose();
      charcoalMat.dispose();
      lavenderMat.dispose();
      copperMat.dispose();
    };
  }, []);

  if (!webglReady) {
    return (
      <div className="flex h-full min-h-[380px] flex-col items-center justify-center bg-[#141418] p-8 text-center lg:min-h-[520px]">
        <VoltNestLogo variant="light" showTagline size="lg" />
        <p className="mt-4 font-spec text-xs text-[var(--vn-warm-white)]/65">
          VoltNest Architectural Emblem (WebGL unavailable)
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full min-h-[380px] lg:min-h-[520px]">
      <div
        ref={containerRef}
        className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D VoltNest Brand Emblem"
      />
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 rounded-full border border-white/10 bg-[#151515]/80 px-4 py-2 backdrop-blur-md">
        <span className="font-spec text-[11px] uppercase tracking-wider text-[var(--vn-lavender)]">
          VoltNest · 3D Brand Emblem
        </span>
        <span className="font-spec text-[11px] text-[var(--vn-warm-white)]/70">
          {reducedMotion ? "Reduced motion · Drag to rotate" : "Drag or move cursor to inspect"}
        </span>
      </div>
    </div>
  );
}
