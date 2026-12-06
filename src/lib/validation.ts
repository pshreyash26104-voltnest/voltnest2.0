import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Valid email required").max(160),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  preferred_assistant_name: z
    .string()
    .trim()
    .min(2)
    .max(40)
    .optional()
    .default("VoltNest"),
  preferred_locale: z.enum(["en", "hi", "mr"]).optional().default("en"),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  preferred_locale: z.enum(["en", "hi", "mr"]),
  preferred_assistant_name: z.string().trim().min(2).max(40),
});

export const enquirySchema = z.object({
  type: z.enum(["enquiry", "quotation", "support"]),
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Valid email is required").max(160),
  phone: z.string().trim().max(30).optional().nullable(),
  locale: z.enum(["en", "hi", "mr"]).optional().default("en"),
  product_slug: z.string().trim().max(120).optional().nullable(),
  room_count: z.string().trim().max(40).optional().nullable(),
  assistant_name_choice: z.string().trim().max(40).optional().nullable(),
  hardware_preference: z.string().trim().max(60).optional().nullable(),
  message: z
    .string()
    .trim()
    .min(10, "Please provide at least 10 characters of detail")
    .max(3000),
});

export const productSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  name: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(4).max(200),
  tier: z.enum(["basic", "pro", "package", "custom"]),
  mcu_family: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(10).max(500),
  description: z.string().trim().min(20).max(4000),
  specs: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(240),
        status: z.enum(["verified", "placeholder"]).default("verified"),
      })
    )
    .default([]),
  features: z.array(z.string().trim().min(1).max(240)).default([]),
  compatibility: z.array(z.string().trim().min(1).max(240)).default([]),
  highlights: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(40),
        title: z.string().trim().min(1).max(100),
        detail: z.string().trim().min(1).max(300),
      })
    )
    .default([]),
  image_url: z.string().trim().max(300).optional().nullable(),
  model_url: z.string().trim().max(300).optional().nullable(),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

export const docSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(3).max(160),
  category: z.string().trim().min(2).max(60),
  product_slug: z.string().trim().max(120).optional().nullable(),
  summary: z.string().trim().min(10).max(400),
  content_markdown: z.string().trim().min(10).max(12000),
  file_url: z.string().trim().max(300).optional().nullable(),
  version: z.string().trim().min(1).max(30).default("v1.0"),
  is_published: z.boolean().default(true),
});

export const reviewModerationSchema = z.object({
  author_name: z.string().trim().min(2).max(100),
  location: z.string().trim().min(2).max(100),
  product_slug: z.string().trim().max(120).optional().nullable(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  quote: z.string().trim().min(10).max(800),
  status: z.enum(["pending", "approved", "placeholder"]),
  is_verified: z.boolean().default(false),
});

export const assistantMessageSchema = z.object({
  message: z.string().trim().min(1).max(1200),
  locale: z.enum(["en", "hi", "mr"]).optional().default("en"),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(1200),
      })
    )
    .max(12)
    .optional()
    .default([]),
});
