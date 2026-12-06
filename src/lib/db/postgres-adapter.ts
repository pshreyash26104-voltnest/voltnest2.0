import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { hashPassword } from "../auth-crypto";
import {
  SEED_DOCS,
  SEED_LANGUAGES,
  SEED_PLACEHOLDER_REVIEW,
  SEED_PRODUCTS,
} from "./seed";
import type {
  AdminSummary,
  AuditLogRecord,
  CreateDocInput,
  CreateEnquiryInput,
  CreateProductInput,
  DocumentationRecord,
  EnquiryRecord,
  LanguageRecord,
  ProductRecord,
  ReviewRecord,
  SessionWithUser,
  UpdateDocInput,
  UpdateProductInput,
  UserRecord,
  VoltNestDatabase,
} from "./types";

function mapPgProduct(row: Record<string, unknown>): ProductRecord {
  const parseArr = <T,>(val: unknown): T[] => {
    if (Array.isArray(val)) return val as T[];
    if (typeof val === "string") return JSON.parse(val) as T[];
    return [];
  };
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    tagline: String(row.tagline),
    tier: row.tier as ProductRecord["tier"],
    mcu_family: String(row.mcu_family),
    summary: String(row.summary),
    description: String(row.description),
    specs: parseArr(row.specs_json),
    features: parseArr(row.features_json),
    compatibility: parseArr(row.compatibility_json),
    highlights: parseArr(row.highlights_json),
    image_url: row.image_url ? String(row.image_url) : null,
    model_url: row.model_url ? String(row.model_url) : null,
    is_featured: Boolean(row.is_featured),
    is_published: Boolean(row.is_published),
    created_at: new Date(String(row.created_at)).toISOString(),
    updated_at: new Date(String(row.updated_at)).toISOString(),
  };
}

function mapPgDoc(row: Record<string, unknown>): DocumentationRecord {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category),
    product_slug: row.product_slug ? String(row.product_slug) : null,
    summary: String(row.summary),
    content_markdown: String(row.content_markdown),
    file_url: row.file_url ? String(row.file_url) : null,
    version: String(row.version),
    is_published: Boolean(row.is_published),
    updated_at: new Date(String(row.updated_at)).toISOString(),
  };
}

function mapPgEnquiry(row: Record<string, unknown>): EnquiryRecord {
  return {
    id: Number(row.id),
    user_id: row.user_id != null ? Number(row.user_id) : null,
    type: row.type as EnquiryRecord["type"],
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    locale: String(row.locale),
    product_slug: row.product_slug ? String(row.product_slug) : null,
    room_count: row.room_count ? String(row.room_count) : null,
    assistant_name_choice: row.assistant_name_choice
      ? String(row.assistant_name_choice)
      : null,
    hardware_preference: row.hardware_preference
      ? String(row.hardware_preference)
      : null,
    message: String(row.message),
    status: row.status as EnquiryRecord["status"],
    admin_notes: row.admin_notes ? String(row.admin_notes) : null,
    created_at: new Date(String(row.created_at)).toISOString(),
  };
}

function mapPgReview(row: Record<string, unknown>): ReviewRecord {
  return {
    id: Number(row.id),
    author_name: String(row.author_name),
    location: String(row.location),
    product_slug: row.product_slug ? String(row.product_slug) : null,
    rating: row.rating != null ? Number(row.rating) : null,
    quote: String(row.quote),
    status: row.status as ReviewRecord["status"],
    is_verified: Boolean(row.is_verified),
    created_at: new Date(String(row.created_at)).toISOString(),
  };
}

export class PostgresDatabaseAdapter implements VoltNestDatabase {
  public readonly driver = "postgres" as const;
  private pool: Pool;
  private initPromise: Promise<void> | null = null;

  constructor(connectionString: string, useSsl: boolean) {
    this.pool = new Pool({
      connectionString,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      max: 10,
    });
  }

  async init(): Promise<void> {
    if (!this.initPromise) {
      this.initPromise = this.runInit();
    }
    return this.initPromise;
  }

