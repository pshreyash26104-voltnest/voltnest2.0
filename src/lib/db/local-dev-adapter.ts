import fs from "node:fs";
import path from "node:path";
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

interface LocalStoreData {
  counters: Record<string, number>;
  users: UserRecord[];
  sessions: Array<{
    id: number;
    user_id: number;
    token_hash: string;
    expires_at: string;
    created_at: string;
  }>;
  products: ProductRecord[];
  documentation: DocumentationRecord[];
  enquiries: EnquiryRecord[];
  reviews: ReviewRecord[];
  languages: LanguageRecord[];
  audit_logs: AuditLogRecord[];
  activity_events: Array<{
    id: number;
    event_type: string;
    path: string;
    locale: string;
    created_at: string;
  }>;
}

/**
 * Local development adapter implementing the exact async VoltNestDatabase contract.
 * Used strictly in local development when PostgreSQL DATABASE_URL is not configured.
 */
export class LocalDevDatabaseAdapter implements VoltNestDatabase {
  public readonly driver = "local-dev" as const;
  private filePath: string;
  private initialized = false;

  constructor(filePath?: string) {
    const configured =
      filePath ||
      process.env.VOLTNEST_LOCAL_DB_PATH ||
      "./data/voltnest-dev.json";
    this.filePath = path.isAbsolute(configured)
      ? configured
      : path.join(process.cwd(), configured);
  }

  async init(): Promise<void> {
    if (this.initialized && fs.existsSync(this.filePath)) return;

    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    if (!fs.existsSync(this.filePath)) {
      const now = new Date().toISOString();
      const initial: LocalStoreData = {
        counters: {
          users: 0,
          sessions: 0,
          products: 0,
          documentation: 0,
          enquiries: 0,
          reviews: 0,
          audit_logs: 0,
          activity_events: 0,
        },
        users: [],
        sessions: [],
        products: [],
        documentation: [],
        enquiries: [],
        reviews: [],
        languages: [...SEED_LANGUAGES],
        audit_logs: [],
        activity_events: [],
      };

      const adminEmail = process.env.VOLTNEST_ADMIN_EMAIL?.trim().toLowerCase();
      const adminPassword = process.env.VOLTNEST_ADMIN_PASSWORD?.trim();
      const adminName =
        process.env.VOLTNEST_ADMIN_NAME?.trim() || "VoltNest Administrator";
      if (adminEmail && adminPassword) {
        initial.counters.users += 1;
        initial.users.push({
          id: initial.counters.users,
          name: adminName,
          email: adminEmail,
          password_hash: hashPassword(adminPassword),
          role: "admin",
          preferred_locale: "en",
          preferred_assistant_name: "VoltNest",
          created_at: now,
        });
      }

      for (const p of SEED_PRODUCTS) {
        initial.counters.products += 1;
        initial.products.push({
          id: initial.counters.products,
          slug: p.slug,
          name: p.name,
          tagline: p.tagline,
          tier: p.tier,
          mcu_family: p.mcu_family,
          summary: p.summary,
          description: p.description,
          specs: p.specs,
          features: p.features,
          compatibility: p.compatibility,
          highlights: p.highlights,
          image_url: p.image_url ?? null,
          model_url: p.model_url ?? null,
          is_featured: p.is_featured,
          is_published: p.is_published,
          created_at: now,
          updated_at: now,
        });
      }

      for (const d of SEED_DOCS) {
        initial.counters.documentation += 1;
        initial.documentation.push({
          id: initial.counters.documentation,
          slug: d.slug,
          title: d.title,
          category: d.category,
          product_slug: d.product_slug ?? null,
          summary: d.summary,
          content_markdown: d.content_markdown,
          file_url: d.file_url ?? null,
          version: d.version,
          is_published: d.is_published,
          updated_at: now,
        });
      }

      initial.counters.reviews += 1;
      initial.reviews.push({
        id: initial.counters.reviews,
        ...SEED_PLACEHOLDER_REVIEW,
        created_at: now,
      });

      this.writeStore(initial);
    }
    this.initialized = true;
  }

  private readStore(): LocalStoreData {
    const raw = fs.readFileSync(this.filePath, "utf8");
    return JSON.parse(raw) as LocalStoreData;
  }

