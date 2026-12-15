"use strict";

/*
 * Upload security: the REAL file bytes decide the type, not the client's
 * claimed Content-Type. HTML/SVG/scripts must never pass as documents.
 */
const { sniffMime, checkFileContent } = require("../../src/middleware/uploadPolicy");

const pad = (...parts) => Buffer.concat(parts.map((p) => (Buffer.isBuffer(p) ? p : Buffer.from(p, "latin1"))));

describe("upload content sniffing", () => {
  it("recognises real JPEG, PNG, WEBP, HEIC and PDF content", () => {
    expect(sniffMime(pad([0xff, 0xd8, 0xff, 0xe0], "0000000000000000"))).toBe("image/jpeg");
    expect(sniffMime(pad([0x89, 0x50, 0x4e, 0x47], "0D0A1A0A00000000"))).toBe("image/png");
    expect(sniffMime(pad("RIFF", "0000", "WEBP", "VP8 "))).toBe("image/webp");
    expect(sniffMime(pad("0000", "ftyp", "heic", "0000"))).toBe("image/heic");
    expect(sniffMime(pad("%PDF-1.7", "0000000000"))).toBe("application/pdf");
  });

  it("rejects HTML, SVG and scripts even when renamed or claimed as an image", () => {
    expect(sniffMime(Buffer.from("<html><script>alert(1)</script></html>"))).toBeNull();
    expect(sniffMime(Buffer.from("<svg onload=alert(1)></svg>"))).toBeNull();
    expect(sniffMime(Buffer.from("MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00"))).toBeNull();
  });

  it("rejects too-short or empty buffers", () => {
    expect(sniffMime(Buffer.alloc(4))).toBeNull();
    expect(sniffMime(undefined)).toBeNull();
  });

  it("middleware swaps the claimed mimetype for the verified one and blocks fakes", () => {
    const good = { file: { buffer: pad([0xff, 0xd8, 0xff, 0xe0], "0000000000000000"), mimetype: "application/x-evil" } };
    let err;
    checkFileContent(good, {}, (e) => { err = e; });
    expect(err).toBeUndefined();
    expect(good.file.mimetype).toBe("image/jpeg");

    const fake = { file: { buffer: Buffer.from("<html><script>x</script>padding-bytes"), mimetype: "image/png" } };
    let err2;
    checkFileContent(fake, {}, (e) => { err2 = e; });
    expect(err2).toBeDefined();
    expect(err2.statusCode).toBe(422);
  });
});
