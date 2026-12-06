"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Layers,
  RotateCcw,
  Eye,
  Image as ImageIcon,
  Box,
  Tag,
  Cpu,
} from "lucide-react";
import { Static3DFallback } from "./Static3DFallback";
import {
  buildModularProductBoards,
  type BoardId,
  type ModularBoardSpec,
} from "./modularBoardBuilder";
import { buildRibbonGeometry } from "./componentPrimitives";

export interface ComponentHighlight {
  key: string;
  title: string;
  detail: string;
}

interface ProductExplorer3DProps {
  productName: string;
  tier: "basic" | "pro" | "package" | "custom";
  mcuFamily: string;
  highlights: ComponentHighlight[];
  imageUrl?: string | null;
  modelUrl?: string | null;
  labels: {
    conceptNotice: string;
    rotateHint: string;
    explodeLabel: string;
    assembleLabel: string;
    resetViewLabel: string;
    staticFallbackLabel: string;
  };
}

interface ProjectedBoardLabel {
  id: BoardId;
  code: string;
  title: string;
  x: number;
  y: number;
  visible: boolean;
}

export function ProductExplorer3D({
  productName,
  tier,
  mcuFamily,
  highlights,
  imageUrl,
  modelUrl,
  labels,
}: ProductExplorer3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const explodeRef = useRef(true); // Default to professional exploded multi-PCB arrangement
  const activeBoardRef = useRef<BoardId>("controller");
  const resetSignalRef = useRef(0);

  const [exploded, setExploded] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [viewMode, setViewMode] = useState<"3d" | "photo">("3d");
  const [modelStatus, setModelStatus] = useState<"concept" | "loading" | "gltf">(
    modelUrl ? "loading" : "concept"
  );
  const [activeBoardId, setActiveBoardId] = useState<BoardId>("controller");
  const [boardSpecs, setBoardSpecs] = useState<ModularBoardSpec[]>([]);
  const [projectedLabels, setProjectedLabels] = useState<ProjectedBoardLabel[]>([]);

  useEffect(() => {
    explodeRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    activeBoardRef.current = activeBoardId;
  }, [activeBoardId]);

  const activeBoard = useMemo(
    () =>
      boardSpecs.find((b) => b.id === activeBoardId) || boardSpecs[0] || null,
    [boardSpecs, activeBoardId]
  );

  // Map board ID to matching database highlight details if present
  const matchedDbHighlight = useMemo(() => {
    const keyLookup =
      activeBoardId === "controller"
        ? "mcu"
        : activeBoardId === "expansion"
        ? "power"
        : activeBoardId === "connectors"
        ? "enclosure"
        : activeBoardId;
    return highlights.find((h) => h.key === keyLookup) || null;
  }, [activeBoardId, highlights]);

  useEffect(() => {
    if (viewMode !== "3d") return;
    const container = containerRef.current;
    if (!container) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    let testCanvas: HTMLCanvasElement | null = document.createElement("canvas");
    const gl =
      testCanvas.getContext("webgl2") ||
      testCanvas.getContext("webgl") ||
      testCanvas.getContext("experimental-webgl");
    testCanvas = null;

    if (!gl) {
      setWebglSupported(false);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 460;
    const isNarrow = width < 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const defaultZoom = isNarrow ? 8.3 : 6.6;
    camera.position.set(0, 2.2, defaultZoom);
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglSupported(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Engineering Studio Environment Map for realistic metallic & solder-mask reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    envScene.dispose();

    // Engineering Studio Lighting
    scene.add(new THREE.AmbientLight(0xf5f1e8, 0.55));

    const keyLight = new THREE.DirectionalLight(0xf5f1e8, 1.85);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe3dcff, 0.75);
    fillLight.position.set(-6, 3, -4);
    scene.add(fillLight);

    const lavenderRim = new THREE.PointLight(0xb5a5ff, 2.8, 16);
    lavenderRim.position.set(-2.8, 2.5, 3.2);
    scene.add(lavenderRim);

    const copperRim = new THREE.PointLight(0xc49b6e, 2.2, 14);
    copperRim.position.set(3.2, -1.8, -2.5);
    scene.add(copperRim);

    // Restrained studio reference floor grid
    const floorGrid = new THREE.GridHelper(12, 20, 0x3b3750, 0x26262b);
    floorGrid.position.y = -1.75;
    (floorGrid.material as THREE.Material).transparent = true;
    (floorGrid.material as THREE.Material).opacity = 0.28;
    scene.add(floorGrid);

    const assembly = new THREE.Group();
    scene.add(assembly);

    let disposed = false;
    let gltfParts: Array<{ obj: THREE.Object3D; baseY: number; offset: number }> =
      [];

    // Build physically separate modular PCB boards + exploded enclosure
    const { boards, links, ribbons } = buildModularProductBoards({ tier, mcuFamily });
    setBoardSpecs(boards.map((b) => b.spec));

    const modularGroup = new THREE.Group();
    for (const b of boards) {
      b.group.position.copy(b.spec.explodedPosition);
      b.group.rotation.copy(b.spec.tilt);
      modularGroup.add(b.group);
    }

    // Dynamic thin conceptual relationship lines between independent modules
    const lineObjects: Array<{
      line: THREE.Line;
      fromBoardId: BoardId;
      toBoardId: BoardId;
    }> = [];
    for (const lnk of links) {
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]);
      const mat = new THREE.LineBasicMaterial({
        color: lnk.color,
        transparent: true,
        opacity: 0.42,
      });
      const line = new THREE.Line(geo, mat);
      modularGroup.add(line);
      lineObjects.push({ line, fromBoardId: lnk.from, toBoardId: lnk.to });
    }

    // Dynamic curved flat-flex (FPC) ribbon cables bridging ZIF sockets across separate PCBs
    const ribbonMatWhite = new THREE.MeshStandardMaterial({
      color: 0xeae6df,
      roughness: 0.35,
      metalness: 0.16,
      side: THREE.DoubleSide,
    });
    const ribbonMatLav = new THREE.MeshStandardMaterial({
      color: 0xd9d2f5,
      roughness: 0.32,
      metalness: 0.22,
      side: THREE.DoubleSide,
    });
    const ribbonMeshes = ribbons.map((rb) => {
      const mesh = new THREE.Mesh(
        new THREE.BufferGeometry(),
        rb.isLavender ? ribbonMatLav : ribbonMatWhite
      );
      mesh.userData = { boardId: "connectors" };
      modularGroup.add(mesh);
      return { spec: rb, mesh };
    });

    const enclosureBoard = boards.find((b) => b.spec.id === "enclosure");

    assembly.add(modularGroup);

    // Replaceable GLTF/GLB Model Loader (drops in seamlessly when real CAD files exist)
    if (modelUrl) {
      setModelStatus("loading");
      const loader = new GLTFLoader();
      loader.load(
        modelUrl,
        (gltf) => {
          if (disposed) return;
          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const scale = 3.1 / maxDim;
          root.scale.setScalar(scale);
          root.position.set(
            -center.x * scale,
            -center.y * scale,
            -center.z * scale
          );

          const children = root.children;
          gltfParts = children.map((child, idx) => ({
            obj: child,
            baseY: child.position.y,
            offset: (idx - (children.length - 1) / 2) * 0.48,
          }));

          assembly.remove(modularGroup);
          assembly.add(root);
          setModelStatus("gltf");
          setProjectedLabels([]);
        },
        undefined,
        () => {
          if (!disposed) {
            setModelStatus("concept");
          }
        }
      );
    } else {
      setModelStatus("concept");
    }

    // Desktop + Mobile Touch Orbit, Pinch Zoom & Board Raycast Inspection
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotY = 0.25;
    let targetRotX = 0.22;
    let currentZoom = defaultZoom;
    let lastReset = resetSignalRef.current;
    let pinchDistance: number | null = null;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" && pinchDistance !== null) return;
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging || pinchDistance !== null) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotY += dx * 0.011;
      targetRotX = Math.max(-0.85, Math.min(0.95, targetRotX + dy * 0.009));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      const moved = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (moved < 7) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(assembly.children, true);
        const hitBoard = hits[0]?.object?.userData?.boardId as
          | BoardId
          | undefined;
        if (hitBoard) {
          setActiveBoardId(hitBoard);
        }
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        isDragging = false;
        pinchDistance = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchDistance !== null) {
        e.preventDefault();
        const nextDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const delta = pinchDistance - nextDist;
        pinchDistance = nextDist;
        currentZoom = Math.max(3.6, Math.min(9.2, currentZoom + delta * 0.015));
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        pinchDistance = null;
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      currentZoom = Math.max(3.6, Math.min(9.2, currentZoom + e.deltaY * 0.0035));
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("touchstart", onTouchStart, { passive: true });
    dom.addEventListener("touchmove", onTouchMove, { passive: false });
    dom.addEventListener("touchend", onTouchEnd);
    dom.addEventListener("wheel", onWheel, { passive: false });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    let explodeProgress = 1;
    let lastRibbonExp = -1;
    let rafId = 0;
    let frameCount = 0;
    const tmpVec = new THREE.Vector3();

    const animate = () => {
      if (lastReset !== resetSignalRef.current) {
        lastReset = resetSignalRef.current;
        targetRotY = 0.25;
        targetRotX = 0.22;
        currentZoom = (container.clientWidth || 640) < 520 ? 8.3 : 6.6;
      }

      const targetExp = explodeRef.current ? 1 : 0;
      explodeProgress += (targetExp - explodeProgress) * (mq.matches ? 1 : 0.12);

      if (gltfParts.length > 0) {
        for (const part of gltfParts) {
          part.obj.position.y = part.baseY + explodeProgress * part.offset;
        }
      } else {
        // Interpolate each independent board cleanly between spaced internal bays and exploded view
        for (const b of boards) {
          b.group.position.lerpVectors(
            b.spec.basePosition,
            b.spec.explodedPosition,
            explodeProgress
          );
          const isSelected = b.spec.id === activeBoardRef.current;
          if (b.spec.id !== "enclosure") {
            b.group.scale.setScalar(isSelected ? 1.04 : 0.99);
          }
          for (const mat of b.highlightMaterials) {
            mat.emissive.setHex(isSelected ? 0x7f68eb : 0x000000);
            mat.emissiveIntensity = isSelected ? 0.24 : 0.0;
          }
        }

        // Animate exploded brushed-aluminum side rails, charcoal bezel/tray & corner screws
        if (enclosureBoard) {
          const g = enclosureBoard.group;
          const top = g.getObjectByName("enc-top");
          const bot = g.getObjectByName("enc-bottom");
          const front = g.getObjectByName("enc-front");
          const back = g.getObjectByName("enc-back");
          const left = g.getObjectByName("enc-left");
          const right = g.getObjectByName("enc-right");

          if (top) top.position.y = 0.56 + explodeProgress * 1.1;
          if (bot) bot.position.y = -0.78 - explodeProgress * 0.85;
          if (front) front.position.z = 0.8 + explodeProgress * 0.98;
          if (back) back.position.z = -0.8 - explodeProgress * 0.98;
          if (left) left.position.x = -1.03 - explodeProgress * 1.08;
          if (right) right.position.x = 1.03 + explodeProgress * 1.08;

          for (let s = 0; s < 4; s++) {
            const ts = g.getObjectByName(`enc-screw-top-${s}`);
            const bs = g.getObjectByName(`enc-screw-bot-${s}`);
            if (ts) ts.position.y = 0.68 + explodeProgress * 1.48;
            if (bs) bs.position.y = -0.86 - explodeProgress * 1.15;
          }
        }

        // Update inter-board relationship lines
        for (const lo of lineObjects) {
          const bFrom = boards.find((x) => x.spec.id === lo.fromBoardId);
          const bTo = boards.find((x) => x.spec.id === lo.toBoardId);
          if (bFrom && bTo) {
            const p1 = bFrom.connectorPortLocal
              .clone()
              .applyEuler(bFrom.group.rotation)
              .add(bFrom.group.position);
            const p2 = bTo.connectorPortLocal
              .clone()
              .applyEuler(bTo.group.rotation)
              .add(bTo.group.position);
            lo.line.geometry.setFromPoints([p1, p2]);
          }
        }

        // Update curved FPC ribbon geometries only when explode progress changes
        if (Math.abs(explodeProgress - lastRibbonExp) > 0.001) {
          lastRibbonExp = explodeProgress;
          for (const rm of ribbonMeshes) {
            const bFrom = boards.find((x) => x.spec.id === rm.spec.from);
            const bTo = boards.find((x) => x.spec.id === rm.spec.to);
            if (bFrom && bTo) {
              const p1 = rm.spec.fromLocal
                .clone()
                .applyEuler(bFrom.group.rotation)
                .add(bFrom.group.position);
              const p2 = rm.spec.toLocal
                .clone()
                .applyEuler(bTo.group.rotation)
                .add(bTo.group.position);
              rm.mesh.geometry.dispose();
              rm.mesh.geometry = buildRibbonGeometry(p1, p2, rm.spec.bowOut);
            }
          }
        }
      }

      if (!isDragging && !mq.matches) {
        targetRotY += 0.0018;
      }

      const rotAlpha = mq.matches ? 1 : 0.14;
      assembly.rotation.y += (targetRotY - assembly.rotation.y) * rotAlpha;
      assembly.rotation.x += (targetRotX - assembly.rotation.x) * rotAlpha;
      camera.position.set(0, 1.9, currentZoom);
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      // Project board callout coordinates every 2 frames when in modular concept mode
      frameCount += 1;
      if (gltfParts.length === 0 && (frameCount % 2 === 0 || mq.matches)) {
        assembly.updateMatrixWorld();
        const cw = container.clientWidth || 640;
        const ch = container.clientHeight || 460;
        const nextLabels: ProjectedBoardLabel[] = boards.map((b) => {
          tmpVec
            .copy(b.anchorLocal)
            .add(b.spec.labelOffset)
            .applyMatrix4(b.group.matrixWorld)
            .project(camera);
          const sx = (tmpVec.x * 0.5 + 0.5) * cw;
          const sy = (-tmpVec.y * 0.5 + 0.5) * ch;
          const inside =
            tmpVec.z < 1 && sx > 32 && sx < cw - 32 && sy > 24 && sy < ch - 24;
          return {
            id: b.spec.id,
            code: b.spec.code,
            title: b.spec.title,
            x: sx,
            y: sy,
            visible: inside,
          };
        });
        setProjectedLabels(nextLabels);
      }

      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("touchstart", onTouchStart);
      dom.removeEventListener("touchmove", onTouchMove);
      dom.removeEventListener("touchend", onTouchEnd);
      dom.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", handleResize);
      for (const rm of ribbonMeshes) {
        rm.mesh.geometry.dispose();
      }
      ribbonMatWhite.dispose();
      ribbonMatLav.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [tier, mcuFamily, viewMode, modelUrl]);

  return (
    <div className="rounded-3xl border border-[var(--vn-border)] bg-[#151518] p-4 sm:p-6 text-[var(--vn-warm-white)] shadow-2xl">
      {/* Controls Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("3d")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-spec text-xs transition ${
              viewMode === "3d"
                ? "bg-[var(--vn-lavender)] text-[var(--vn-obsidian)] font-medium"
                : "border border-white/15 text-[var(--vn-warm-white)]/80 hover:border-[var(--vn-lavender)]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {modelStatus === "gltf" ? "Hardware 3D Model" : "Modular 3D PCBs"}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("photo")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-spec text-xs transition ${
              viewMode === "photo"
                ? "bg-[var(--vn-lavender)] text-[var(--vn-obsidian)] font-medium"
                : "border border-white/15 text-[var(--vn-warm-white)]/80 hover:border-[var(--vn-lavender)]"
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Product Photography
          </button>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 font-spec text-[10px] uppercase text-[var(--vn-lavender)]">
            <Box className="h-3 w-3" />
            {modelStatus === "gltf"
              ? "GLB/GLTF Loaded"
              : modelStatus === "loading"
              ? "Loading 3D Model..."
              : `${boardSpecs.length || 4} Separate Modules`}
          </span>
        </div>

        {viewMode === "3d" && webglSupported ? (
          <div className="flex flex-wrap items-center gap-2">
            {modelStatus !== "gltf" ? (
              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-spec text-xs transition ${
                  showLabels
                    ? "border-[var(--vn-lavender)]/50 text-[var(--vn-lavender)]"
                    : "border-white/15 text-[var(--vn-warm-white)]/70"
                }`}
              >
                <Tag className="h-3.5 w-3.5" />
                Labels
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setExploded((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--vn-lavender)]/40 bg-[var(--vn-lavender)]/10 px-3.5 py-1.5 font-spec text-xs text-[var(--vn-lavender)] transition hover:bg-[var(--vn-lavender)] hover:text-[var(--vn-obsidian)]"
            >
              <Layers className="h-3.5 w-3.5" />
              {exploded ? labels.assembleLabel : labels.explodeLabel}
            </button>
            <button
              type="button"
              onClick={() => {
                resetSignalRef.current += 1;
                setExploded(true);
              }}
              aria-label={labels.resetViewLabel}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-spec text-xs text-[var(--vn-warm-white)]/80 transition hover:border-white/40"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {labels.resetViewLabel}
            </button>
          </div>
        ) : null}
      </div>

      {/* Viewport */}
      <div className="relative h-[380px] sm:h-[460px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111114]">
        {viewMode === "photo" ? (
          imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={`${productName} hardware photograph`}
              className="h-full w-full object-contain p-4"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
              <div className="mb-3 rounded-full border border-[var(--vn-lavender)]/30 bg-[var(--vn-lavender)]/10 px-3 py-1 font-spec text-[11px] uppercase tracking-widest text-[var(--vn-lavender)]">
                Photography Slot Placeholder
              </div>
              <p className="max-w-md text-sm text-[var(--vn-warm-white)]/75">
                Real studio photographs for <strong>{productName}</strong> have
                not been uploaded yet. Authorized administrators can upload
                hardware photos directly from the Admin Portal.
              </p>
            </div>
          )
        ) : webglSupported ? (
          <>
            <div
              ref={containerRef}
              className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
            />

            {/* Floating 3D Board Callout Labels */}
            {showLabels && modelStatus === "concept" ? (
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {projectedLabels.map((lbl) =>
                  lbl.visible ? (
                    <button
                      key={lbl.id}
                      type="button"
                      onClick={() => setActiveBoardId(lbl.id)}
                      style={{
                        transform: `translate3d(${lbl.x}px, ${lbl.y}px, 0) translate(-50%, -50%)`,
                      }}
                      className={`pointer-events-auto absolute left-0 top-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-spec text-[10px] tracking-wider backdrop-blur-md transition-colors ${
                        activeBoardId === lbl.id
                          ? "border-[var(--vn-lavender)] bg-[var(--vn-lavender)] text-[var(--vn-obsidian)] font-semibold shadow-lg"
                          : "border-white/20 bg-[#141418]/85 text-[var(--vn-warm-white)]/90 hover:border-[var(--vn-lavender)]"
                      }`}
                    >
                      <span className="opacity-70">{lbl.code}</span>
                      <span className="hidden sm:inline">{lbl.title}</span>
                    </button>
                  ) : null
                )}
              </div>
            ) : null}

            {reducedMotion ? (
              <div className="pointer-events-none absolute left-3 top-3 rounded-full border border-white/15 bg-black/60 px-3 py-1 font-spec text-[10px] text-[var(--vn-warm-white)]/75">
                Reduced motion active · Drag to inspect
              </div>
            ) : null}
          </>
        ) : (
          <Static3DFallback
            title={productName}
            tier={tier}
            mcu={mcuFamily}
            notice={labels.staticFallbackLabel}
          />
        )}
      </div>

      {/* Individual Modular Board Selector & Component Breakdown */}
      {boardSpecs.length > 0 && modelStatus !== "gltf" ? (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {boardSpecs.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setActiveBoardId(b.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-spec text-xs transition ${
                  activeBoardId === b.id
                    ? "bg-[var(--vn-lavender)] text-[var(--vn-obsidian)] font-medium"
                    : "border border-white/15 text-[var(--vn-warm-white)]/75 hover:border-[var(--vn-lavender)]/60"
                }`}
              >
                <span className="opacity-65">{b.code}</span>
                <span>{b.title}</span>
              </button>
            ))}
          </div>

          {activeBoard ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-spec text-[11px] uppercase tracking-widest text-[var(--vn-lavender)]">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>
                    {activeBoard.code} · {activeBoard.title}
                  </span>
                </div>
                <span className="font-spec text-[11px] text-[var(--vn-copper)]">
                  {activeBoard.subtitle}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {activeBoard.components.map((comp) => (
                  <span
                    key={comp}
                    className="rounded-full border border-white/15 bg-black/30 px-2.5 py-1 font-spec text-[11px] text-[var(--vn-warm-white)]/85"
                  >
                    {comp}
                  </span>
                ))}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[var(--vn-warm-white)]/75">
                {matchedDbHighlight ? `${matchedDbHighlight.detail} ` : ""}
                {activeBoard.verifiedNote}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="mt-3 font-spec text-[11px] text-[var(--vn-warm-white)]/55">
        {modelStatus === "gltf"
          ? `Loaded verified CAD/3D asset (${modelUrl})`
          : "Conceptual multi-PCB architecture — independent modules spaced apart with thin non-schematic relationship lines."}{" "}
        · {labels.rotateHint}
      </p>
    </div>
  );
}
