"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Upload, Trash2, Plus, LogOut } from "lucide-react";
import type {
  DocumentationRecord,
  EnquiryRecord,
  LanguageRecord,
  ProductRecord,
  ReviewRecord,
} from "@/lib/db";

interface AuditEntry {
  id: number;
  actor_email: string;
  action: string;
  target_type: string;
  target_id: string | null;
  details_json: string | null;
  created_at: string;
}

interface AdminSummary {
  totalProducts: number;
  totalDocs: number;
  totalEnquiries: number;
  openEnquiries: number;
  registeredUsers: number;
  recentEvents: Array<{ event_type: string; count: number }>;
}

export function AdminConsoleClient({
  isAdmin,
  adminEmail,
}: {
  isAdmin: boolean;
  adminEmail?: string;
}) {
  const [authenticated, setAuthenticated] = useState(isAdmin);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [tab, setTab] = useState<
    "overview" | "products" | "docs" | "enquiries" | "reviews" | "languages"
  >("overview");
  const [feedback, setFeedback] = useState<string | null>(null);

  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [docs, setDocs] = useState<DocumentationRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [languages, setLanguages] = useState<LanguageRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
  const [summary, setSummary] = useState<AdminSummary | null>(null);

  // Create Product State
  const [newProdSlug, setNewProdSlug] = useState("");
  const [newProdName, setNewProdName] = useState("");
  const [newProdTagline, setNewProdTagline] = useState("");
  const [newProdTier, setNewProdTier] = useState<"basic" | "pro" | "package" | "custom">("pro");
  const [newProdMcu, setNewProdMcu] = useState("ESP32");
  const [newProdSummary, setNewProdSummary] = useState("");

  // Create Doc State
  const [newDocSlug, setNewDocSlug] = useState("");
  const [newDocTitle, setNewDocTitle] = useState("");
  const [newDocCategory, setNewDocCategory] = useState("Product Manual");
  const [newDocSummary, setNewDocSummary] = useState("");
  const [newDocMarkdown, setNewDocMarkdown] = useState("");

  // Create Review State
  const [revAuthor, setRevAuthor] = useState("");
  const [revLocation, setRevLocation] = useState("");
  const [revQuote, setRevQuote] = useState("");

  const loadAll = async () => {
    const [pRes, dRes, eRes, rRes, lRes, aRes] = await Promise.all([
      fetch("/api/products?all=1"),
      fetch("/api/docs?all=1"),
      fetch("/api/enquiries"),
      fetch("/api/reviews?all=1"),
      fetch("/api/languages"),
      fetch("/api/admin/audit"),
    ]);

    if (pRes.ok) setProducts((await pRes.json()).products || []);
    if (dRes.ok) setDocs((await dRes.json()).docs || []);
    if (eRes.ok) setEnquiries((await eRes.json()).enquiries || []);
    if (rRes.ok) setReviews((await rRes.json()).reviews || []);
    if (lRes.ok) setLanguages((await lRes.json()).languages || []);
    if (aRes.ok) {
      const aData = await aRes.json();
      setAuditLogs(aData.auditLogs || []);
      setSummary(aData.summary || null);
    }
  };

  useEffect(() => {
    if (authenticated) {
      loadAll();
    }
  }, [authenticated]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: loginEmail, password: loginPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Sign in failed");
      return;
    }
    if (data.user?.role !== "admin") {
      setAuthError("This account does not have Administrator privileges.");
      return;
    }
    setAuthenticated(true);
    setLoginPassword("");
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
  };

  const handleUploadAsset = async (
    slug: string,
    field: "image_url" | "model_url",
    file: File
  ) => {
    setFeedback(null);
    const fd = new FormData();
    fd.append("file", file);
    const upRes = await fetch("/api/uploads", { method: "POST", body: fd });
    const upData = await upRes.json();
    if (!upRes.ok) {
      setFeedback(upData.error || "Upload failed");
      return;
    }
    const patchRes = await fetch(`/api/products/${slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: upData.url }),
    });
    if (patchRes.ok) {
      setFeedback(`Uploaded ${upData.filename} (${field}) to ${slug}`);
      loadAll();
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: newProdSlug,
        name: newProdName,
        tagline: newProdTagline,
        tier: newProdTier,
        mcu_family: newProdMcu,
        summary: newProdSummary,
        description: newProdSummary + " Configured with local-first control.",
        specs: [
          { label: "Hardware Silicon", value: newProdMcu, status: "verified" },
          { label: "Datasheet", value: "[PLACEHOLDER: Pending final datasheet]", status: "placeholder" },
        ],
        features: ["Room lights and fan automation", "Local-first privacy control"],
        compatibility: ["Standard residential circuits"],
        highlights: [
          { key: "mcu", title: `${newProdMcu} Core`, detail: "Local-first controller logic." },
        ],
        is_featured: false,
        is_published: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Failed to create product");
    } else {
      setFeedback(`Created product ${data.product.name}`);
      setNewProdSlug("");
      setNewProdName("");
      setNewProdTagline("");
      setNewProdSummary("");
      loadAll();
    }
  };

  const handleToggleProductPublish = async (p: ProductRecord) => {
    await fetch(`/api/products/${p.slug}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_published: !p.is_published }),
    });
    loadAll();
  };

  const handleDeleteProduct = async (slug: string) => {
    await fetch(`/api/products/${slug}`, { method: "DELETE" });
    setFeedback(`Deleted product ${slug}`);
    loadAll();
  };

  const handleCreateDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/docs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: newDocSlug,
        title: newDocTitle,
        category: newDocCategory,
        summary: newDocSummary,
        content_markdown: newDocMarkdown,
        version: "v1.0",
        is_published: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Could not create document");
    } else {
      setFeedback(`Published documentation ${newDocTitle}`);
      setNewDocSlug("");
      setNewDocTitle("");
      setNewDocSummary("");
      setNewDocMarkdown("");
      loadAll();
    }
  };

  const handleUpdateEnquiry = async (
    id: number,
    status: EnquiryRecord["status"],
    admin_notes: string
  ) => {
    await fetch(`/api/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, admin_notes }),
    });
    setFeedback(`Updated enquiry #${id}`);
    loadAll();
  };

  const handleModerateReview = async (
    id: number,
    status: ReviewRecord["status"]
  ) => {
    await fetch(`/api/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, is_verified: status === "approved" }),
    });
    loadAll();
  };

  const handleAddVerifiedReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        author_name: revAuthor,
        location: revLocation,
        quote: revQuote,
        status: "approved",
        is_verified: true,
      }),
    });
    if (res.ok) {
      setRevAuthor("");
      setRevLocation("");
      setRevQuote("");
      setFeedback("Published verified customer testimonial.");
      loadAll();
    }
  };

  const handleToggleLanguage = async (lang: LanguageRecord) => {
    const res = await fetch("/api/languages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: lang.code, is_enabled: !lang.is_enabled }),
    });
    if (!res.ok) {
      const data = await res.json();
      setFeedback(data.error || "Cannot toggle language");
    } else {
      loadAll();
    }
  };

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-[var(--vn-border)] bg-[#161618] p-8 text-[var(--vn-warm-white)]">
        <div className="flex items-center gap-2 font-spec text-xs uppercase tracking-widest text-[var(--vn-lavender)]">
          <ShieldCheck className="h-4 w-4" />
          <span>Protected Administration</span>
        </div>
        <h2 className="font-editorial mt-2 text-3xl font-medium">
          Admin Sign In
        </h2>
        <p className="mt-2 text-xs text-white/65">
          Sign in with your administrator credentials configured via environment
          variables.
        </p>

        {authError ? (
          <div className="mt-4 rounded-xl border border-red-400/40 bg-red-500/15 p-3 text-xs text-red-200">
            {authError}
          </div>
        ) : null}

        <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
          <div>
            <label className="block font-spec text-xs uppercase text-white/70">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-spec text-xs uppercase text-white/70">
              Password
            </label>
            <input
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-[var(--vn-lavender)] px-5 py-3 font-spec text-xs font-semibold uppercase tracking-widest text-[var(--vn-obsidian)] hover:bg-[var(--vn-warm-white)]"
          >
            Enter Admin Portal
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Admin Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#161618] px-6 py-4 text-[var(--vn-warm-white)]">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-5 w-5 text-[var(--vn-lavender)]" />
          <span className="font-spec text-xs uppercase tracking-wider">
            Admin Session: {adminEmail || "Authenticated"}
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 font-spec text-xs hover:border-[var(--vn-lavender)]"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            "overview",
            "products",
            "docs",
            "enquiries",
            "reviews",
            "languages",
          ] as const
        ).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 font-spec text-xs uppercase tracking-wider transition ${
              tab === t
                ? "bg-[var(--vn-charcoal)] text-[var(--vn-warm-white)]"
                : "border border-[var(--vn-border)] bg-[var(--vn-cream)] hover:border-[var(--vn-charcoal)]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {feedback ? (
        <div className="rounded-xl border border-[var(--vn-lavender-deep)] bg-[var(--vn-lavender-pale)]/60 px-4 py-3 font-spec text-xs">
          {feedback}
        </div>
      ) : null}

      {/* OVERVIEW */}
      {tab === "overview" ? (
        <div className="space-y-6">
          {summary ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              {[
                { label: "Products", val: summary.totalProducts },
                { label: "Docs", val: summary.totalDocs },
                { label: "Enquiries", val: summary.totalEnquiries },
                { label: "Open Queue", val: summary.openEnquiries },
                { label: "Customers", val: summary.registeredUsers },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-5"
                >
                  <div className="font-spec text-[11px] uppercase text-[var(--vn-muted)]">
                    {stat.label}
                  </div>
                  <div className="font-editorial mt-1 text-4xl font-semibold">
                    {stat.val}
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          <div className="rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-6">
            <h3 className="font-editorial text-2xl font-medium">
              Administrative Audit Trail
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left font-spec text-xs">
                <thead className="border-b border-[var(--vn-border)] text-[var(--vn-muted)]">
                  <tr>
                    <th className="py-2 pr-4">Time</th>
                    <th className="py-2 pr-4">Actor</th>
                    <th className="py-2 pr-4">Action</th>
                    <th className="py-2">Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--vn-border)]">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2 pr-4">{log.created_at}</td>
                      <td className="py-2 pr-4">{log.actor_email}</td>
                      <td className="py-2 pr-4 text-[var(--vn-lavender-deep)]">
                        {log.action}
                      </td>
                      <td className="py-2">
                        {log.target_type}: {log.target_id}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {/* PRODUCTS */}
      {tab === "products" ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {products.map((p) => (
              <div
                key={p.slug}
                className="rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-spec text-xs uppercase text-[var(--vn-lavender-deep)]">
                      {p.tier} · {p.mcu_family}
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold">
                      {p.name}
                    </h3>
                    <p className="text-xs text-[var(--vn-muted)]">{p.tagline}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleProductPublish(p)}
                      className={`rounded-full px-3 py-1 font-spec text-[11px] ${
                        p.is_published
                          ? "bg-emerald-500/15 text-emerald-800"
                          : "bg-amber-500/15 text-amber-800"
                      }`}
                    >
                      {p.is_published ? "Published" : "Draft"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(p.slug)}
                      aria-label={`Delete ${p.name}`}
                      className="rounded-full border border-red-300 p-1.5 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--vn-border)] pt-3">
                  <div className="space-y-1 font-spec text-[11px] text-[var(--vn-muted)]">
                    <div>Photo: {p.image_url || "[No uploaded image]"}</div>
                    <div>3D Model: {p.model_url || "[Illustrative Concept Fallback]"}</div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--vn-charcoal)] px-3 py-1.5 font-spec text-[11px] hover:bg-[var(--vn-charcoal)] hover:text-white">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload Image</span>
                      <input
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,.svg"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUploadAsset(p.slug, "image_url", file);
                        }}
                      />
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--vn-lavender-deep)] px-3 py-1.5 font-spec text-[11px] text-[var(--vn-lavender-deep)] hover:bg-[var(--vn-lavender-deep)] hover:text-white">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload 3D (.glb/.gltf)</span>
                      <input
                        type="file"
                        accept=".glb,.gltf"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUploadAsset(p.slug, "model_url", file);
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCreateProduct}
            className="h-fit rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-6 lg:col-span-5"
          >
            <h3 className="flex items-center gap-2 font-editorial text-2xl font-medium">
              <Plus className="h-5 w-5" /> Create Product
            </h3>
            <div className="mt-4 space-y-3 text-sm">
              <input
                type="text"
                required
                placeholder="slug-e-g-voltnest-mini"
                value={newProdSlug}
                onChange={(e) => setNewProdSlug(e.target.value)}
                className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
              />
              <input
                type="text"
                required
                placeholder="Product Name"
                value={newProdName}
                onChange={(e) => setNewProdName(e.target.value)}
                className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
              />
              <input
                type="text"
                required
                placeholder="Tagline"
                value={newProdTagline}
                onChange={(e) => setNewProdTagline(e.target.value)}
                className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newProdTier}
                  onChange={(e) =>
                    setNewProdTier(
                      e.target.value as "basic" | "pro" | "package" | "custom"
                    )
                  }
                  className="rounded-xl border border-[var(--vn-border)] bg-white px-3 py-2"
                >
                  <option value="basic">basic</option>
                  <option value="pro">pro</option>
                  <option value="package">package</option>
                  <option value="custom">custom</option>
                </select>
                <input
                  type="text"
                  required
                  value={newProdMcu}
                  onChange={(e) => setNewProdMcu(e.target.value)}
                  className="rounded-xl border border-[var(--vn-border)] bg-white px-3 py-2"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Summary (min 10 chars)"
                value={newProdSummary}
                onChange={(e) => setNewProdSummary(e.target.value)}
                className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-[var(--vn-charcoal)] py-2.5 font-spec text-xs uppercase tracking-wider text-white hover:bg-[var(--vn-lavender-deep)]"
              >
                Publish Product
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* DOCS */}
      {tab === "docs" ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {docs.map((d) => (
              <div
                key={d.slug}
                className="rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-5"
              >
                <div className="font-spec text-xs text-[var(--vn-lavender-deep)]">
                  {d.category} · {d.version}
                </div>
                <div className="font-editorial text-2xl font-medium">
                  {d.title}
                </div>
                <p className="mt-1 text-xs text-[var(--vn-muted)]">{d.summary}</p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCreateDoc}
            className="h-fit space-y-3 rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-6 text-sm lg:col-span-5"
          >
            <h3 className="font-editorial text-2xl font-medium">
              Add Documentation
            </h3>
            <input
              type="text"
              required
              placeholder="doc-slug"
              value={newDocSlug}
              onChange={(e) => setNewDocSlug(e.target.value)}
              className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
            />
            <input
              type="text"
              required
              placeholder="Document Title"
              value={newDocTitle}
              onChange={(e) => setNewDocTitle(e.target.value)}
              className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
            />
            <input
              type="text"
              required
              placeholder="Category"
              value={newDocCategory}
              onChange={(e) => setNewDocCategory(e.target.value)}
              className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
            />
            <input
              type="text"
              required
              placeholder="Summary"
              value={newDocSummary}
              onChange={(e) => setNewDocSummary(e.target.value)}
              className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
            />
            <textarea
              required
              rows={4}
              placeholder="Markdown content..."
              value={newDocMarkdown}
              onChange={(e) => setNewDocMarkdown(e.target.value)}
              className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[var(--vn-charcoal)] py-2.5 font-spec text-xs uppercase tracking-wider text-white"
            >
              Save Documentation
            </button>
          </form>
        </div>
      ) : null}

      {/* ENQUIRIES */}
      {tab === "enquiries" ? (
        <div className="space-y-4">
          {enquiries.length === 0 ? (
            <p className="text-sm text-[var(--vn-muted)]">No enquiries recorded yet.</p>
          ) : (
            enquiries.map((enq) => (
              <div
                key={enq.id}
                className="rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-spec text-xs uppercase text-[var(--vn-lavender-deep)]">
                    VN-{String(enq.id).padStart(5, "0")} · {enq.type} ·{" "}
                    {enq.locale}
                  </div>
                  <select
                    value={enq.status}
                    onChange={(e) =>
                      handleUpdateEnquiry(
                        enq.id,
                        e.target.value as EnquiryRecord["status"],
                        enq.admin_notes || ""
                      )
                    }
                    className="rounded-full border border-[var(--vn-border)] bg-white px-3 py-1 font-spec text-xs"
                  >
                    <option value="new">new</option>
                    <option value="in_review">in_review</option>
                    <option value="responded">responded</option>
                    <option value="closed">closed</option>
                  </select>
                </div>
                <div className="mt-2 font-medium">
                  {enq.name} ({enq.email})
                </div>
                <p className="mt-1 text-sm text-[var(--vn-muted)]">
                  {enq.message}
                </p>
                <div className="mt-2 font-spec text-[11px] text-[var(--vn-muted)]">
                  Product: {enq.product_slug || "—"} | Rooms:{" "}
                  {enq.room_count || "—"} | Assistant:{" "}
                  {enq.assistant_name_choice || "—"} | Silicon:{" "}
                  {enq.hardware_preference || "—"}
                </div>
              </div>
            ))
          )}
        </div>
      ) : null}

      {/* REVIEWS */}
      {tab === "reviews" ? (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-spec text-xs uppercase">
                    {rev.author_name} · {rev.location}
                  </span>
                  <select
                    value={rev.status}
                    onChange={(e) =>
                      handleModerateReview(
                        rev.id,
                        e.target.value as ReviewRecord["status"]
                      )
                    }
                    className="rounded-full border border-[var(--vn-border)] bg-white px-3 py-1 font-spec text-xs"
                  >
                    <option value="placeholder">placeholder</option>
                    <option value="pending">pending</option>
                    <option value="approved">approved</option>
                  </select>
                </div>
                <p className="mt-2 text-sm">{rev.quote}</p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddVerifiedReview}
            className="h-fit space-y-3 rounded-3xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-6 text-sm lg:col-span-5"
          >
            <h3 className="font-editorial text-2xl font-medium">
              Add Verified Customer Review
            </h3>
            <input
              type="text"
              required
              placeholder="Customer Name"
              value={revAuthor}
              onChange={(e) => setRevAuthor(e.target.value)}
              className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
            />
            <input
              type="text"
              required
              placeholder="City / Region"
              value={revLocation}
              onChange={(e) => setRevLocation(e.target.value)}
              className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
            />
            <textarea
              required
              rows={3}
              placeholder="Verified testimonial quote..."
              value={revQuote}
              onChange={(e) => setRevQuote(e.target.value)}
              className="w-full rounded-xl border border-[var(--vn-border)] bg-white px-3.5 py-2"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[var(--vn-charcoal)] py-2.5 font-spec text-xs uppercase tracking-wider text-white"
            >
              Approve &amp; Publish Review
            </button>
          </form>
        </div>
      ) : null}

      {/* LANGUAGES */}
      {tab === "languages" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {languages.map((lang) => (
            <div
              key={lang.code}
              className="flex items-center justify-between rounded-2xl border border-[var(--vn-border)] bg-[var(--vn-cream)] p-5"
            >
              <div>
                <div className="font-editorial text-2xl font-medium">
                  {lang.native_name}
                </div>
                <div className="font-spec text-xs text-[var(--vn-muted)]">
                  {lang.name} ({lang.code})
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleLanguage(lang)}
                className={`rounded-full px-4 py-1.5 font-spec text-xs ${
                  lang.is_enabled
                    ? "bg-[var(--vn-lavender)] text-[var(--vn-obsidian)] font-semibold"
                    : "border border-[var(--vn-border)] bg-white text-[var(--vn-muted)]"
                }`}
              >
                {lang.is_enabled ? "Enabled" : "Disabled"}
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