  private async runInit(): Promise<void> {
    const schemaPath = path.join(
      process.cwd(),
      "src",
      "lib",
      "db",
      "schema.sql"
    );
    const ddl = fs.readFileSync(schemaPath, "utf8");
    await this.pool.query(ddl);

    // Bootstrap Admin if missing (only when env vars provided or fallback warning in non-prod)
    const adminCheck = await this.pool.query(
      "SELECT COUNT(*)::int AS count FROM users WHERE role = 'admin'"
    );
    if (adminCheck.rows[0]?.count === 0) {
      const email = process.env.VOLTNEST_ADMIN_EMAIL?.trim().toLowerCase();
      const password = process.env.VOLTNEST_ADMIN_PASSWORD?.trim();
      const name =
        process.env.VOLTNEST_ADMIN_NAME?.trim() || "VoltNest Administrator";
      if (email && password) {
        await this.pool.query(
          `INSERT INTO users (name, email, password_hash, role, preferred_locale, preferred_assistant_name)
           VALUES ($1, $2, $3, 'admin', 'en', 'VoltNest')
           ON CONFLICT (email) DO NOTHING`,
          [name, email, hashPassword(password)]
        );
      }
    }

    // Languages seed
    const langCheck = await this.pool.query(
      "SELECT COUNT(*)::int AS count FROM languages"
    );
    if (langCheck.rows[0]?.count === 0) {
      for (const lang of SEED_LANGUAGES) {
        await this.pool.query(
          `INSERT INTO languages (code, name, native_name, is_enabled, is_default, direction)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (code) DO NOTHING`,
          [
            lang.code,
            lang.name,
            lang.native_name,
            lang.is_enabled,
            lang.is_default,
            lang.direction,
          ]
        );
      }
    }

    // Products seed
    const prodCheck = await this.pool.query(
      "SELECT COUNT(*)::int AS count FROM products"
    );
    if (prodCheck.rows[0]?.count === 0) {
      for (const p of SEED_PRODUCTS) {
        await this.createProduct(p);
      }
    }

    // Docs seed
    const docCheck = await this.pool.query(
      "SELECT COUNT(*)::int AS count FROM documentation"
    );
    if (docCheck.rows[0]?.count === 0) {
      for (const d of SEED_DOCS) {
        await this.createDoc(d);
      }
    }

    // Placeholder review seed
    const revCheck = await this.pool.query(
      "SELECT COUNT(*)::int AS count FROM reviews"
    );
    if (revCheck.rows[0]?.count === 0) {
      await this.createReview(SEED_PLACEHOLDER_REVIEW);
    }
  }

  async getUserByEmail(email: string): Promise<UserRecord | null> {
    const res = await this.pool.query(
      "SELECT * FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1",
      [email]
    );
    const r = res.rows[0];
    if (!r) return null;
    return {
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      password_hash: String(r.password_hash),
      role: r.role as UserRecord["role"],
      preferred_locale: String(r.preferred_locale),
      preferred_assistant_name: String(r.preferred_assistant_name),
      created_at: new Date(String(r.created_at)).toISOString(),
    };
  }

