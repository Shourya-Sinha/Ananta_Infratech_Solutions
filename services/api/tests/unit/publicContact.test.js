"use strict";

/*
 * Guest "message the Super Admin" form (public, no login). Validation must
 * give the exact human message, and only known topics are accepted.
 */
const { contactSchema, CONTACT_TOPICS } = require("../../src/modules/public/public.schemas");

const valid = {
  name: "Ravi Kumar",
  phone: "9876543210",
  topic: "LOGIN_PROBLEM",
  message: "Password reset is not working for me"
};

describe("public contact form validation", () => {
  it("accepts a valid guest message", () => {
    expect(() => contactSchema.parse(valid)).not.toThrow();
  });

  it("rejects an invalid Indian mobile number with the exact message", () => {
    const result = contactSchema.safeParse({ ...valid, phone: "12345" });
    expect(result.success).toBe(false);
    expect(result.error.issues[0].message).toBe("Enter a valid 10-digit Indian mobile number");
  });

  it("rejects unknown topics", () => {
    expect(contactSchema.safeParse({ ...valid, topic: "HACK" }).success).toBe(false);
  });

  it("requires a meaningful message", () => {
    const result = contactSchema.safeParse({ ...valid, message: "help" });
    expect(result.success).toBe(false);
  });

  it("exposes a label for every topic", () => {
    for (const key of Object.keys(CONTACT_TOPICS)) expect(CONTACT_TOPICS[key]).toBeTruthy();
  });
});
