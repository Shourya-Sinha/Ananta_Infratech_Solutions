"use strict";

/**
 * Upload policy for worker documents and salary receipts.
 *
 * 1. multer `fileFilter` rejects anything whose CLAIMED mimetype is not on
 *    the allow-list (images + PDF).
 * 2. `checkFileContent` then checks the REAL bytes (magic numbers). A file
 *    renamed to .png or sent with a fake Content-Type is rejected, so an
 *    HTML/SVG/script payload can never be stored and served as a document.
 */
const { AppError } = require("../errors/AppError");

const ALLOWED_UPLOAD_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "application/pdf"]);

/** Returns the real type of the buffer, or null if it is not an allowed type. */
function sniffMime(buf) {
  if (!buf || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  if (buf.toString("latin1", 0, 4) === "%PDF") return "application/pdf";
  if (buf.toString("latin1", 4, 8) === "ftyp") {
    const brand = buf.toString("latin1", 8, 12);
    if (["heic", "heix", "heim", "heis", "mif1", "msf1"].includes(brand)) return "image/heic";
  }
  return null;
}

function fileFilter(_req, file, cb) {
  if (ALLOWED_UPLOAD_MIME.has(file.mimetype)) return cb(null, true);
  return cb(AppError.validation("Only JPG, PNG, WEBP, HEIC or PDF files can be uploaded."));
}

function checkFileContent(req, _res, next) {
  if (!req.file) return next();
  const real = sniffMime(req.file.buffer);
  if (!real) {
    return next(AppError.validation("The file content is not a supported JPG, PNG, WEBP, HEIC or PDF."));
  }
  // Trust the verified type from now on, not the client's claim.
  req.file.mimetype = real;
  return next();
}

module.exports = { ALLOWED_UPLOAD_MIME, sniffMime, fileFilter, checkFileContent };
