import { getDatabase } from "./db";
import type { Locale } from "@/i18n/config";

export interface AssistantReply {
  reply: string;
  mode: "live_ai" | "local_verified_fallback";
  suggestedLinks: Array<{ label: string; href: string }>;
}

function hasAny(text: string, words: string[]): boolean {
  return words.some((w) => text.includes(w));
}

async function buildLocalFallback(
  message: string,
  locale: Locale
): Promise<AssistantReply> {
  const db = await getDatabase();
  const q = message.trim().toLowerCase();
  const [products, docs] = await Promise.all([
    db.listProducts(false),
    db.listDocs(false),
  ]);
  const prefix = `/${locale}`;

  // 1. Greetings
  if (
    /^(hi|hello|hey|hii|hola|namaste|namaskar|good\s+(morning|afternoon|evening))\b/i.test(
      q
    ) ||
    hasAny(q, ["नमस्ते", "नमस्कार", "हॅलो"])
  ) {
    return {
      mode: "local_verified_fallback",
      reply:
        locale === "hi"
          ? "नमस्ते! मैं VoltNest सहायक हूँ। मैं Compact Basic और Modular Pro की तुलना, आपके घर के लिए सही सिस्टम के सुझाव, ESP32/ESP8266 विकल्प, या कोटेशन अनुरोध में आपकी मदद कर सकता हूँ।"
          : locale === "mr"
          ? "नमस्कार! मी VoltNest सहाय्यक आहे. मी Compact Basic व Modular Pro ची तुलना, योग्य प्रणालीची शिफारस, ESP32/ESP8266 पर्याय किंवा कोटेशनसाठी मदत करू शकतो."
          : "Hello! I am the VoltNest Assistant (running in Verified Local Knowledge Mode). I can recommend a controller for your rooms, compare Compact Basic vs. Modular Pro, explain ESP32 vs. ESP8266 options, discuss local-first privacy & custom AI naming, or help you request a quotation.",
      suggestedLinks: [
        { label: "Explore Products", href: `${prefix}/products` },
        { label: "Compare Configurations", href: `${prefix}/compare` },
        { label: "Request Quotation", href: `${prefix}/contact?type=quotation` },
      ],
    };
  }

  // 2. Co-founders / About / Vision
  if (
    hasAny(q, [
      "founder",
      "team",
      "who built",
      "who made",
      "who started",
      "shreyash",
      "aditya",
      "prajwal",
      "about voltnest",
      "vision",
      "mission",
      "संस्थापक",
    ])
  ) {
    return {
      mode: "local_verified_fallback",
      reply:
        locale === "hi"
          ? "VoltNest के तीन समान सह-संस्थापक हैं: Shreyash Patil, Aditya Shinde और Prajwal Marthe। कंपनी के सिद्धांतों के अनुसार सभी समान भागीदार हैं।"
          : locale === "mr"
          ? "VoltNest चे तीन समान सह-संस्थापक आहेत: Shreyash Patil, Aditya Shinde आणि Prajwal Marthe."
          : "VoltNest is founded and led equally by three co-founders: Shreyash Patil, Aditya Shinde, and Prajwal Marthe. Per company policy, all three serve as equal partners with no invented executive titles. VoltNest's mission is Beyond Ordinary Living—privacy-first, local-first home automation.",
      suggestedLinks: [
        { label: "Meet Co-Founders", href: `${prefix}/team` },
        { label: "About VoltNest", href: `${prefix}/about` },
        { label: "Our Vision", href: `${prefix}/vision` },
      ],
    };
  }

  // 3. Guided Product Recommendation (by room count / BHK / home size)
  if (
    hasAny(q, [
      "recommend",
      "suggest",
      "which product",
      "which controller",
      "best for",
      "room",
      "bhk",
      "flat",
      "apartment",
      "house",
      "home",
      "choose",
      "सुझाव",
      "शिफारस",
    ]) &&
    !hasAny(q, ["compare", "difference", "vs"])
  ) {
    const isWholeHome = hasAny(q, ["4", "5", "6", "whole", "villa", "custom"]);
    const isMultiRoom = hasAny(q, ["2", "3", "multi", "expand"]);
    const isSingle = hasAny(q, ["1", "single", "studio", "one room", "small", "compact"]);
    const wantsEsp8266 = q.includes("8266");

    if (isSingle || wantsEsp8266) {
      const target = products.find((p) => p.tier === "basic") || products[0];
      return {
        mode: "local_verified_fallback",
        reply: `For a single room or streamlined setup, I recommend ${target?.name ?? "VoltNest Compact Basic"} (${target?.mcu_family ?? "ESP8266 / ESP32"}). It controls room lights and fans with local-first privacy, voice commands, and a custom AI assistant name.`,
        suggestedLinks: [
          {
            label: `Inspect ${target?.name ?? "Compact Basic"}`,
            href: `${prefix}/products/${target?.slug ?? "voltnest-compact-basic"}`,
          },
          {
            label: "Request Quotation",
            href: `${prefix}/contact?type=quotation&product=${encodeURIComponent(target?.slug ?? "voltnest-compact-basic")}`,
          },
        ],
      };
    }

    if (isWholeHome) {
      const target =
        products.find((p) => p.tier === "custom") ||
        products.find((p) => p.tier === "pro") ||
        products[0];
      return {
        mode: "local_verified_fallback",
        reply: `For whole-home or custom multi-zone layouts, I recommend ${target?.name ?? "VoltNest Custom Upgrade Suite"} built on ESP32 silicon. It scales modular hardware across tailored rooms with local-first privacy.`,
        suggestedLinks: [
          {
            label: `Inspect ${target?.name ?? "Custom Upgrade"}`,
            href: `${prefix}/products/${target?.slug ?? "voltnest-custom-upgrade"}`,
          },
          {
            label: "Request Custom Quote",
            href: `${prefix}/contact?type=quotation&product=${encodeURIComponent(target?.slug ?? "voltnest-custom-upgrade")}`,
          },
        ],
      };
    }

    if (isMultiRoom) {
      const target = products.find((p) => p.tier === "pro") || products[0];
      return {
        mode: "local_verified_fallback",
        reply: `For 2–3 rooms or expandable setups, I recommend ${target?.name ?? "VoltNest Modular Pro"} (${target?.mcu_family ?? "ESP32"}). It supports modular room light and fan orchestration, voice commands, and future custom upgrades.`,
        suggestedLinks: [
          {
            label: `Inspect ${target?.name ?? "Modular Pro"}`,
            href: `${prefix}/products/${target?.slug ?? "voltnest-modular-pro"}`,
          },
          {
            label: "Request Quotation",
            href: `${prefix}/contact?type=quotation&product=${encodeURIComponent(target?.slug ?? "voltnest-modular-pro")}`,
          },
        ],
      };
    }

    return {
      mode: "local_verified_fallback",
      reply:
        "To match the right VoltNest system: choose Compact Basic (ESP8266/ESP32) for single-room light & fan control, Standard Home Package for an essential starter bundle, Modular Pro (ESP32) for expandable multi-room setups, or Custom Upgrades for tailored whole-home layouts.",
      suggestedLinks: [
        { label: "Compare Configurations", href: `${prefix}/compare` },
        { label: "How It Works", href: `${prefix}/how-it-works` },
        { label: "Request Quotation", href: `${prefix}/contact?type=quotation` },
      ],
    };
  }

  // 4. ESP32 vs ESP8266 silicon options
  if (hasAny(q, ["esp32", "esp8266", "chip", "hardware", "silicon", "pcb", "board", "mcu"])) {
    return {
      mode: "local_verified_fallback",
      reply:
        "VoltNest offers verified ESP8266 and ESP32 controller options. ESP8266 suits streamlined Compact Basic single-room light & fan nodes, while ESP32 powers Modular Pro and Custom Upgrade builds needing multi-zone headroom and richer local orchestration. Exact electrical ratings and final PCB layouts remain marked as placeholders until production datasheet release.",
      suggestedLinks: [
        { label: "Technology Architecture", href: `${prefix}/technology` },
        { label: "Compare Basic vs Pro", href: `${prefix}/compare` },
      ],
    };
  }

  // 5. Compare Basic vs Pro / Differences
  if (hasAny(q, ["basic", "pro", "compare", "difference", "vs", "package", "custom", "upgrade"])) {
    const basic = products.find((p) => p.tier === "basic");
    const pro = products.find((p) => p.tier === "pro");
    const pkg = products.find((p) => p.tier === "package");
    return {
      mode: "local_verified_fallback",
      reply: `${basic?.name ?? "Compact Basic"} is a compact single-room light & fan controller (ESP8266 or ESP32 options). ${pro?.name ?? "Modular Pro"} uses an expandable ESP32 modular architecture suited for multi-room control and Custom Upgrades. ${pkg?.name ?? "Standard Home Package"} bundles a turnkey starter setup. All support voice control, local-first privacy, and custom AI naming.`,
      suggestedLinks: [
        { label: "Product Comparison", href: `${prefix}/compare` },
        { label: "Explore Products", href: `${prefix}/products` },
      ],
    };
  }

  // 6. Lights, Fans & How It Works
  if (hasAny(q, ["light", "fan", "bulb", "ceiling", "switch", "how it works", "work", "automate", "control"])) {
    return {
      mode: "local_verified_fallback",
      reply:
        "VoltNest automates room lights and ceiling/room fans using voice-led commands and local-first controller hardware (ESP32 or ESP8266). Commands execute inside your local home network with zero mandatory cloud dependency for everyday room switching, and you can choose your own AI assistant name.",
      suggestedLinks: [
        { label: "How It Works", href: `${prefix}/how-it-works` },
        { label: "Technology", href: `${prefix}/technology` },
      ],
    };
  }

  // 7. Privacy & Local-First
  if (hasAny(q, ["privacy", "local", "security", "cloud", "offline", "internet", "data"])) {
    return {
      mode: "local_verified_fallback",
      reply:
        "VoltNest is engineered around local-first control and privacy-first product design. Room lights and fans are orchestrated within your local home network boundary without turning household habits into cloud telemetry.",
      suggestedLinks: [
        { label: "Technology & Privacy", href: `${prefix}/technology` },
        { label: "Support & Transparency", href: `${prefix}/support` },
      ],
    };
  }

  // 8. Voice & Custom Assistant Naming
  if (hasAny(q, ["name", "voice", "assistant", "wake", "persona", "rename", "ai"])) {
    return {
      mode: "local_verified_fallback",
      reply:
        "VoltNest supports voice-controlled room lights and fans, and lets every household choose their own AI assistant name—either during a quotation request or inside your Customer Account dashboard.",
      suggestedLinks: [
        { label: "Customer Account", href: `${prefix}/account` },
        { label: "Try Naming Demo on Home", href: `${prefix}` },
      ],
    };
  }

  // 9. Multilingual support (checked before general "support" FAQ)
  if (hasAny(q, ["language", "hindi", "marathi", "english", "french", "german", "spanish", "हिन्दी", "मराठी"])) {
    return {
      mode: "local_verified_fallback",
      reply:
        "VoltNest currently supports English, Hindi (हिन्दी), and Marathi (मराठी) with localized navigation, forms, and URLs—and is architected for future international languages such as French, German, and Spanish.",
      suggestedLinks: [
        { label: "Switch to Hindi", href: "/hi" },
        { label: "Switch to Marathi", href: "/mr" },
      ],
    };
  }

  // 10. Documentation, Warranty, Certifications & Support
  if (hasAny(q, ["doc", "manual", "guide", "spec", "datasheet", "download", "warranty", "guarantee", "certif", "support", "help", "faq"])) {
    return {
      mode: "local_verified_fallback",
      reply: `VoltNest currently publishes ${docs.length} verified guides and architecture briefs in the Documentation library (with downloadable .txt spec summaries). Warranty durations, regulatory certifications, and exact electrical ratings are explicitly marked as placeholders until final hardware testing completes.`,
      suggestedLinks: [
        { label: "Documentation Library", href: `${prefix}/documentation` },
        { label: "Customer Support & FAQs", href: `${prefix}/support` },
      ],
    };
  }

  // 11. Pricing / Quotation / Enquiry
  if (hasAny(q, ["price", "cost", "rupee", "inr", "quote", "quotation", "buy", "order", "enquiry", "contact", "install"])) {
    return {
      mode: "local_verified_fallback",
      reply:
        "VoltNest does not process online payment checkouts or publish unverified pricing. You can configure your room count, hardware silicon preference (ESP32 or ESP8266), and preferred AI assistant name via our Quotation Request form.",
      suggestedLinks: [
        { label: "Request a Quotation", href: `${prefix}/contact?type=quotation` },
        { label: "Explore Products", href: `${prefix}/products` },
      ],
    };
  }

  return {
    mode: "local_verified_fallback",
    reply: `I am operating in Verified Local Knowledge Mode. I can answer questions about VoltNest's ${products.length} configurations (Compact Basic, Modular Pro, Standard Home Package, Custom Upgrade), recommend a setup for your rooms, compare ESP32 vs. ESP8266, explain local-first privacy & custom AI naming, or guide you to a quotation.`,
    suggestedLinks: [
      { label: "Explore Products", href: `${prefix}/products` },
      { label: "Compare Configurations", href: `${prefix}/compare` },
      { label: "Request Quotation", href: `${prefix}/contact?type=quotation` },
    ],
  };
}

