import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const ALLOWED_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".svg",
  ".pdf",
  ".txt",
  ".glb",
  ".gltf",
]);

const MAX_BYTES = 15 * 1024 * 1024; // 15 MB to accommodate CAD/GLB product models

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File must be between 1 byte and 15 MB" },
      { status: 400 }
    );
  }

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return NextResponse.json(
      {
        error: `Unsupported file type (${ext}). Allowed: png, jpg, webp, svg, pdf, txt, glb, gltf`,
      },
      { status: 400 }
    );
  }

  const safeName = `vn-${randomUUID()}${ext}`;
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  fs.mkdirSync(uploadsDir, { recursive: true });
  const destination = path.join(uploadsDir, safeName);

  const bytes = Buffer.from(await file.arrayBuffer());
  fs.writeFileSync(destination, bytes);

  const publicUrl = `/uploads/${safeName}`;

  await logAudit({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "UPLOAD_ASSET",
    targetType: "upload",
    targetId: safeName,
    details: { originalName: file.name, size: file.size, ext },
  });

  return NextResponse.json(
    { url: publicUrl, filename: safeName },
    { status: 201 }
  );
}
