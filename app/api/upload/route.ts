import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { uploadToStorage, deleteFromStorage } from "@/lib/s3";

const MAX_FILE_SIZE_BYTES = 30 * 1024 * 1024; // 30 MB max upload limit (with automatic client-side compression)
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "blog";

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // 1. Enforce Server File Size Limit (30 MB)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
      return NextResponse.json(
        {
          error: `File size (${fileSizeMB} MB) exceeds the 30 MB limit. Please select a smaller photo or compress it before uploading.`,
        },
        { status: 413 }
      );
    }

    // 2. Validate MIME Type
    const mimeType = file.type?.toLowerCase() || "";
    if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
      return NextResponse.json(
        {
          error: `Unsupported image format (${mimeType || "unknown"}). Allowed formats: JPG, PNG, WebP, AVIF, and GIF.`,
        },
        { status: 415 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    let buffer: Buffer = Buffer.from(arrayBuffer);
    let uploadFileName = file.name;
    let uploadContentType = file.type || "image/jpeg";

    // Automatically convert uploaded raster images (JPEG/PNG/AVIF) to WebP
    if (["image/jpeg", "image/jpg", "image/png", "image/avif"].includes(mimeType)) {
      buffer = await sharp(buffer)
        .rotate()
        .webp({ quality: 82, effort: 5 })
        .toBuffer();
      const baseName = file.name.replace(/\.[^.]+$/, "");
      uploadFileName = `${baseName || "image"}.webp`;
      uploadContentType = "image/webp";
    }

    const { url, key } = await uploadToStorage(
      buffer,
      uploadFileName,
      uploadContentType,
      folder
    );

    return NextResponse.json({ success: true, url, key });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to upload file to storage" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let target = searchParams.get("url") || searchParams.get("key");

    if (!target) {
      try {
        const body = await req.json();
        target = body?.url || body?.key;
      } catch {}
    }

    if (!target) {
      return NextResponse.json(
        { error: "Image url or key is required for deletion" },
        { status: 400 }
      );
    }

    const deleted = await deleteFromStorage(target);
    return NextResponse.json({
      success: true,
      deleted,
      message: deleted
        ? "Object removed from Neon Object Storage"
        : "Image was not stored in Neon storage or already removed",
    });
  } catch (error: any) {
    console.error("Delete image error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to remove image from storage" },
      { status: 500 }
    );
  }
}

