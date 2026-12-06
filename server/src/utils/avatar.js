import { AppError } from "./AppError.js";

export const MAX_AVATAR_BYTES = 100 * 1024; // 100 KB stopgap limit until R2/S3 upload is wired

function isPng(buf) {
  return (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  );
}

function isJpeg(buf) {
  return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
}

function isWebp(buf) {
  return (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  );
}

function looksLikeSvgOrXml(buf) {
  const head = buf.subarray(0, 256).toString("utf8").trimStart().toLowerCase();
  return head.startsWith("<svg") || head.startsWith("<?xml");
}

/**
 * Validates an avatar data URL / base64 string using magic bytes and size cap.
 * Rejects SVG and oversized payloads.
 */
export function parseAndValidateAvatar(fileData) {
  if (typeof fileData !== "string" || !fileData.trim()) {
    throw new AppError("Missing avatar image data.", 400, "INVALID_AVATAR");
  }

  const trimmed = fileData.trim();
  if (/^data:image\/svg\+xml/i.test(trimmed)) {
    throw new AppError("SVG images are not allowed for avatars.", 400, "INVALID_AVATAR");
  }

  const base64 = trimmed.includes(",") ? trimmed.split(",")[1] : trimmed;
  if (!base64) {
    throw new AppError("Invalid avatar image data.", 400, "INVALID_AVATAR");
  }

  const buffer = Buffer.from(base64, "base64");
  if (buffer.length === 0) {
    throw new AppError("Avatar image is empty.", 400, "INVALID_AVATAR");
  }
  if (buffer.length > MAX_AVATAR_BYTES) {
    throw new AppError(
      "Avatar image must be under 100 KB.",
      400,
      "AVATAR_TOO_LARGE"
    );
  }
  if (looksLikeSvgOrXml(buffer)) {
    throw new AppError("SVG images are not allowed for avatars.", 400, "INVALID_AVATAR");
  }

  if (isPng(buffer)) {
    return { contentType: "image/png", ext: "png", buffer, size: buffer.length };
  }
  if (isJpeg(buffer)) {
    return { contentType: "image/jpeg", ext: "jpg", buffer, size: buffer.length };
  }
  if (isWebp(buffer)) {
    return { contentType: "image/webp", ext: "webp", buffer, size: buffer.length };
  }

  throw new AppError(
    "Avatar must be a valid PNG, JPEG, or WebP image.",
    400,
    "INVALID_AVATAR"
  );
}
