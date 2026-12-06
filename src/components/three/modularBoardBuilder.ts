import * as THREE from "three";
import {
  addCylindricalDiode,
  addElectrolyticCapacitor,
  addEspRfModule,
  addGlassFuseInClips,
  addIndustrialRelay,
  addPhoenixScrewTerminal,
  addPinHeaderStrip,
  addRoundedPcbWithStandoffs,
  addShieldedIoPort,
  addShroudedIdcHeader,
  addSmdPassivesRow,
  addSoicIc,
  addTactileSwitch,
  addToroidalInductor,
  addZifFpcConnector,
  buildExtrudedAluminumRail,
  buildMachineScrew,
  buildMoldedBezelFrame,
  buildMoldedBottomTray,
  createComponentPalette,
} from "./componentPrimitives.ts";

export type BoardId =
  | "controller"
  | "relay"
  | "power"
  | "expansion"
  | "connectors"
  | "enclosure";

export interface ModularBoardSpec {
  id: BoardId;
  code: string;
  title: string;
  subtitle: string;
  components: string[];
  verifiedNote: string;
  basePosition: THREE.Vector3;
  explodedPosition: THREE.Vector3;
  tilt: THREE.Euler;
  labelOffset: THREE.Vector3;
}

export interface BuiltBoard {
  spec: ModularBoardSpec;
  group: THREE.Group;
  anchorLocal: THREE.Vector3;
  connectorPortLocal: THREE.Vector3;
  highlightMaterials: THREE.MeshStandardMaterial[];
}

export interface RibbonBridgeSpec {
  from: BoardId;
  to: BoardId;
  fromLocal: THREE.Vector3;
  toLocal: THREE.Vector3;
  bowOut: THREE.Vector3;
  isLavender?: boolean;
}

