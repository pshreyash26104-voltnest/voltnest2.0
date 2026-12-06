export interface Dictionary {
  brand: {
    name: string;
    tagline: string;
    foundation: string;
    placeholderNotice: string;
  };
  nav: {
    menuLabel: string;
    closeLabel: string;
    home: string;
    products: string;
    comparison: string;
    technology: string;
    howItWorks: string;
    about: string;
    team: string;
    vision: string;
    documentation: string;
    support: string;
    contact: string;
    account: string;
    admin: string;
    getStarted: string;
    aiAssistant: string;
    languageLabel: string;
  };
  hero: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    getStartedCta: string;
    scrollCue: string;
    pillars: {
      localFirst: string;
      voiceControl: string;
      hardware: string;
      customAi: string;
    };
  };
  home: {
    philosophyEyebrow: string;
    philosophyTitle: string;
    philosophyBody: string;
    hardwareEyebrow: string;
    hardwareTitle: string;
    hardwareBody: string;
    viewAllProducts: string;
    compareProducts: string;
    architecturalEyebrow: string;
    architecturalTitle: string;
    architecturalBody: string;
    trustEyebrow: string;
    trustTitle: string;
    trustBody: string;
    testimonialsTitle: string;
    testimonialsPlaceholder: string;
  };
  guided: {
    title: string;
    subtitle: string;
    pathATitle: string;
    pathADesc: string;
    pathAAction: string;
    pathBTitle: string;
    pathBDesc: string;
    pathBAction: string;
    pathCTitle: string;
    pathCDesc: string;
    pathCAction: string;
    back: string;
    next: string;
    finishEnquiry: string;
    stepRoomLabel: string;
    stepHardwareLabel: string;
    stepControlLabel: string;
    stepTierLabel: string;
    recommendationTitle: string;
    recommendationSubtitle: string;
  };
  products: {
    eyebrow: string;
    title: string;
    subtitle: string;
    filterAll: string;
    filterBasic: string;
    filterPro: string;
    filterPackage: string;
    filterCustom: string;
    chipsetAll: string;
    exploreDetails: string;
    addToCompare: string;
    selectedCompare: string;
    requestQuote: string;
    conceptVisualNotice: string;
    specsTitle: string;
    featuresTitle: string;
    compatibilityTitle: string;
    docsTitle: string;
    rotateHint: string;
    explodeLabel: string;
    assembleLabel: string;
    resetViewLabel: string;
    staticFallbackLabel: string;
  };
  compare: {
    eyebrow: string;
    title: string;
    subtitle: string;
    attributeCol: string;
    tierLabel: string;
    mcuLabel: string;
    formFactorLabel: string;
    roomLoadsLabel: string;
    voiceSupportLabel: string;
    architectureLabel: string;
    assistantNameLabel: string;
    upgradesLabel: string;
  };
  technology: {
    eyebrow: string;
    title: string;
    subtitle: string;
    localFirstTitle: string;
    localFirstBody: string;
    privacyTitle: string;
    privacyBody: string;
    siliconTitle: string;
    siliconBody: string;
    voiceTitle: string;
    voiceBody: string;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: Array<{ num: string; title: string; detail: string }>;
  };
  about: {
    eyebrow: string;
    title: string;
    subtitle: string;
    missionTitle: string;
    missionBody: string;
    visionTitle: string;
    visionBody: string;
    teamLink: string;
  };
  team: {
    eyebrow: string;
    title: string;
    subtitle: string;
    equalNote: string;
    roleLabel: string;
  };
  vision: {
    eyebrow: string;
    title: string;
    subtitle: string;
    manifesto: string[];
  };
  docs: {
    eyebrow: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    downloadSpec: string;
    versionLabel: string;
    noResults: string;
  };
  support: {
    eyebrow: string;
    title: string;
    subtitle: string;
    faqTitle: string;
    trustTitle: string;
    contactSupportCta: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    formTitle: string;
    typeEnquiry: string;
    typeQuotation: string;
    typeSupport: string;
    nameLabel: string;
    emailLabel: string;
    phoneLabel: string;
    productLabel: string;
    roomsLabel: string;
    assistantLabel: string;
    hardwareLabel: string;
    messageLabel: string;
    submitLabel: string;
    submittingLabel: string;
    successMessage: string;
    placeholderInfoTitle: string;
  };
  account: {
    eyebrow: string;
    title: string;
    loginTab: string;
    registerTab: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    assistantNameLabel: string;
    signInBtn: string;
    registerBtn: string;
    signOutBtn: string;
    dashboardTitle: string;
    savedEnquiriesTitle: string;
    profileTitle: string;
    saveProfileBtn: string;
  };
  assistant: {
    title: string;
    subtitle: string;
    placeholder: string;
    sendLabel: string;
    voiceListen: string;
    voiceStop: string;
    voiceUnsupported: string;
    fallbackBadge: string;
    liveBadge: string;
    welcomeMessage: string;
  };
  footer: {
    rights: string;
    privacyCommitment: string;
    exploreHeading: string;
    companyHeading: string;
    resourcesHeading: string;
  };
}