  private writeStore(data: LocalStoreData): void {
    const tmp = `${this.filePath}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tmp, this.filePath);
  }

  async getUserByEmail(email: string): Promise<UserRecord | null> {
    const store = this.readStore();
    return (
      store.users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ||
      null
    );
  }

  async createUser(input: {
    name: string;
    email: string;
    password_hash: string;
    role: "customer" | "admin";
    preferred_locale: string;
    preferred_assistant_name: string;
  }): Promise<UserRecord> {
    const store = this.readStore();
    store.counters.users += 1;
    const created: UserRecord = {
      id: store.counters.users,
      name: input.name,
      email: input.email.toLowerCase(),
      password_hash: input.password_hash,
      role: input.role,
      preferred_locale: input.preferred_locale,
      preferred_assistant_name: input.preferred_assistant_name,
      created_at: new Date().toISOString(),
    };
    store.users.push(created);
    this.writeStore(store);
    return created;
  }

  async updateUserProfile(
    userId: number,
    input: {
      name: string;
      preferred_locale: string;
      preferred_assistant_name: string;
    }
  ): Promise<void> {
    const store = this.readStore();
    const user = store.users.find((u) => u.id === userId);
    if (user) {
      user.name = input.name;
      user.preferred_locale = input.preferred_locale;
      user.preferred_assistant_name = input.preferred_assistant_name;
      this.writeStore(store);
    }
  }

  async createSession(
    userId: number,
    tokenHash: string,
    expiresAt: string
  ): Promise<void> {
    const store = this.readStore();
    const nowMs = Date.now();
    store.sessions = store.sessions.filter(
      (s) => new Date(s.expires_at).getTime() >= nowMs
    );
    store.counters.sessions += 1;
    store.sessions.push({
      id: store.counters.sessions,
      user_id: userId,
      token_hash: tokenHash,
      expires_at: expiresAt,
      created_at: new Date().toISOString(),
    });
    this.writeStore(store);
  }

  async getSessionUser(tokenHash: string): Promise<SessionWithUser | null> {
    const store = this.readStore();
    const sess = store.sessions.find((s) => s.token_hash === tokenHash);
    if (!sess) return null;
    const user = store.users.find((u) => u.id === sess.user_id);
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      preferred_locale: user.preferred_locale,
      preferred_assistant_name: user.preferred_assistant_name,
      created_at: user.created_at,
      expires_at: sess.expires_at,
    };
  }

  async deleteSession(tokenHash: string): Promise<void> {
    const store = this.readStore();
    store.sessions = store.sessions.filter((s) => s.token_hash !== tokenHash);
    this.writeStore(store);
  }

  async listProducts(includeUnpublished: boolean): Promise<ProductRecord[]> {
    const store = this.readStore();
    return store.products
      .filter((p) => includeUnpublished || p.is_published)
      .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.id - b.id);
  }

  async getProductBySlug(
    slug: string,
    includeUnpublished: boolean
  ): Promise<ProductRecord | null> {
    const store = this.readStore();
    const found = store.products.find((p) => p.slug === slug);
    if (!found) return null;
    if (!includeUnpublished && !found.is_published) return null;
    return found;
  }

  async createProduct(input: CreateProductInput): Promise<ProductRecord> {
    const store = this.readStore();
    const now = new Date().toISOString();
    store.counters.products += 1;
    const created: ProductRecord = {
      id: store.counters.products,
      slug: input.slug,
      name: input.name,
      tagline: input.tagline,
      tier: input.tier,
      mcu_family: input.mcu_family,
      summary: input.summary,
      description: input.description,
      specs: input.specs,
      features: input.features,
      compatibility: input.compatibility,
      highlights: input.highlights,
      image_url: input.image_url ?? null,
      model_url: input.model_url ?? null,
      is_featured: input.is_featured,
      is_published: input.is_published,
      created_at: now,
      updated_at: now,
    };
    store.products.push(created);
    this.writeStore(store);
    return created;
  }

  async updateProduct(
    slug: string,
    input: UpdateProductInput
  ): Promise<ProductRecord | null> {
    const store = this.readStore();
    const idx = store.products.findIndex((p) => p.slug === slug);
    if (idx === -1) return null;
    const current = store.products[idx];
    const updated: ProductRecord = {
      ...current,
      ...input,
      image_url:
        input.image_url !== undefined ? input.image_url : current.image_url,
      model_url:
        input.model_url !== undefined ? input.model_url : current.model_url,
      updated_at: new Date().toISOString(),
    };
    store.products[idx] = updated;
    this.writeStore(store);
    return updated;
  }

  async deleteProduct(slug: string): Promise<boolean> {
    const store = this.readStore();
    const before = store.products.length;
    store.products = store.products.filter((p) => p.slug !== slug);
    if (store.products.length === before) return false;
    this.writeStore(store);
    return true;
  }

  async listDocs(includeUnpublished: boolean): Promise<DocumentationRecord[]> {
    const store = this.readStore();
    return store.documentation
      .filter((d) => includeUnpublished || d.is_published)
      .sort((a, b) => a.id - b.id);
  }

  async listDocsForProduct(
    productSlug: string
  ): Promise<DocumentationRecord[]> {
    const store = this.readStore();
    return store.documentation
      .filter(
        (d) =>
          d.is_published &&
          (d.product_slug === productSlug || d.product_slug === null)
      )
      .sort((a, b) => a.id - b.id);
  }

  async getDocBySlug(
    slug: string,
    includeUnpublished: boolean
  ): Promise<DocumentationRecord | null> {
    const store = this.readStore();
    const found = store.documentation.find((d) => d.slug === slug);
    if (!found) return null;
    if (!includeUnpublished && !found.is_published) return null;
    return found;
  }

  async createDoc(input: CreateDocInput): Promise<DocumentationRecord> {
    const store = this.readStore();
    store.counters.documentation += 1;
    const created: DocumentationRecord = {
      id: store.counters.documentation,
      slug: input.slug,
      title: input.title,
      category: input.category,
      product_slug: input.product_slug ?? null,
      summary: input.summary,
      content_markdown: input.content_markdown,
      file_url: input.file_url ?? null,
      version: input.version,
      is_published: input.is_published,
      updated_at: new Date().toISOString(),
    };
    store.documentation.push(created);
    this.writeStore(store);
    return created;
  }

  async updateDoc(
    slug: string,
    input: UpdateDocInput
  ): Promise<DocumentationRecord | null> {
    const store = this.readStore();
    const idx = store.documentation.findIndex((d) => d.slug === slug);
    if (idx === -1) return null;
    const current = store.documentation[idx];
    const updated: DocumentationRecord = {
      ...current,
      ...input,
      product_slug:
        input.product_slug !== undefined
          ? input.product_slug
          : current.product_slug,
      file_url:
        input.file_url !== undefined ? input.file_url : current.file_url,
      updated_at: new Date().toISOString(),
    };
    store.documentation[idx] = updated;
    this.writeStore(store);
    return updated;
  }

  async deleteDoc(slug: string): Promise<boolean> {
    const store = this.readStore();
    const before = store.documentation.length;
    store.documentation = store.documentation.filter((d) => d.slug !== slug);
    if (store.documentation.length === before) return false;
    this.writeStore(store);
    return true;
  }

  async listAllEnquiries(): Promise<EnquiryRecord[]> {
    const store = this.readStore();
    return [...store.enquiries].sort((a, b) => b.id - a.id);
  }

  async listEnquiriesForUser(
    userId: number,
    email: string
  ): Promise<EnquiryRecord[]> {
    const store = this.readStore();
    return store.enquiries
      .filter(
        (e) =>
          e.user_id === userId ||
          e.email.toLowerCase() === email.toLowerCase()
      )
      .sort((a, b) => b.id - a.id);
  }

  async createEnquiry(input: CreateEnquiryInput): Promise<EnquiryRecord> {
    const store = this.readStore();
    store.counters.enquiries += 1;
    const created: EnquiryRecord = {
      id: store.counters.enquiries,
      ...input,
      email: input.email.toLowerCase(),
      status: "new",
      admin_notes: null,
      created_at: new Date().toISOString(),
    };
    store.enquiries.push(created);
    this.writeStore(store);
    return created;
  }

  async updateEnquiryStatus(
    id: number,
    status: EnquiryRecord["status"],
    adminNotes: string | null
  ): Promise<EnquiryRecord | null> {
    const store = this.readStore();
    const idx = store.enquiries.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    store.enquiries[idx] = {
      ...store.enquiries[idx],
      status,
      admin_notes: adminNotes,
    };
    this.writeStore(store);
    return store.enquiries[idx];
  }

  async listReviews(scope: "all" | "public"): Promise<{
    reviews: ReviewRecord[];
    isPlaceholder: boolean;
  }> {
    const store = this.readStore();
    if (scope === "all") {
      return {
        reviews: [...store.reviews].sort((a, b) => b.id - a.id),
        isPlaceholder: false,
      };
    }
    const approved = store.reviews
      .filter((r) => r.status === "approved")
      .sort((a, b) => b.id - a.id);
    if (approved.length > 0) {
      return { reviews: approved, isPlaceholder: false };
    }
    return {
      reviews: store.reviews.filter((r) => r.status === "placeholder"),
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
    const store = this.readStore();
    store.counters.reviews += 1;
    const created: ReviewRecord = {
      id: store.counters.reviews,
      ...input,
      created_at: new Date().toISOString(),
    };
    store.reviews.push(created);
    this.writeStore(store);
    return created;
  }

  async moderateReview(
    id: number,
    status: ReviewRecord["status"],
    isVerified?: boolean
  ): Promise<ReviewRecord | null> {
    const store = this.readStore();
    const idx = store.reviews.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    store.reviews[idx] = {
      ...store.reviews[idx],
      status,
      is_verified:
        isVerified !== undefined ? isVerified : store.reviews[idx].is_verified,
    };
    this.writeStore(store);
    return store.reviews[idx];
  }

  async deleteReview(id: number): Promise<boolean> {
    const store = this.readStore();
    const before = store.reviews.length;
    store.reviews = store.reviews.filter((r) => r.id !== id);
    if (store.reviews.length === before) return false;
    this.writeStore(store);
    return true;
  }

  async listLanguages(enabledOnly = false): Promise<LanguageRecord[]> {
    const store = this.readStore();
    return store.languages
      .filter((l) => !enabledOnly || l.is_enabled)
      .sort(
        (a, b) =>
          Number(b.is_default) - Number(a.is_default) ||
          a.code.localeCompare(b.code)
      );
  }

  async toggleLanguage(code: string, isEnabled: boolean): Promise<boolean> {
    const store = this.readStore();
    const lang = store.languages.find((l) => l.code === code);
    if (!lang) return false;
    lang.is_enabled = isEnabled;
    this.writeStore(store);
    return true;
  }

  async logAudit(input: {
    actorUserId: number | null;
    actorEmail: string;
    action: string;
    targetType: string;
    targetId: string | null;
    details: Record<string, unknown> | null;
  }): Promise<void> {
    const store = this.readStore();
    store.counters.audit_logs += 1;
    store.audit_logs.push({
      id: store.counters.audit_logs,
      actor_user_id: input.actorUserId,
      actor_email: input.actorEmail,
      action: input.action,
      target_type: input.targetType,
      target_id: input.targetId,
      details_json: input.details ? JSON.stringify(input.details) : null,
      created_at: new Date().toISOString(),
    });
    this.writeStore(store);
  }

  async logActivity(
    eventType: string,
    activityPath: string,
    locale: string
  ): Promise<void> {
    const store = this.readStore();
    store.counters.activity_events += 1;
    store.activity_events.push({
      id: store.counters.activity_events,
      event_type: eventType,
      path: activityPath.slice(0, 200),
      locale,
      created_at: new Date().toISOString(),
    });
    this.writeStore(store);
  }

  async getAdminAuditAndSummary(): Promise<{
    auditLogs: AuditLogRecord[];
    summary: AdminSummary;
  }> {
    const store = this.readStore();
    const counts = new Map<string, number>();
    for (const ev of store.activity_events) {
      counts.set(ev.event_type, (counts.get(ev.event_type) || 0) + 1);
    }
    const recentEvents = Array.from(counts.entries())
      .map(([event_type, count]) => ({ event_type, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      auditLogs: [...store.audit_logs].sort((a, b) => b.id - a.id).slice(0, 50),
      summary: {
        totalProducts: store.products.length,
        totalDocs: store.documentation.length,
        totalEnquiries: store.enquiries.length,
        openEnquiries: store.enquiries.filter(
          (e) => e.status === "new" || e.status === "in_review"
        ).length,
        registeredUsers: store.users.filter((u) => u.role === "customer")
          .length,
        recentEvents,
      },
    };
  }
}
