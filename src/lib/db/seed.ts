import type {
  CreateDocInput,
  CreateProductInput,
  LanguageRecord,
} from "./types";

export const SEED_LANGUAGES: LanguageRecord[] = [
  { code: "en", name: "English", native_name: "English", is_enabled: true, is_default: true, direction: "ltr" },
  { code: "hi", name: "Hindi", native_name: "हिन्दी", is_enabled: true, is_default: false, direction: "ltr" },
  { code: "mr", name: "Marathi", native_name: "मराठी", is_enabled: true, is_default: false, direction: "ltr" },
  { code: "fr", name: "French (Planned)", native_name: "Français", is_enabled: false, is_default: false, direction: "ltr" },
  { code: "de", name: "German (Planned)", native_name: "Deutsch", is_enabled: false, is_default: false, direction: "ltr" },
  { code: "es", name: "Spanish (Planned)", native_name: "Español", is_enabled: false, is_default: false, direction: "ltr" },
];

export const SEED_PRODUCTS: CreateProductInput[] = [
  {
    slug: "voltnest-compact-basic",
    name: "VoltNest Compact Basic",
    tagline: "Essential room light and fan intelligence in a compact form factor.",
    tier: "basic",
    mcu_family: "ESP8266 / ESP32",
    summary:
      "Compact controller designed for single-room light and fan automation with local-first control, voice command support, and custom AI assistant naming.",
    description:
      "VoltNest Compact Basic brings dependable, privacy-first automation to essential living spaces. Engineered around selectable ESP8266 or ESP32 controller options, it orchestrates room lights and fans locally inside your home network while letting your household assign a custom name to your AI assistant.",
    specs: [
      { label: "Form Factor", value: "Compact Basic Enclosure", status: "verified" },
      { label: "Hardware Options", value: "ESP8266 or ESP32 microcontroller options", status: "verified" },
      { label: "Controlled Loads", value: "Room lights and ceiling/room fans", status: "verified" },
      { label: "Control Architecture", value: "Local-first operation within home network", status: "verified" },
      { label: "AI Assistant Identity", value: "Customer-selectable assistant name", status: "verified" },
      { label: "Enclosure Dimensions & Electrical Ratings", value: "[PLACEHOLDER: Pending final certified production datasheet]", status: "placeholder" },
      { label: "Pricing / Availability", value: "Available via Standard Package or Quotation Request", status: "verified" },
    ],
    features: [
      "Voice-controlled operation for room lighting and fans",
      "Local-first command execution without mandatory cloud round-trips",
      "Privacy-first design philosophy",
      "Customer-selectable AI assistant wake name",
      "Available with ESP8266 or ESP32 silicon options",
    ],
    compatibility: [
      "Standard residential room lighting circuits",
      "Residential fan control setups",
      "Local Wi-Fi home network environments",
      "Compatible with VoltNest Standard Packages",
    ],
    highlights: [
      { key: "mcu", title: "Selectable ESP8266 / ESP32 Core", detail: "Handles local-first state logic and Wi-Fi orchestration inside your home boundary." },
      { key: "relay", title: "Light & Fan Switching Stage", detail: "Dedicated channels for switching and regulating everyday room lights and fans." },
      { key: "power", title: "Isolated Power Conditioning", detail: "Concept power regulation stage [PLACEHOLDER: exact electrical ratings pending lab verification]." },
      { key: "enclosure", title: "Compact Basic Housing", detail: "Minimalist architectural shell designed to sit unobtrusively near switchboards." },
    ],
    image_url: null,
    model_url: null,
    is_featured: true,
    is_published: true,
  },
  {
    slug: "voltnest-modular-pro",
    name: "VoltNest Modular Pro",
    tagline: "Expandable multi-zone controller architecture for growing smart homes.",
    tier: "pro",
    mcu_family: "ESP32",
    summary:
      "Modular Pro controller engineered around ESP32 silicon for expandable room light and fan automation, custom upgrades, and low-latency local-first intelligence.",
    description:
      "VoltNest Modular Pro is built for homes seeking architectural expandability. Featuring a modular controller architecture centered on ESP32 hardware options, Modular Pro supports multi-room light and fan orchestration, custom upgrade pathways, voice-led interactions, and customer-selectable AI assistant names—all grounded in local-first privacy.",
    specs: [
      { label: "Form Factor", value: "Modular Pro Expandable Architecture", status: "verified" },
      { label: "Hardware Options", value: "ESP32 primary architecture (ESP8266 leaf compatibility)", status: "verified" },
      { label: "Controlled Loads", value: "Expandable room lights & fan control modules", status: "verified" },
      { label: "Control Architecture", value: "Local-first orchestration with modular upgrade bus", status: "verified" },
      { label: "AI Assistant Identity", value: "Customer-selectable assistant name", status: "verified" },
      { label: "Module Dimensions & Load Capacities", value: "[PLACEHOLDER: Pending final certified production datasheet]", status: "placeholder" },
      { label: "Pricing / Availability", value: "Available via Custom Configuration & Quotation Request", status: "verified" },
    ],
    features: [
      "Modular hardware architecture supporting future custom upgrades",
      "ESP32 compute headroom for multi-zone voice & local automation",
      "Local-first control & privacy-first data boundaries",
      "Room light and fan orchestration across multiple living zones",
      "Customer-selectable AI assistant name",
    ],
    compatibility: [
      "Multi-room residential installations",
      "VoltNest Custom Upgrade expansion modules",
      "Local home networks with voice-enabled control surfaces",
    ],
    highlights: [
      { key: "mcu", title: "ESP32 Modular Compute Bay", detail: "Higher-headroom microcontroller stage supporting modular Pro expansion and local voice routing." },
      { key: "relay", title: "Modular Light & Fan Array", detail: "Expandable switching bays tailored for lights and fans across zones." },
      { key: "power", title: "Modular Bus & Power Spine", detail: "Connects base controller to future custom upgrade modules [PLACEHOLDER: exact bus specs pending]." },
      { key: "enclosure", title: "Modular Pro Chassis", detail: "Stackable industrial design engineered for clean expansion." },
    ],
    image_url: null,
    model_url: null,
    is_featured: true,
    is_published: true,
  },
  {
    slug: "voltnest-standard-package",
    name: "VoltNest Standard Home Package",
    tagline: "Curated turnkey bundle for foundational voice-led light and fan automation.",
    tier: "package",
    mcu_family: "ESP32 / ESP8266",
    summary:
      "Standard deployment package combining VoltNest controllers, local-first setup, and custom AI assistant naming for essential rooms.",
    description:
      "The VoltNest Standard Home Package provides a streamlined starting point for households transitioning beyond ordinary switches. It pairs verified Compact Basic or Modular Pro controller options with guided onboarding, custom AI assistant naming, and local-first control of primary lights and fans.",
    specs: [
      { label: "Package Tier", value: "Standard Package", status: "verified" },
      { label: "Hardware Options", value: "Configurable with ESP8266 or ESP32 controllers", status: "verified" },
      { label: "Scope", value: "Room light and fan automation + voice control setup", status: "verified" },
      { label: "Architecture", value: "Local-first & privacy-first configuration", status: "verified" },
      { label: "Exact Bundle Unit Count", value: "[PLACEHOLDER: Tailored per room count via quotation]", status: "placeholder" },
    ],
    features: [
      "Turnkey starting path for everyday rooms",
      "Includes customer-selectable AI assistant naming",
      "Choice of ESP32 or ESP8266 hardware options",
      "Upgradeable toward Modular Pro and Custom Upgrades",
    ],
    compatibility: [
      "Apartments and independent homes",
      "New setups and existing room switchboards (subject to site assessment)",
    ],
    highlights: [
      { key: "mcu", title: "Pre-Configured Controller Core", detail: "Prepared with your chosen ESP32 or ESP8266 controller option." },
      { key: "relay", title: "Light & Fan Room Bundle", detail: "Focused on the primary lighting and fan circuits you use every day." },
      { key: "enclosure", title: "Unified Architectural Finish", detail: "Designed to match calm Warm White and Charcoal interior palettes." },
    ],
    image_url: null,
    model_url: null,
    is_featured: true,
    is_published: true,
  },
  {
    slug: "voltnest-custom-upgrade",
    name: "VoltNest Custom Upgrade Suite",
    tagline: "Tailored hardware extensions and bespoke room automation configurations.",
    tier: "custom",
    mcu_family: "ESP32",
    summary:
      "Custom upgrade pathway allowing existing or new VoltNest households to scale modular Pro hardware, room zones, and personalized assistant workflows.",
    description:
      "No two architectural spaces live identically. VoltNest Custom Upgrades extend your Standard Package or Modular Pro deployment with tailored room coverage, hardware expansion options, and customized local-first automation behavior.",
    specs: [
      { label: "Tier", value: "Custom Upgrade", status: "verified" },
      { label: "Recommended Silicon", value: "ESP32 Modular Platform", status: "verified" },
      { label: "Capabilities", value: "Custom multi-room light/fan control & tailored AI persona", status: "verified" },
      { label: "Scope & Lead Time", value: "[PLACEHOLDER: Scoped individually through engineering quotation]", status: "placeholder" },
    ],
    features: [
      "Bespoke expansion on top of Compact Basic or Modular Pro foundations",
      "Tailored room-by-room light and fan mapping",
      "Custom AI assistant persona configuration",
      "Direct consultation via VoltNest Quotation Request",
    ],
    compatibility: [
      "Existing VoltNest Standard Package installations",
      "Custom residential architectures and renovations",
    ],
    highlights: [
      { key: "mcu", title: "ESP32 Expansion Logic", detail: "Scales Modular Pro architecture across custom room topologies." },
      { key: "power", title: "Custom Upgrade Interface", detail: "Modular extension pathway scoped to your home layout." },
      { key: "enclosure", title: "Bespoke Integration", detail: "Configured alongside our team during quotation review." },
    ],
    image_url: null,
    model_url: null,
    is_featured: false,
    is_published: true,
  },
];