  async createUser(input: {
    name: string;
    email: string;
    password_hash: string;
    role: "customer" | "admin";
    preferred_locale: string;
    preferred_assistant_name: string;
  }): Promise<UserRecord> {
    const res = await this.pool.query(
      `INSERT INTO users (name, email, password_hash, role, preferred_locale, preferred_assistant_name)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        input.name,
        input.email.toLowerCase(),
        input.password_hash,
        input.role,
        input.preferred_locale,
        input.preferred_assistant_name,
      ]
    );
    const r = res.rows[0];
    return {
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      password_hash: String(r.password_hash),
      role: r.role as UserRecord["role"],
      preferred_locale: String(r.preferred_locale),
      preferred_assistant_name: String(r.preferred_assistant_name),
      created_at: new Date(String(r.created_at)).toISOString(),
    };
  }

  async updateUserProfile(
    userId: number,
    input: {
      name: string;
      preferred_locale: string;
      preferred_assistant_name: string;
    }
  ): Promise<void> {
    await this.pool.query(
      `UPDATE users SET name = $1, preferred_locale = $2, preferred_assistant_name = $3 WHERE id = $4`,
      [
        input.name,
        input.preferred_locale,
        input.preferred_assistant_name,
        userId,
      ]
    );
  }

  async createSession(
    userId: number,
    tokenHash: string,
    expiresAt: string
  ): Promise<void> {
    await this.pool.query("DELETE FROM sessions WHERE expires_at < NOW()");
    await this.pool.query(
      "INSERT INTO sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)",
      [userId, tokenHash, expiresAt]
    );
  }

  async getSessionUser(tokenHash: string): Promise<SessionWithUser | null> {
    const res = await this.pool.query(
      `SELECT u.id, u.name, u.email, u.role, u.preferred_locale, u.preferred_assistant_name, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1
       LIMIT 1`,
      [tokenHash]
    );
    const r = res.rows[0];
    if (!r) return null;
    return {
      id: Number(r.id),
      name: String(r.name),
      email: String(r.email),
      role: r.role as SessionWithUser["role"],
      preferred_locale: String(r.preferred_locale),
      preferred_assistant_name: String(r.preferred_assistant_name),
      created_at: new Date(String(r.created_at)).toISOString(),
      expires_at: new Date(String(r.expires_at)).toISOString(),
    };
  }

  async deleteSession(tokenHash: string): Promise<void> {
    await this.pool.query("DELETE FROM sessions WHERE token_hash = $1", [
      tokenHash,
    ]);
  }

  async listProducts(includeUnpublished: boolean): Promise<ProductRecord[]> {
    const sql = includeUnpublished
      ? "SELECT * FROM products ORDER BY is_featured DESC, id ASC"
      : "SELECT * FROM products WHERE is_published = TRUE ORDER BY is_featured DESC, id ASC";
    const res = await this.pool.query(sql);
    return res.rows.map(mapPgProduct);
  }

  async getProductBySlug(
    slug: string,
    includeUnpublished: boolean
  ): Promise<ProductRecord | null> {
    const sql = includeUnpublished
      ? "SELECT * FROM products WHERE slug = $1 LIMIT 1"
      : "SELECT * FROM products WHERE slug = $1 AND is_published = TRUE LIMIT 1";
    const res = await this.pool.query(sql, [slug]);
    return res.rows[0] ? mapPgProduct(res.rows[0]) : null;
  }

  async createProduct(input: CreateProductInput): Promise<ProductRecord> {
    const res = await this.pool.query(
      `INSERT INTO products (
        slug, name, tagline, tier, mcu_family, summary, description,
        specs_json, features_json, compatibility_json, highlights_json,
        image_url, model_url, is_featured, is_published
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9::jsonb, $10::jsonb, $11::jsonb, $12, $13, $14, $15)
      RETURNING *`,
      [
        input.slug,
        input.name,
        input.tagline,
        input.tier,
        input.mcu_family,
        input.summary,
        input.description,
        JSON.stringify(input.specs),
        JSON.stringify(input.features),
        JSON.stringify(input.compatibility),
        JSON.stringify(input.highlights),
        input.image_url ?? null,
        input.model_url ?? null,
        input.is_featured,
        input.is_published,
      ]
    );
    return mapPgProduct(res.rows[0]);
  }

  async updateProduct(
    slug: string,
    input: UpdateProductInput
  ): Promise<ProductRecord | null> {
    const current = await this.getProductBySlug(slug, true);
    if (!current) return null;
    const res = await this.pool.query(
      `UPDATE products SET
        name = $1, tagline = $2, tier = $3, mcu_family = $4, summary = $5, description = $6,
        specs_json = $7::jsonb, features_json = $8::jsonb, compatibility_json = $9::jsonb,
        highlights_json = $10::jsonb, image_url = $11, model_url = $12,
        is_featured = $13, is_published = $14, updated_at = NOW()
       WHERE slug = $15
       RETURNING *`,
      [
        input.name ?? current.name,
        input.tagline ?? current.tagline,
        input.tier ?? current.tier,
        input.mcu_family ?? current.mcu_family,
        input.summary ?? current.summary,
        input.description ?? current.description,
        JSON.stringify(input.specs ?? current.specs),
        JSON.stringify(input.features ?? current.features),
        JSON.stringify(input.compatibility ?? current.compatibility),
        JSON.stringify(input.highlights ?? current.highlights),
        input.image_url !== undefined ? input.image_url : current.image_url,
        input.model_url !== undefined ? input.model_url : current.model_url,
        input.is_featured ?? current.is_featured,
        input.is_published ?? current.is_published,
        slug,
      ]
    );
    return res.rows[0] ? mapPgProduct(res.rows[0]) : null;
  }

  async deleteProduct(slug: string): Promise<boolean> {
    const res = await this.pool.query("DELETE FROM products WHERE slug = $1", [
      slug,
    ]);
    return (res.rowCount ?? 0) > 0;
  }

  async listDocs(includeUnpublished: boolean): Promise<DocumentationRecord[]> {
    const sql = includeUnpublished
      ? "SELECT * FROM documentation ORDER BY id ASC"
      : "SELECT * FROM documentation WHERE is_published = TRUE ORDER BY id ASC";
    const res = await this.pool.query(sql);
    return res.rows.map(mapPgDoc);
  }

  async listDocsForProduct(
    productSlug: string
  ): Promise<DocumentationRecord[]> {
    const res = await this.pool.query(
      "SELECT * FROM documentation WHERE is_published = TRUE AND (product_slug = $1 OR product_slug IS NULL) ORDER BY id ASC",
      [productSlug]
    );
    return res.rows.map(mapPgDoc);
  }

  async getDocBySlug(
    slug: string,
    includeUnpublished: boolean
  ): Promise<DocumentationRecord | null> {
    const sql = includeUnpublished
      ? "SELECT * FROM documentation WHERE slug = $1 LIMIT 1"
      : "SELECT * FROM documentation WHERE slug = $1 AND is_published = TRUE LIMIT 1";
    const res = await this.pool.query(sql, [slug]);
    return res.rows[0] ? mapPgDoc(res.rows[0]) : null;
  }

  async createDoc(input: CreateDocInput): Promise<DocumentationRecord> {
    const res = await this.pool.query(
      `INSERT INTO documentation (slug, title, category, product_slug, summary, content_markdown, file_url, version, is_published)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        input.slug,
        input.title,
        input.category,
        input.product_slug ?? null,
        input.summary,
        input.content_markdown,
        input.file_url ?? null,
        input.version,
        input.is_published,
      ]
    );
    return mapPgDoc(res.rows[0]);
  }

  async updateDoc(
    slug: string,
    input: UpdateDocInput
  ): Promise<DocumentationRecord | null> {
    const current = await this.getDocBySlug(slug, true);
    if (!current) return null;
    const res = await this.pool.query(
      `UPDATE documentation SET
        title = $1, category = $2, product_slug = $3, summary = $4, content_markdown = $5,
        file_url = $6, version = $7, is_published = $8, updated_at = NOW()
       WHERE slug = $9
       RETURNING *`,
      [
        input.title ?? current.title,
        input.category ?? current.category,
        input.product_slug !== undefined
          ? input.product_slug
          : current.product_slug,
        input.summary ?? current.summary,
        input.content_markdown ?? current.content_markdown,
        input.file_url !== undefined ? input.file_url : current.file_url,
        input.version ?? current.version,
        input.is_published ?? current.is_published,
        slug,
      ]
    );
    return res.rows[0] ? mapPgDoc(res.rows[0]) : null;
  }

  async deleteDoc(slug: string): Promise<boolean> {
    const res = await this.pool.query(
      "DELETE FROM documentation WHERE slug = $1",
      [slug]
    );
    return (res.rowCount ?? 0) > 0;
  }

  async listAllEnquiries(): Promise<EnquiryRecord[]> {
    const res = await this.pool.query(
      "SELECT * FROM enquiries ORDER BY created_at DESC"
    );
    return res.rows.map(mapPgEnquiry);
  }

  async listEnquiriesForUser(
    userId: number,
    email: string
  ): Promise<EnquiryRecord[]> {
    const res = await this.pool.query(
      "SELECT * FROM enquiries WHERE user_id = $1 OR LOWER(email) = LOWER($2) ORDER BY created_at DESC",
      [userId, email]
    );
    return res.rows.map(mapPgEnquiry);
  }

  async createEnquiry(input: CreateEnquiryInput): Promise<EnquiryRecord> {
    const res = await this.pool.query(
      `INSERT INTO enquiries (
        user_id, type, name, email, phone, locale, product_slug,
        room_count, assistant_name_choice, hardware_preference, message
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        input.user_id,
        input.type,
        input.name,
        input.email.toLowerCase(),
        input.phone,
        input.locale,
        input.product_slug,
        input.room_count,
        input.assistant_name_choice,
        input.hardware_preference,
        input.message,
      ]
    );
    return mapPgEnquiry(res.rows[0]);
  }

  async updateEnquiryStatus(
    id: number,
    status: EnquiryRecord["status"],
    adminNotes: string | null
  ): Promise<EnquiryRecord | null> {
    const res = await this.pool.query(
      "UPDATE enquiries SET status = $1, admin_notes = $2 WHERE id = $3 RETURNING *",
      [status, adminNotes, id]
    );
    return res.rows[0] ? mapPgEnquiry(res.rows[0]) : null;
  }

  async listReviews(scope: "all" | "public"): Promise<{
    reviews: ReviewRecord[];
    isPlaceholder: boolean;
  }> {
    if (scope === "all") {
      const res = await this.pool.query("SELECT * FROM reviews ORDER BY id DESC");
      return { reviews: res.rows.map(mapPgReview), isPlaceholder: false };
    }
    const approved = await this.pool.query(
      "SELECT * FROM reviews WHERE status = 'approved' ORDER BY id DESC"
    );
    if (approved.rows.length > 0) {
      return {
        reviews: approved.rows.map(mapPgReview),
        isPlaceholder: false,
      };
    }
    const placeholders = await this.pool.query(
      "SELECT * FROM reviews WHERE status = 'placeholder' ORDER BY id ASC"
    );
    return {
      reviews: placeholders.rows.map(mapPgReview),
      isPlaceholder: true,
    };
  }

  async createReview(input: {
    author_name: string;
    location: string;
    product_slug: string | null;
    rating: number | null;
    quote: string;
    status: ReviewRecord["status"];
    is_verified: boolean;
  }): Promise<ReviewRecord> {
    const res = await this.pool.query(
      `INSERT INTO reviews (author_name, location, product_slug, rating, quote, status, is_verified)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        input.author_name,
        input.location,
        input.product_slug,
        input.rating,
        input.quote,
        input.status,
        input.is_verified,
      ]
    );
    return mapPgReview(res.rows[0]);
  }

  async moderateReview(
    id: number,
    status: ReviewRecord["status"],
    isVerified?: boolean
  ): Promise<ReviewRecord | null> {
    const res = await this.pool.query(
      `UPDATE reviews SET status = $1, is_verified = COALESCE($2, is_verified) WHERE id = $3 RETURNING *`,
      [status, isVerified ?? null, id]
    );
    return res.rows[0] ? mapPgReview(res.rows[0]) : null;
  }

  async deleteReview(id: number): Promise<boolean> {
    const res = await this.pool.query("DELETE FROM reviews WHERE id = $1", [
      id,
    ]);
    return (res.rowCount ?? 0) > 0;
  }

  async listLanguages(enabledOnly = false): Promise<LanguageRecord[]> {
    const sql = enabledOnly
      ? "SELECT * FROM languages WHERE is_enabled = TRUE ORDER BY is_default DESC, code ASC"
      : "SELECT * FROM languages ORDER BY is_default DESC, code ASC";
    const res = await this.pool.query(sql);
    return res.rows.map((r) => ({
      code: String(r.code),
      name: String(r.name),
      native_name: String(r.native_name),
      is_enabled: Boolean(r.is_enabled),
      is_default: Boolean(r.is_default),
      direction: (r.direction === "rtl" ? "rtl" : "ltr") as "ltr" | "rtl",
    }));
  }

  async toggleLanguage(code: string, isEnabled: boolean): Promise<boolean> {
    const res = await this.pool.query(
      "UPDATE languages SET is_enabled = $1 WHERE code = $2",
      [isEnabled, code]
    );
    return (res.rowCount ?? 0) > 0;
  }

  async logAudit(input: {
    actorUserId: number | null;
    actorEmail: string;
    action: string;
    targetType: string;
    targetId: string | null;
    details: Record<string, unknown> | null;
  }): Promise<void> {
    await this.pool.query(
      `INSERT INTO audit_logs (actor_user_id, actor_email, action, target_type, target_id, details_json)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [
        input.actorUserId,
        input.actorEmail,
        input.action,
        input.targetType,
        input.targetId,
        input.details ? JSON.stringify(input.details) : null,
      ]
    );
  }

  async logActivity(
    eventType: string,
    activityPath: string,
    locale: string
  ): Promise<void> {
    await this.pool.query(
      "INSERT INTO activity_events (event_type, path, locale) VALUES ($1, $2, $3)",
      [eventType, activityPath.slice(0, 200), locale]
    );
  }

  async getAdminAuditAndSummary(): Promise<{
    auditLogs: AuditLogRecord[];
    summary: AdminSummary;
  }> {
    const [logsRes, pCount, dCount, eCount, openCount, uCount, evRes] =
      await Promise.all([
        this.pool.query("SELECT * FROM audit_logs ORDER BY id DESC LIMIT 50"),
        this.pool.query("SELECT COUNT(*)::int AS c FROM products"),
        this.pool.query("SELECT COUNT(*)::int AS c FROM documentation"),
        this.pool.query("SELECT COUNT(*)::int AS c FROM enquiries"),
        this.pool.query(
          "SELECT COUNT(*)::int AS c FROM enquiries WHERE status IN ('new', 'in_review')"
        ),
        this.pool.query(
          "SELECT COUNT(*)::int AS c FROM users WHERE role = 'customer'"
        ),
        this.pool.query(
          "SELECT event_type, COUNT(*)::int AS count FROM activity_events GROUP BY event_type ORDER BY count DESC LIMIT 10"
        ),
      ]);

    const auditLogs: AuditLogRecord[] = logsRes.rows.map((r) => ({
      id: Number(r.id),
      actor_user_id: r.actor_user_id != null ? Number(r.actor_user_id) : null,
      actor_email: String(r.actor_email),
      action: String(r.action),
      target_type: String(r.target_type),
      target_id: r.target_id ? String(r.target_id) : null,
      details_json: r.details_json ? JSON.stringify(r.details_json) : null,
      created_at: new Date(String(r.created_at)).toISOString(),
    }));

    return {
      auditLogs,
      summary: {
        totalProducts: pCount.rows[0]?.c ?? 0,
        totalDocs: dCount.rows[0]?.c ?? 0,
        totalEnquiries: eCount.rows[0]?.c ?? 0,
        openEnquiries: openCount.rows[0]?.c ?? 0,
        registeredUsers: uCount.rows[0]?.c ?? 0,
        recentEvents: evRes.rows.map((r) => ({
          event_type: String(r.event_type),
          count: Number(r.count),
        })),
      },
    };
  }
}
