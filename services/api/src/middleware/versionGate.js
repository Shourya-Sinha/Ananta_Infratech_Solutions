"use strict";

/**
 * STRICT version gate for every business API request.
 *
 * Clients identify themselves on every request:
 *   x-client: mobile | admin-web
 *   x-app-version: 1.2.0
 * Total version control = EXACT match with the server RELEASE_VERSION.
 * Anything else gets 426 Upgrade Required + code FORCE_UPDATE, and the
 * client apps turn that into a strict, non-dismissible update popup
 * (mobile: update the app; admin web: refresh to load the new UI).
 *
 * This includes:
 *   - an official client with an old or missing version header;
 *   - an UNIDENTIFIED caller (no x-client header). Builds from before the
 *     version headers existed send no header at all, so they must be
 *     blocked too, or they could keep connecting forever.
 *
 * Always-allowed paths (so a blocked client can still learn the required
 * version): /system/version, /version, /status, /health*, docs.
 */
const { RELEASE_VERSION, getVersionInfo, isValidVersion, compareVersions } = require("../config/version");

const OFFICIAL_CLIENTS = new Set(["mobile", "admin-web"]);
const EXEMPT_SUFFIXES = ["/system/version", "/version", "/status", "/health", "/docs", "/openapi.json"];

function isExempt(req) {
  if (req.method === "OPTIONS") return true;
  return EXEMPT_SUFFIXES.some((suffix) => req.path === suffix || req.path.endsWith(suffix));
}

function rejectForUpdate(req, res, client, clientVersion) {
  const info = getVersionInfo(client || null);
  const isAdmin = client === "admin-web";
  return res.status(426).json({
    success: false,
    error: {
      code: "FORCE_UPDATE",
      message: info.updateMessage,
      details: {
        client: client || null,
        currentVersion: clientVersion || null,
        requiredVersion: RELEASE_VERSION,
        minimumSupportedVersion: info.minimumSupportedVersion,
        updateUrl: isAdmin ? info.updateUrl.adminWeb : info.updateUrl.mobile,
        releaseVersion: RELEASE_VERSION
      }
    }
  });
}

function versionGate(req, res, next) {
  res.setHeader("x-release-version", RELEASE_VERSION);
  res.setHeader("x-client-latest-version", RELEASE_VERSION);

  if (isExempt(req)) return next();

  const client = String(req.headers["x-client"] ?? "").toLowerCase();
  const clientVersion = String(req.headers["x-app-version"] ?? "");

  // Unidentified caller: no official client header at all → treated as outdated.
  if (!OFFICIAL_CLIENTS.has(client)) return rejectForUpdate(req, res, "", clientVersion);

  const outdated = !isValidVersion(clientVersion) || compareVersions(clientVersion, RELEASE_VERSION) !== 0;
  if (!outdated) return next();

  return rejectForUpdate(req, res, client, clientVersion);
}

module.exports = { versionGate, OFFICIAL_CLIENTS };