export function buildModularProductBoards(params: {
  tier: "basic" | "pro" | "package" | "custom";
  mcuFamily: string;
}): {
  boards: BuiltBoard[];
  links: Array<{ from: BoardId; to: BoardId; color: number }>;
  ribbons: RibbonBridgeSpec[];
} {
  const pal = createComponentPalette();
  const isCompact = params.tier === "basic";
  const isEsp32Primary = params.mcuFamily.toUpperCase().includes("ESP32");
  const boards: BuiltBoard[] = [];

  // 1. INDEPENDENT MAIN CONTROLLER PCB (Top of modular stack, emerald FR4 + RF module + shielded ports)
  {
    const group = new THREE.Group();
    const w = 1.66;
    const d = 1.24;
    const t = 0.062;
    const baseMat = addRoundedPcbWithStandoffs(
      group,
      w,
      d,
      t,
      "controller",
      pal,
      "PCB-01"
    );

    addEspRfModule(
      group,
      -0.34,
      t / 2,
      -0.06,
      isEsp32Primary ? "ESP32 / 8266" : "ESP8266",
      "controller",
      pal
    );

    // Shielded rear I/O cages & USB-C port (like the brushed silver blocks on the top board)
    addShieldedIoPort(group, 0.25, t / 2, -d / 2 + 0.14, 0.24, 0.14, 0.22, "controller", pal);
    addShieldedIoPort(group, 0.56, t / 2, -d / 2 + 0.14, 0.22, 0.13, 0.22, "controller", pal);
    addShieldedIoPort(group, w / 2 - 0.11, t / 2, 0.05, 0.18, 0.075, 0.22, "controller", pal);

    // Main QFP/SOIC support logic IC + SMD capacitors
    addSoicIc(group, 0.2, t / 2, 0.14, 7, "controller", pal, Math.PI / 2);
    addElectrolyticCapacitor(group, -0.62, t / 2, 0.34, 0.075, 0.17, "controller", pal);
    addElectrolyticCapacitor(group, -0.44, t / 2, 0.36, 0.065, 0.15, "controller", pal);

    addTactileSwitch(group, 0.56, t / 2, 0.36, "controller", pal);
    addSmdPassivesRow(group, 0.12, t / 2, -0.22, 4, false, "controller", pal);
    addSmdPassivesRow(group, 0.38, t / 2, 0.32, 3, true, "controller", pal);

    // Lavender local-first status LED
    const statusLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.026, 0.04),
      pal.lavenderAccent
    );
    statusLed.position.set(0.45, t / 2 + 0.013, 0.06);
    statusLed.userData = { boardId: "controller" };
    group.add(statusLed);

    // Gold GPIO pin headers + ZIF FPC connector on edge
    addPinHeaderStrip(group, 8, -0.22, t / 2, -d / 2 + 0.14, false, "controller", pal);
    addZifFpcConnector(group, w / 2 - 0.1, t / 2, 0.34, 0, "controller", pal);

    const spec: ModularBoardSpec = {
      id: "controller",
      code: "PCB-01",
      title: `${isEsp32Primary ? "ESP32 / ESP8266" : "ESP8266"} Controller Board`,
      subtitle: "Independent Logic & Local Wi-Fi PCB",
      components: [
        `${params.mcuFamily} Castellated RF Module & Meander Antenna`,
        "Shielded Service & I/O Receptacles",
        "QFP/SOIC Bridge IC & Tactile Button",
        "SMD Electrolytic Cans & Gold GPIO Headers",
        "ZIF Ribbon Interface Socket",
      ],
      verifiedNote:
        "Conceptual independent controller PCB reflecting verified ESP32 / ESP8266 hardware options. Exact layouts and pinouts are placeholders.",
      basePosition: new THREE.Vector3(-0.08, 0.42, -0.04),
      explodedPosition: new THREE.Vector3(-0.14, 0.88, -0.08),
      tilt: new THREE.Euler(0.05, -0.08, 0.03),
      labelOffset: new THREE.Vector3(-0.85, 0.38, 0),
    };

    boards.push({
      spec,
      group,
      anchorLocal: new THREE.Vector3(0, 0.22, 0),
      connectorPortLocal: new THREE.Vector3(w / 2 - 0.1, 0, 0.34),
      highlightMaterials: [baseMat],
    });
  }

  // 2. INDEPENDENT RELAY SWITCHING PCB (Upper-mid tier, offset horizontally & tilted slightly differently)
  {
    const group = new THREE.Group();
    const relayCount = isCompact ? 2 : 4;
    const w = 1.68;
    const d = 1.24;
    const t = 0.062;
    const baseMat = addRoundedPcbWithStandoffs(
      group,
      w,
      d,
      t,
      "relay",
      pal,
      "PCB-02"
    );

    for (let i = 0; i < relayCount; i++) {
      const rx =
        relayCount === 2 ? (i - 0.5) * 0.52 : (i - 1.5) * 0.36;
      addIndustrialRelay(group, rx, t / 2, -0.14, "relay", pal, i);
      addSoicIc(group, rx, t / 2, 0.24, 2, "relay", pal, Math.PI / 2);
      addCylindricalDiode(group, rx, t / 2, 0.1, "relay", pal);
    }

    addPhoenixScrewTerminal(
      group,
      relayCount,
      w / 2 - 0.15,
      t / 2,
      0.08,
      "relay",
      pal
    );
    addZifFpcConnector(group, -w / 2 + 0.1, t / 2, 0.32, 0, "relay", pal);

    const spec: ModularBoardSpec = {
      id: "relay",
      code: "PCB-02",
      title: "Relay Switching Board",
      subtitle: "Separate Room Light & Fan Load PCB",
      components: [
        `${relayCount}x Chamfered Light/Fan Relays (Concept)`,
        "Optocoupler Isolators & Flyback Diodes",
        "Phoenix Copper-Cage Screw Terminals",
        "ZIF Ribbon Control Header",
      ],
      verifiedNote:
        "Independent relay board dedicated to room lights and fans. Load ratings remain placeholders pending certified datasheets.",
      basePosition: new THREE.Vector3(0.08, 0.06, 0.04),
      explodedPosition: new THREE.Vector3(0.18, 0.24, 0.12),
      tilt: new THREE.Euler(-0.04, 0.1, -0.03),
      labelOffset: new THREE.Vector3(0.95, 0.32, 0),
    };

    boards.push({
      spec,
      group,
      anchorLocal: new THREE.Vector3(0, 0.26, 0),
      connectorPortLocal: new THREE.Vector3(-w / 2 + 0.1, 0, 0.32),
      highlightMaterials: [baseMat],
    });
  }

  // 3. INDEPENDENT POWER-MANAGEMENT PCB (Lower tier, distinct tilt & offset)
  {
    const group = new THREE.Group();
    const w = 1.62;
    const d = 1.2;
    const t = 0.062;
    const baseMat = addRoundedPcbWithStandoffs(
      group,
      w,
      d,
      t,
      "power",
      pal,
      "PCB-03"
    );

    const isoModule = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.22, 0.44),
      pal.charcoalPolymer
    );
    isoModule.position.set(-0.26, t / 2 + 0.11, -0.06);
    isoModule.userData = { boardId: "power" };
    group.add(isoModule);

    const kaptonWrap = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.06, 0.45),
      pal.ceramicTan
    );
    kaptonWrap.position.set(-0.26, t / 2 + 0.12, -0.06);
    group.add(kaptonWrap);

    addToroidalInductor(group, 0.24, t / 2, -0.22, "power", pal);
    addElectrolyticCapacitor(group, 0.22, t / 2, 0.24, 0.08, 0.22, "power", pal);
    addElectrolyticCapacitor(group, 0.42, t / 2, 0.24, 0.068, 0.18, "power", pal);
    addGlassFuseInClips(group, -0.24, t / 2, 0.34, "power", pal);

    addPhoenixScrewTerminal(group, 2, -w / 2 + 0.15, t / 2, -0.04, "power", pal);
    addZifFpcConnector(group, w / 2 - 0.1, t / 2, -0.24, 0, "power", pal);

    const spec: ModularBoardSpec = {
      id: "power",
      code: "PCB-03",
      title: "Power-Management Board",
      subtitle: "Separate Regulation & Conditioning PCB",
      components: [
        "Isolated Power Stage (Concept)",
        "Copper-Wound Toroidal Inductor",
        "Aluminum Radial Electrolytic Capacitors",
        "Glass Fuse in Clips & Mains Terminals",
      ],
      verifiedNote:
        "Physically separated power-management PCB. Certified electrical specs are placeholders until lab verification.",
      basePosition: new THREE.Vector3(-0.06, -0.28, 0.02),
      explodedPosition: new THREE.Vector3(-0.16, -0.44, -0.08),
      tilt: new THREE.Euler(0.06, -0.1, -0.02),
      labelOffset: new THREE.Vector3(-0.95, -0.05, 0),
    };

    boards.push({
      spec,
      group,
      anchorLocal: new THREE.Vector3(0, 0.22, 0),
      connectorPortLocal: new THREE.Vector3(w / 2 - 0.1, 0, -0.24),
      highlightMaterials: [baseMat],
    });
  }

  // 4. INDEPENDENT I/O & EXPANSION PCB (Applicable for Modular Pro, Standard Package, Custom Upgrade)
  if (!isCompact) {
    const group = new THREE.Group();
    const w = 1.62;
    const d = 1.18;
    const t = 0.062;
    const baseMat = addRoundedPcbWithStandoffs(
      group,
      w,
      d,
      t,
      "expansion",
      pal,
      "PCB-04"
    );

    addShroudedIdcHeader(group, -w / 2 + 0.24, t / 2, 0, "expansion", pal);
    addSoicIc(group, 0.0, t / 2, -0.06, 8, "expansion", pal, Math.PI / 2);

    const xtal = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.04, 0.06),
      pal.aluminum
    );
    xtal.position.set(0.02, t / 2 + 0.02, 0.22);
    xtal.userData = { boardId: "expansion" };
    group.add(xtal);

    addPinHeaderStrip(group, 6, 0.34, t / 2, -0.24, false, "expansion", pal);
    addPinHeaderStrip(group, 6, 0.34, t / 2, 0.24, false, "expansion", pal);

    const jumper = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.07, 0.055),
      pal.lavenderAccent
    );
    jumper.position.set(0.26, t / 2 + 0.06, -0.24);
    jumper.userData = { boardId: "expansion" };
    group.add(jumper);

    addZifFpcConnector(group, -w / 2 + 0.1, t / 2, 0.34, 0, "expansion", pal);

    const spec: ModularBoardSpec = {
      id: "expansion",
      code: "PCB-04",
      title: "I/O & Expansion Board",
      subtitle: "Modular Upgrade & Auxiliary Interface PCB",
      components: [
        "Shrouded 2x5 IDC Bus Header",
        "SOIC Bus Logic IC & Metal Crystal",
        "Auxiliary I/O Headers & Lavender Shunt",
        "ZIF Ribbon Interface Socket",
      ],
      verifiedNote:
        "Dedicated expansion PCB supporting VoltNest Modular Pro and Custom Upgrade pathways.",
      basePosition: new THREE.Vector3(0.06, -0.58, 0.04),
      explodedPosition: new THREE.Vector3(0.16, -0.98, 0.14),
      tilt: new THREE.Euler(-0.05, 0.09, 0.03),
      labelOffset: new THREE.Vector3(0.95, -0.15, 0),
    };

    boards.push({
      spec,
      group,
      anchorLocal: new THREE.Vector3(0, 0.2, 0),
      connectorPortLocal: new THREE.Vector3(-w / 2 + 0.1, 0, 0.34),
      highlightMaterials: [baseMat],
    });
  }

  // 5. SEPARATE KEYED CONNECTOR & HARNESS MODULE
  {
    const group = new THREE.Group();
    const housingMat = pal.warmPolymer.clone();

    for (const [idx, oz] of [-0.22, 0.22].entries()) {
      const plug = new THREE.Group();
      plug.position.set(0, 0, oz);

      const mainBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.12, 0.28),
        housingMat
      );
      mainBody.userData = { boardId: "connectors" };
      plug.add(mainBody);

      const latch = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.04, 0.12),
        pal.lavenderAccent
      );
      latch.position.set(0, 0.07, 0);
      latch.userData = { boardId: "connectors" };
      plug.add(latch);

      for (let p = 0; p < 4; p++) {
        const px = (p - 1.5) * 0.042;
        const pin = new THREE.Mesh(
          new THREE.BoxGeometry(0.02, 0.02, 0.36),
          pal.gold
        );
        pin.position.set(px, 0, 0);
        pin.userData = { boardId: "connectors" };
        plug.add(pin);
      }

      if (idx === 0) {
        const collar = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.035, 0.08),
          pal.copper
        );
        collar.position.set(0, -0.07, 0);
        plug.add(collar);
      }
      group.add(plug);
    }

    const spec: ModularBoardSpec = {
      id: "connectors",
      code: "MOD-05",
      title: "Connectors & FPC Ribbons",
      subtitle: "Keyed JST Blocks & Flat-Flex Bridges",
      components: [
        "Keyed Warm-White Connector Housings",
        "Curved Flat-Flex Ribbon Cables (FPC)",
        "Crimped Gold Contact Pins & Latches",
      ],
      verifiedNote:
        "Separate pluggable connector modules and conceptual flat-flex ribbons linking independent PCBs.",
      basePosition: new THREE.Vector3(1.08, 0.12, 0.08),
      explodedPosition: new THREE.Vector3(1.42, 0.22, 0.22),
      tilt: new THREE.Euler(0.06, -0.18, 0.08),
      labelOffset: new THREE.Vector3(0.25, 0.34, 0),
    };

    boards.push({
      spec,
      group,
      anchorLocal: new THREE.Vector3(0, 0.18, 0),
      connectorPortLocal: new THREE.Vector3(-0.14, 0, 0),
      highlightMaterials: [housingMat],
    });
  }

  // 6. EXPLODED BRUSHED ALUMINUM & CHARCOAL ENCLOSURE + FASTENERS
  {
    const group = new THREE.Group();
    const ew = 2.02;
    const ed = 1.56;
    const railH = 0.62;

    const topBezel = buildMoldedBezelFrame(ew, ed, "enclosure", pal);
    topBezel.name = "enc-top";
    topBezel.position.set(0, 0.72, 0);
    group.add(topBezel);

    const bottomTray = buildMoldedBottomTray(ew, ed, "enclosure", pal);
    bottomTray.name = "enc-bottom";
    bottomTray.position.set(0, -0.78, 0);
    group.add(bottomTray);

    const frontRail = buildExtrudedAluminumRail(ew - 0.08, railH, "enclosure", pal);
    frontRail.name = "enc-front";
    frontRail.position.set(0, 0, ed / 2 + 0.02);
    group.add(frontRail);

    const backRail = buildExtrudedAluminumRail(ew - 0.08, railH, "enclosure", pal);
    backRail.name = "enc-back";
    backRail.rotation.y = Math.PI;
    backRail.position.set(0, 0, -ed / 2 - 0.02);
    group.add(backRail);

    const leftRail = buildExtrudedAluminumRail(ed - 0.08, railH, "enclosure", pal);
    leftRail.name = "enc-left";
    leftRail.rotation.y = -Math.PI / 2;
    leftRail.position.set(-ew / 2 - 0.02, 0, 0);
    group.add(leftRail);

    const rightRail = buildExtrudedAluminumRail(ed - 0.08, railH, "enclosure", pal);
    rightRail.name = "enc-right";
    rightRail.rotation.y = Math.PI / 2;
    rightRail.position.set(ew / 2 + 0.02, 0, 0);
    group.add(rightRail);

    // Floating corner machine screws aligned to bezel & tray
    const screwOffsets: Array<[number, number]> = [
      [-ew / 2 + 0.14, -ed / 2 + 0.14],
      [ew / 2 - 0.14, -ed / 2 + 0.14],
      [-ew / 2 + 0.14, ed / 2 - 0.14],
      [ew / 2 - 0.14, ed / 2 - 0.14],
    ];
    screwOffsets.forEach(([sx, sz], idx) => {
      const topScrew = buildMachineScrew("enclosure", pal);
      topScrew.name = `enc-screw-top-${idx}`;
      topScrew.position.set(sx, 0.95, sz);
      group.add(topScrew);

      const botScrew = buildMachineScrew("enclosure", pal);
      botScrew.name = `enc-screw-bot-${idx}`;
      botScrew.rotation.x = Math.PI;
      botScrew.position.set(sx, -0.95, sz);
      group.add(botScrew);
    });

    const spec: ModularBoardSpec = {
      id: "enclosure",
      code: "ENC-06",
      title: "Aluminum & Charcoal Enclosure",
      subtitle: "Extruded Side Rails, Bezel & Fasteners",
      components: [
        "Molded Matte Charcoal Top Bezel & Base Tray",
        "4x Brushed Extruded Aluminum Side Rails",
        "Internal PCB Guide Ribs & Corner Bosses",
        "Anodized Gunmetal Machine Screws",
      ],
      verifiedNote:
        "Conceptual modular enclosure illustrating VoltNest's architectural Charcoal & brushed metal finish.",
      basePosition: new THREE.Vector3(0, 0, 0),
      explodedPosition: new THREE.Vector3(0, 0, 0),
      tilt: new THREE.Euler(0, 0, 0),
      labelOffset: new THREE.Vector3(0, 1.55, 0),
    };

    boards.push({
      spec,
      group,
      anchorLocal: new THREE.Vector3(0, 0.25, 0),
      connectorPortLocal: new THREE.Vector3(0, 0, 0),
      highlightMaterials: [pal.matteChassis],
    });
  }

  const links: Array<{ from: BoardId; to: BoardId; color: number }> = [
    { from: "controller", to: "connectors", color: 0xb5a5ff },
    { from: "connectors", to: "relay", color: 0xb5a5ff },
    { from: "power", to: "connectors", color: 0xc49b6e },
  ];

  const ribbons: RibbonBridgeSpec[] = [
    {
      from: "controller",
      to: "relay",
      fromLocal: new THREE.Vector3(0.73, 0.02, 0.34),
      toLocal: new THREE.Vector3(-0.74, 0.02, 0.32),
      bowOut: new THREE.Vector3(0, 0.14, 0.42),
      isLavender: true,
    },
    {
      from: "relay",
      to: "power",
      fromLocal: new THREE.Vector3(-0.74, 0.02, -0.22),
      toLocal: new THREE.Vector3(0.71, 0.02, -0.24),
      bowOut: new THREE.Vector3(0, -0.1, -0.38),
      isLavender: false,
    },
  ];

  if (!isCompact) {
    links.push({ from: "connectors", to: "expansion", color: 0xb5a5ff });
    ribbons.push({
      from: "power",
      to: "expansion",
      fromLocal: new THREE.Vector3(0.71, 0.02, 0.28),
      toLocal: new THREE.Vector3(-0.71, 0.02, 0.34),
      bowOut: new THREE.Vector3(0, -0.1, 0.36),
      isLavender: true,
    });
  }

  return { boards, links, ribbons };
}
