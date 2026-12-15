"use strict";

/** Validation for the public (guest) contact form. Kept free of app config so it is unit-testable. */
const { z } = require("zod");

const CONTACT_TOPICS = {
  LOGIN_PROBLEM: "Can't sign in",
  REGISTRATION_PROBLEM: "Registration problem",
  SALARY_QUESTION: "Salary question",
  GENERAL: "General question",
  OTHER: "Other"
};

const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  topic: z.enum(Object.keys(CONTACT_TOPICS)),
  message: z.string().trim().min(10, "Please describe the problem (at least 10 characters)").max(1000),
  context: z.string().trim().max(300).optional()
});

module.exports = { CONTACT_TOPICS, contactSchema };