export const en: Dictionary = {
  brand: {
    name: "VOLTNEST",
    tagline: "Beyond Ordinary Living.",
    foundation: "VOLT NEST — BEYOND ORDINARY LIVING.",
    placeholderNotice:
      "Illustrative placeholder — verified company media, certifications, or business details will appear here once supplied.",
  },
  nav: {
    menuLabel: "MENU",
    closeLabel: "CLOSE",
    home: "Home",
    products: "Products",
    comparison: "Product Comparison",
    technology: "Technology",
    howItWorks: "How It Works",
    about: "About VoltNest",
    team: "Co-Founders",
    vision: "Our Vision",
    documentation: "Documentation",
    support: "Customer Support",
    contact: "Contact",
    account: "Customer Account",
    admin: "Admin Portal",
    getStarted: "Get Started",
    aiAssistant: "VoltNest AI",
    languageLabel: "Language",
  },
  hero: {
    eyebrow: "LOCAL-FIRST HOME AUTOMATION ARCHITECTURE",
    headlineLine1: "THE FUTURE",
    headlineLine2: "LIVES DIFFERENTLY.",
    subheadline:
      "Technology that transforms the way you experience your home—voice-guided light and fan intelligence engineered around local-first privacy, ESP32 & ESP8266 silicon, and an assistant you name yourself.",
    primaryCta: "Explore Products",
    secondaryCta: "Discover VoltNest",
    getStartedCta: "Get Started",
    scrollCue: "Scroll to inspect hardware",
    pillars: {
      localFirst: "Local-First Control",
      voiceControl: "Voice Lights & Fans",
      hardware: "ESP32 & ESP8266 Options",
      customAi: "Customer-Named AI",
    },
  },
  home: {
    philosophyEyebrow: "01 / ARCHITECTURAL THESIS",
    philosophyTitle: "Automation that belongs to your walls, not a distant cloud.",
    philosophyBody:
      "Every VoltNest controller is designed with local-first command execution and privacy-first architecture at its core. Your room lights and fans respond inside your home network with an AI assistant persona named by you.",
    hardwareEyebrow: "02 / MODULAR HARDWARE LINEUP",
    hardwareTitle: "From compact single-room units to modular Pro builds.",
    hardwareBody:
      "Select verified ESP32 or ESP8266 controller configurations across our Compact Basic unit, Modular Pro platform, Standard Packages, or Custom Upgrades.",
    viewAllProducts: "View Full Catalogue",
    compareProducts: "Compare Configurations",
    architecturalEyebrow: "03 / CUSTOM AI IDENTITY",
    architecturalTitle: "Name your home's intelligence.",
    architecturalBody:
      "Instead of forcing a generic wake word into your living room, VoltNest lets every household choose the name of their AI assistant—blending technical precision with personal warmth.",
    trustEyebrow: "04 / VERIFIED TRANSPARENCY",
    trustTitle: "Built on honest engineering—zero fabricated claims.",
    trustBody:
      "VoltNest publishes only verified capabilities, transparent placeholder markers where real photographs or legal filings are pending, and explicit privacy commitments.",
    testimonialsTitle: "Customer Voices",
    testimonialsPlaceholder:
      "Verified customer testimonials will be published here once real deployment feedback is collected and approved via the VoltNest Admin Dashboard.",
  },
  guided: {
    title: "Choose Your VoltNest Entry Path",
    subtitle:
      "Three direct ways to explore our hardware, understand local-first automation, or get a tailored configuration recommendation.",
    pathATitle: "Path A — Explore",
    pathADesc:
      "Jump directly into the complete hardware catalogue, inspect 3D concepts, and filter by Basic, Pro, or ESP silicon.",
    pathAAction: "Open Catalogue",
    pathBTitle: "Path B — Guided Experience",
    pathBDesc:
      "Step through how VoltNest transforms room lights, fans, voice commands, and local-first privacy in plain architectural stages.",
    pathBAction: "Launch Walkthrough",
    pathCTitle: "Path C — Personalized Recommendation",
    pathCDesc:
      "Answer four quick questions about your home and receive a matched VoltNest controller recommendation ready for enquiry.",
    pathCAction: "Start Matcher",
    back: "Back",
    next: "Continue",
    finishEnquiry: "Request Quotation with This Match",
    stepRoomLabel: "How many rooms or zones are you automating?",
    stepHardwareLabel: "Preferred controller silicon?",
    stepControlLabel: "Primary experience goal?",
    stepTierLabel: "Do you prefer compact or modular expandability?",
    recommendationTitle: "Your Matched VoltNest Configuration",
    recommendationSubtitle:
      "Based on your inputs, here is the verified VoltNest hardware match. Submit a quotation request below to discuss installation.",
  },
  products: {
    eyebrow: "HARDWARE & PACKAGES",
    title: "Engineered Controllers & Modular Upgrades",
    subtitle:
      "Every VoltNest system centers on dependable control of room lights and fans, voice intelligence, local-first operation, and your choice of ESP32 or ESP8266 hardware.",
    filterAll: "All Systems",
    filterBasic: "Compact Basic",
    filterPro: "Modular Pro",
    filterPackage: "Standard Packages",
    filterCustom: "Custom Upgrades",
    chipsetAll: "All Silicon",
    exploreDetails: "Inspect 3D & Specs",
    addToCompare: "Compare",
    selectedCompare: "In Comparison",
    requestQuote: "Request Quotation",
    conceptVisualNotice:
      "Illustrative 3D Concept — Real PCB geometry and studio photography can be uploaded via Admin once hardware enclosures are finalized.",
    specsTitle: "Verified Configuration Matrix",
    featuresTitle: "Core Capabilities",
    compatibilityTitle: "Environment & Compatibility",
    docsTitle: "Related Documentation",
    rotateHint: "Drag to orbit · Scroll or pinch to zoom · Click nodes to inspect",
    explodeLabel: "Exploded View",
    assembleLabel: "Assembled View",
    resetViewLabel: "Reset Camera",
    staticFallbackLabel: "Static Schematic Mode (WebGL disabled or reduced motion active)",
  },
  compare: {
    eyebrow: "SIDE-BY-SIDE MATRIX",
    title: "Compare VoltNest Configurations",
    subtitle:
      "Evaluate Compact Basic, Modular Pro, Standard Packages, and Custom Upgrades across verified architectural dimensions.",
    attributeCol: "Dimension",
    tierLabel: "Design Tier",
    mcuLabel: "Hardware Silicon Options",
    formFactorLabel: "Enclosure Architecture",
    roomLoadsLabel: "Controlled Room Loads",
    voiceSupportLabel: "Voice Automation",
    architectureLabel: "Control Architecture",
    assistantNameLabel: "AI Assistant Identity",
    upgradesLabel: "Upgrade Pathway",
  },
  technology: {
    eyebrow: "ENGINEERING & ARCHITECTURE",
    title: "Local-First Silicon Meets Editorial Restraint.",
    subtitle:
      "VoltNest combines ESP32 and ESP8266 microcontroller options with privacy-first local network orchestration and customer-selectable AI assistant names.",
    localFirstTitle: "Local-First Control Architecture",
    localFirstBody:
      "Room switches, light relays, and fan controls execute inside your local home boundary—minimizing external dependencies and keeping everyday living fast and resilient.",
    privacyTitle: "Privacy-First Product Design",
    privacyBody:
      "We design smart homes without treating household habits as data exhaust. Telemetry and personal identifiers stay under customer control.",
    siliconTitle: "ESP32 & ESP8266 Hardware Options",
    siliconBody:
      "Choose ESP8266 for streamlined compact room nodes or ESP32 for higher processing headroom, modular Pro expansion, and richer voice/local orchestration.",
    voiceTitle: "Voice Control & Custom Assistant Names",
    voiceBody:
      "Speak naturally to adjust room lights and fans—and personalize your home by choosing the AI assistant name that fits your family.",
  },
  howItWorks: {
    eyebrow: "THE CUSTOMER JOURNEY",
    title: "From Existing Wiring to Quiet Intelligence.",
    subtitle:
      "Four transparent stages from initial home assessment to personalized voice-controlled living.",
    steps: [
      {
        num: "01",
        title: "Select Your Controller & Silicon",
        detail:
          "Choose Compact Basic for essential room automation or Modular Pro for expandable multi-load installations, paired with ESP32 or ESP8266 options.",
      },
      {
        num: "02",
        title: "Name Your AI Assistant",
        detail:
          "Define a custom AI assistant identity during setup so your household interacts with a voice persona tailored to your home.",
      },
      {
        num: "03",
        title: "Local-First Room Integration",
        detail:
          "Controllers interface with room lights and fans on your local network, prioritizing responsiveness and privacy-first operation.",
      },
      {
        num: "04",
        title: "Expand with Custom Upgrades",
        detail:
          "Start with a Standard Package and evolve seamlessly through Modular Pro modules or Custom Upgrades as your space grows.",
      },
    ],
  },
  about: {
    eyebrow: "THE COMPANY",
    title: "Built to Elevate Everyday Spaces Beyond Ordinary Living.",
    subtitle:
      "VoltNest is a smart-home automation company dedicated to privacy-conscious hardware, voice-led room control, and thoughtful industrial design.",
    missionTitle: "Our Mission",
    missionBody:
      "To make voice-controlled light and fan automation dependable, local-first, and deeply personal—giving homeowners full ownership over both their hardware options and their AI assistant's identity.",
    visionTitle: "Our Vision",
    visionBody:
      "A future where architectural spaces respond effortlessly to the people inside them without surrendering household privacy to opaque cloud ecosystems.",
    teamLink: "Meet the Co-Founders",
  },
  team: {
    eyebrow: "CO-FOUNDERS",
    title: "Three Equal Co-Founders.",
    subtitle:
      "VoltNest is founded and led equally by three builders sharing responsibility for engineering, design, and product direction.",
    equalNote:
      "Per VoltNest company principles, all three co-founders serve as equal partners with no fabricated executive titles.",
    roleLabel: "Co-Founder",
  },
  vision: {
    eyebrow: "MANIFESTO",
    title: "Beyond Ordinary Living.",
    subtitle:
      "Why we rejected generic smart-home templates to engineer something calm, tactile, and private.",
    manifesto: [
      "Technology inside a home should feel architectural, not intrusive.",
      "Lights and fans are the pulse of daily comfort—they deserve local-first reliability rather than fragile cloud round-trips.",
      "Your assistant's name should belong to your household, not a global advertising brand.",
      "Compact Basic or Modular Pro—hardware should adapt to real rooms and grow through honest custom upgrades.",
    ],
  },
  docs: {
    eyebrow: "TECHNICAL LIBRARY",
    title: "Documentation, Guides & Spec Sheets",
    subtitle:
      "Explore architecture briefs, ESP32 & ESP8266 overview notes, and downloadable specification summaries.",
    searchPlaceholder: "Filter manuals by keyword or hardware...",
    downloadSpec: "Download Spec Sheet (.txt)",
    versionLabel: "Revision",
    noResults: "No documentation matched your filter.",
  },
  support: {
    eyebrow: "CUSTOMER CARE",
    title: "Support, Transparency & FAQs",
    subtitle:
      "Clear answers on VoltNest hardware options, local-first privacy, warranty placeholders, and direct engineering assistance.",
    faqTitle: "Frequently Asked Questions",
    trustTitle: "Privacy, Security & Warranty Transparency",
    contactSupportCta: "Open a Support Request",
  },
  contact: {
    eyebrow: "ENQUIRIES & QUOTATIONS",
    title: "Begin Your VoltNest Configuration.",
    subtitle:
      "Submit a general enquiry, request a tailored hardware quotation, or reach customer support.",
    formTitle: "Direct Enquiry & Quotation Form",
    typeEnquiry: "General Enquiry",
    typeQuotation: "Quotation Request",
    typeSupport: "Technical Support",
    nameLabel: "Full Name",
    emailLabel: "Email Address",
    phoneLabel: "Phone Number (Optional)",
    productLabel: "Product / Package Interest",
    roomsLabel: "Approximate Rooms / Zones",
    assistantLabel: "Preferred AI Assistant Name (Optional)",
    hardwareLabel: "Silicon Preference",
    messageLabel: "Project Details or Questions",
    submitLabel: "Submit Request",
    submittingLabel: "Sending...",
    successMessage:
      "Your request has been securely recorded. Reference ID:",
    placeholderInfoTitle: "Verified Company Channels (Placeholders Pending Official Filing)",
  },
  account: {
    eyebrow: "CUSTOMER PORTAL",
    title: "Your VoltNest Account",
    loginTab: "Sign In",
    registerTab: "Create Account",
    nameLabel: "Full Name",
    emailLabel: "Email Address",
    passwordLabel: "Password",
    assistantNameLabel: "Preferred AI Assistant Name",
    signInBtn: "Sign In",
    registerBtn: "Create Account",
    signOutBtn: "Sign Out",
    dashboardTitle: "Home Automation Profile",
    savedEnquiriesTitle: "Your Enquiries & Quotations",
    profileTitle: "Personalize Assistant & Locale",
    saveProfileBtn: "Save Preferences",
  },
  assistant: {
    title: "VoltNest Assistant",
    subtitle: "Ask about Basic vs Pro, ESP32/ESP8266, local-first privacy, or custom AI naming.",
    placeholder: "Ask a question about VoltNest...",
    sendLabel: "Send",
    voiceListen: "Voice Input",
    voiceStop: "Stop Listening",
    voiceUnsupported: "Voice input unavailable in this browser",
    fallbackBadge: "Verified Local Knowledge Mode",
    liveBadge: "Live AI Mode",
    welcomeMessage:
      "Welcome to VoltNest. Ask me to compare Compact Basic and Modular Pro, explain ESP32 vs ESP8266 options, or help choose a package.",
  },
  footer: {
    rights: "VoltNest. Built on verified specifications and transparent placeholders.",
    privacyCommitment: "Local-First · Privacy-First · Beyond Ordinary Living.",
    exploreHeading: "Explore",
    companyHeading: "Company",
    resourcesHeading: "Account & Trust",
  },
};