export const SEED_DOCS: CreateDocInput[] = [
  {
    slug: "local-first-architecture-brief",
    title: "VoltNest Local-First & Privacy-First Architecture Brief",
    category: "Architecture",
    product_slug: null,
    summary:
      "Overview of how VoltNest prioritizes local-network command execution and privacy-conscious smart-home operation.",
    content_markdown: `# VoltNest Local-First & Privacy-First Architecture

## Core Principles
- **Local-First Control**: Room light and fan commands execute within your home's local boundary rather than depending exclusively on remote servers.
- **Privacy-First Design**: Household usage patterns are not treated as advertising telemetry.
- **Resilience**: Everyday room control remains responsive inside your local network.

> **Note**: Detailed network protocol diagrams and firmware release manifests are marked [PLACEHOLDER] until public firmware documentation is finalized.`,
    file_url: null,
    version: "v1.0",
    is_published: true,
  },
  {
    slug: "esp32-vs-esp8266-guide",
    title: "ESP32 & ESP8266 Hardware Selection Guide",
    category: "Hardware",
    product_slug: "voltnest-modular-pro",
    summary:
      "Verified comparison of when VoltNest deployments utilize ESP8266 versus ESP32 controller options.",
    content_markdown: `# Selecting ESP8266 vs ESP32 in VoltNest Systems

## ESP8266 Option
- Suited for streamlined, single-room **Compact Basic** light and fan nodes.
- Efficient local Wi-Fi control.

## ESP32 Option
- Recommended for **Modular Pro** and **Custom Upgrades**.
- Provides higher compute headroom for expandable zones and richer local voice orchestration.

> **Placeholder Notice**: Exact pin assignments, electrical load ratings, and PCB schematics will be published here once certified production boards are released.`,
    file_url: null,
    version: "v1.0",
    is_published: true,
  },
  {
    slug: "compact-basic-concept-manual",
    title: "VoltNest Compact Basic — Concept Overview & Setup Guide",
    category: "Product Manual",
    product_slug: "voltnest-compact-basic",
    summary:
      "Foundational guide for Compact Basic room light and fan automation with custom AI assistant naming.",
    content_markdown: `# VoltNest Compact Basic — Concept Overview

## Verified Capabilities
- Controls room lights and fans.
- Supports voice-controlled home automation.
- Available in ESP8266 or ESP32 hardware configurations.
- Supports customer-selectable AI assistant names.

## Installation & Electrical Specs
[PLACEHOLDER: Certified wiring diagrams, electrical safety limits, and physical dimensions will be uploaded via the Admin Dashboard prior to hardware shipping.]`,
    file_url: null,
    version: "v1.0-concept",
    is_published: true,
  },
  {
    slug: "custom-ai-assistant-naming",
    title: "Customer-Selectable AI Assistant Naming Guide",
    category: "User Experience",
    product_slug: "voltnest-standard-package",
    summary:
      "How households personalize their VoltNest AI assistant name for natural voice interaction.",
    content_markdown: `# Personalizing Your VoltNest AI Assistant

VoltNest allows customers to choose the name of their home's AI assistant instead of relying on a fixed generic wake word.

## Setting Your Preference
1. Choose your preferred assistant name during quotation or inside your **Customer Account** dashboard.
2. Your assistant persona pairs with voice commands for room lights and fans.
3. Local-first privacy ensures household preferences stay under your control.`,
    file_url: null,
    version: "v1.0",
    is_published: true,
  },
];

export const SEED_PLACEHOLDER_REVIEW = {
  author_name: "[PLACEHOLDER — Verified Customer Name]",
  location: "[City / Region Pending]",
  product_slug: "voltnest-compact-basic",
  rating: null,
  quote:
    "[PLACEHOLDER: VoltNest does not fabricate customer reviews. Genuine customer testimonials will appear here once collected and approved in the Admin Dashboard.]",
  status: "placeholder" as const,
  is_verified: false,
};