export async function generateAssistantReply(params: {
  message: string;
  locale: Locale;
  history: Array<{ role: "user" | "assistant"; content: string }>;
}): Promise<AssistantReply> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const prefix = `/${params.locale}`;

  if (!apiKey) {
    return buildLocalFallback(params.message, params.locale);
  }

  try {
    const db = await getDatabase();
    const productRows = await db.listProducts(false);
    const products = productRows
      .map((p) => `- ${p.name} (${p.tier}, ${p.mcu_family}): ${p.summary}`)
      .join("\n");

    const systemInstruction = `You are the official VoltNest 2.0 Customer Assistant.
Tagline: "Beyond Ordinary Living."
Verified Company Facts ONLY:
- Focus: Voice-controlled smart-home automation for room lights and fans.
- Hardware options: ESP32 and ESP8266.
- Designs: Compact Basic and Modular Pro controllers; Standard Packages and Custom Upgrades.
- Architecture: Local-first control and privacy-first design.
- AI personalization: Customers can choose their own AI assistant name.
- Co-founders (equal, DO NOT invent titles): Shreyash Patil, Aditya Shinde, Prajwal Marthe.
- No payment checkout exists; direct customers to Quotation / Enquiry forms.
- NEVER fabricate prices, electrical ratings, certifications, awards, or reviews. If missing, say it is pending official verification.
Verified Catalogue:
${products}
Reply concisely in language code "${params.locale}".`;

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const contents = [
      ...params.history.slice(-6).map((h) => ({
        role: h.role === "assistant" ? "model" : "user",
        parts: [{ text: h.content }],
      })),
      { role: "user", parts: [{ text: params.message }] },
    ];

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 450,
        },
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return buildLocalFallback(params.message, params.locale);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      return buildLocalFallback(params.message, params.locale);
    }

    return {
      mode: "live_ai",
      reply: text,
      suggestedLinks: [
        { label: "Products", href: `${prefix}/products` },
        { label: "Request Quotation", href: `${prefix}/contact?type=quotation` },
      ],
    };
  } catch {
    return buildLocalFallback(params.message, params.locale);
  }
}
