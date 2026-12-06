export interface ProductSpecItem {
  label: string;
  value: string;
  status: "verified" | "placeholder";
}

export interface ProductHighlightItem {
  key: string;
  title: string;
  detail: string;
}

export interface ProductRecord {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  tier: "basic" | "pro" | "package" | "custom";
  mcu_family: string;
  summary: string;
  description: string;
  specs: ProductSpecItem[];
  features: string[];
  compatibility: string[];
  highlights: ProductHighlightItem[];
  image_url: string | null;
  model_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateProductInput {
  slug: string;
  name: string;
  tagline: string;
  tier: "basic" | "pro" | "package" | "custom";
  mcu_family: string;
  summary: string;
  description: string;
  specs: ProductSpecItem[];
  features: string[];
  compatibility: string[];
  highlights: ProductHighlightItem[];
  image_url?: string | null;
  model_url?: string | null;
  is_featured: boolean;
  is_published: boolean;
}

export type UpdateProductInput = Partial<Omit<CreateProductInput, "slug">>;

export interface DocumentationRecord {
  id: number;
  slug: string;
  title: string;
  category: string;
  product_slug: string | null;
  summary: string;
  content_markdown: string;
  file_url: string | null;
  version: string;
  is_published: boolean;
  updated_at: string;
}

export interface CreateDocInput {
  slug: string;
  title: string;
  category: string;
  product_slug?: string | null;
  summary: string;
  content_markdown: string;
  file_url?: string | null;
  version: string;
  is_published: boolean;
}

export type UpdateDocInput = Partial<Omit<CreateDocInput, "slug">>;

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: "customer" | "admin";
  preferred_locale: string;
  preferred_assistant_name: string;
  created_at: string;
}

export interface SessionWithUser {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
  preferred_locale: string;
  preferred_assistant_name: string;
  created_at: string;
  expires_at: string;
}

export interface EnquiryRecord {
  id: number;
  user_id: number | null;
  type: "enquiry" | "quotation" | "support";
  name: string;
  email: string;
  phone: string | null;
  locale: string;
  product_slug: string | null;
  room_count: string | null;
  assistant_name_choice: string | null;
  hardware_preference: string | null;
  message: string;
  status: "new" | "in_review" | "responded" | "closed";
  admin_notes: string | null;
  created_at: string;
}

export interface CreateEnquiryInput {
  user_id: number | null;
  type: "enquiry" | "quotation" | "support";
  name: string;
  email: string;
  phone: string | null;
  locale: string;
  product_slug: string | null;
  room_count: string | null;
  assistant_name_choice: string | null;
  hardware_preference: string | null;
  message: string;
}

export interface ReviewRecord {
  id: number;
  author_name: string;
  location: string;
  product_slug: string | null;
  rating: number | null;
  quote: string;
  status: "pending" | "approved" | "placeholder";
  is_verified: boolean;
  created_at: string;
}

export interface LanguageRecord {
  code: string;
  name: string;
  native_name: string;
  is_enabled: boolean;
  is_default: boolean;
  direction: "ltr" | "rtl";
}

export interface AuditLogRecord {
  id: number;
  actor_user_id: number | null;
  actor_email: string;
  action: string;
  target_type: string;
  target_id: string | null;
  details_json: string | null;
  created_at: string;
}

export interface AdminSummary {
  totalProducts: number;
  totalDocs: number;
  totalEnquiries: number;
  openEnquiries: number;
  registeredUsers: number;
  recentEvents: Array<{ event_type: string; count: number }>;
}

export interface VoltNestDatabase {
  readonly driver: "postgres" | "local-dev";
  init(): Promise<void>;

  // Users & Sessions
  getUserByEmail(email: string): Promise<UserRecord | null>;
  createUser(input: {
    name: string;
    email: string;
    password_hash: string;
    role: "customer" | "admin";
    preferred_locale: string;
    preferred_assistant_name: string;
  }): Promise<UserRecord>;
  updateUserProfile(
    userId: number,
    input: {
      name: string;
      preferred_locale: string;
      preferred_assistant_name: string;
    }
  ): Promise<void>;
  createSession(
    userId: number,
    tokenHash: string,
    expiresAt: string
  ): Promise<void>;
  getSessionUser(tokenHash: string): Promise<SessionWithUser | null>;
  deleteSession(tokenHash: string): Promise<void>;

  // Products
  listProducts(includeUnpublished: boolean): Promise<ProductRecord[]>;
  getProductBySlug(
    slug: string,
    includeUnpublished: boolean
  ): Promise<ProductRecord | null>;
  createProduct(input: CreateProductInput): Promise<ProductRecord>;
  updateProduct(
    slug: string,
    input: UpdateProductInput
  ): Promise<ProductRecord | null>;
  deleteProduct(slug: string): Promise<boolean>;

  // Documentation
  listDocs(includeUnpublished: boolean): Promise<DocumentationRecord[]>;
  listDocsForProduct(productSlug: string): Promise<DocumentationRecord[]>;
  getDocBySlug(
    slug: string,
    includeUnpublished: boolean
  ): Promise<DocumentationRecord | null>;
  createDoc(input: CreateDocInput): Promise<DocumentationRecord>;
  updateDoc(
    slug: string,
    input: UpdateDocInput
  ): Promise<DocumentationRecord | null>;
  deleteDoc(slug: string): Promise<boolean>;

  // Enquiries
  listAllEnquiries(): Promise<EnquiryRecord[]>;
  listEnquiriesForUser(userId: number, email: string): Promise<EnquiryRecord[]>;
  createEnquiry(input: CreateEnquiryInput): Promise<EnquiryRecord>;
  updateEnquiryStatus(
    id: number,
    status: EnquiryRecord["status"],
    adminNotes: string | null
  ): Promise<EnquiryRecord | null>;

  // Reviews
  listReviews(scope: "all" | "public"): Promise<{
    reviews: ReviewRecord[];
    isPlaceholder: boolean;
  }>;
  createReview(input: {
    author_name: string;
    location: string;
    product_slug: string | null;
    rating: number | null;
    quote: string;
    status: ReviewRecord["status"];
    is_verified: boolean;
  }): Promise<ReviewRecord>;
  moderateReview(
    id: number,
    status: ReviewRecord["status"],
    isVerified?: boolean
  ): Promise<ReviewRecord | null>;
  deleteReview(id: number): Promise<boolean>;

  // Languages
  listLanguages(enabledOnly?: boolean): Promise<LanguageRecord[]>;
  toggleLanguage(code: string, isEnabled: boolean): Promise<boolean>;

  // Audit & Activity
  logAudit(input: {
    actorUserId: number | null;
    actorEmail: string;
    action: string;
    targetType: string;
    targetId: string | null;
    details: Record<string, unknown> | null;
  }): Promise<void>;
  logActivity(eventType: string, path: string, locale: string): Promise<void>;
  getAdminAuditAndSummary(): Promise<{
    auditLogs: AuditLogRecord[];
    summary: AdminSummary;
  }>;
}
