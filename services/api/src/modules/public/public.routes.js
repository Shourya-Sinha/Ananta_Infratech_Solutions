"use strict";

/**
 * Public, no-login endpoints for the mobile welcome / guest experience.
 *
 *   GET  /public/work-types     active trades + indicative daily wage (₹)
 *   GET  /public/announcements  Super Admin broadcasts for everyone (audience ALL)
 *   POST /public/contact        "Message the Super Admin" from the login/register
 *                               screens (creates a notification for each active
 *                               Super Admin, so push + in-app inbox both receive it)
 *
 * Only content that is meant for the public is exposed here. Nothing returns
 * worker, salary or finance data.
 */
const { Router } = require("express");
const { CONTACT_TOPICS, contactSchema } = require("./public.schemas");
const { WorkType } = require("../../db/models/WorkType");
const { Announcement } = require("../../db/models/Notice");
const { Role } = require("../../db/models/Role");
const { User } = require("../../db/models/User");
const { AppError } = require("../../errors/AppError");
const { asyncHandler } = require("../../middleware/errorHandler");
const { NotificationService } = require("../notifications/notification.service");
const { paiseToRupees } = require("@ananta/utils");

const publicRouter = Router();

publicRouter.get(
  "/work-types",
  asyncHandler(async (_req, res) => {
    const items = await WorkType.find({ isActive: true }).sort({ name: 1 });
    res.json({
      success: true,
      data: items.map((w) => ({
        id: w._id.toString(),
        name: w.name,
        code: w.code,
        defaultDailyRate: paiseToRupees(w.defaultDailyRatePaise)
      }))
    });
  })
);

publicRouter.get(
  "/announcements",
  asyncHandler(async (_req, res) => {
    const now = new Date();
    const items = await Announcement.find({
      isActive: true,
      audience: "ALL",
      $or: [{ expiresAt: null }, { expiresAt: { $gte: now } }]
    })
      .sort({ pinned: -1, createdAt: -1 })
      .limit(10)
      .select("title body pinned createdAt");
    res.json({ success: true, data: items });
  })
);

/** Active Super Admin user ids (roles whose base is SUPER_ADMIN, incl. custom roles). */
async function superAdminUserIds() {
  const roles = await Role.find({ baseRole: "SUPER_ADMIN" }).select("_id");
  if (roles.length === 0) return [];
  const users = await User.find({ role: { $in: roles.map((r) => r._id) }, status: "ACTIVE" }).select("_id");
  return users.map((u) => u._id.toString());
}

publicRouter.post(
  "/contact",
  require("../../middleware/rateLimit").contactRateLimit,
  asyncHandler(async (req, res) => {
    const input = contactSchema.parse(req.body);
    const adminIds = await superAdminUserIds();
    if (adminIds.length === 0) {
      throw AppError.conflict("Support is unavailable right now. Please try again later or call the office.");
    }

    const topicLabel = CONTACT_TOPICS[input.topic];
    const title = `${topicLabel}: ${input.name}`;
    const body = `${input.message}\n\nMobile: ${input.phone}${input.context ? `\nApp message: ${input.context}` : ""}`;

    await Promise.all(
      adminIds.map((recipient) =>
        NotificationService.send({
          recipient,
          type: "PUBLIC_CONTACT",
          title,
          body: body.slice(0, 1000),
          data: { name: input.name, phone: input.phone, topic: input.topic }
        }).catch(() => null)
      )
    );

    res.status(201).json({ success: true, data: { delivered: adminIds.length } });
  })
);

module.exports = { publicRouter, superAdminUserIds, CONTACT_TOPICS, contactSchema };
