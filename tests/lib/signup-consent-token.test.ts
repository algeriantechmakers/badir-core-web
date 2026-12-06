import { createHmac } from "node:crypto";
import {
  SIGNUP_CONSENT_DOCUMENT_PATH,
  SIGNUP_CONSENT_MAX_AGE_SECONDS,
  SIGNUP_CONSENT_VERSION,
} from "@/lib/signup-consent-config";
import {
  createSignupConsentToken,
  verifySignupConsentToken,
} from "@/lib/signup-consent-token";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

function signPayload(payload: string) {
  const encoded = Buffer.from(payload).toString("base64url");
  const signature = createHmac(
    "sha256",
    process.env.BETTER_AUTH_SECRET as string,
  )
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

describe("signup consent tokens", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it.each(["user", "organization"] as const)(
    "creates and verifies a %s consent token",
    (kind) => {
      vi.stubEnv("BETTER_AUTH_SECRET", "test-secret");

      const token = createSignupConsentToken(kind);
      const payload = verifySignupConsentToken(token);

      expect(payload).toEqual(
        expect.objectContaining({
          kind,
          version: SIGNUP_CONSENT_VERSION,
          documentPath: SIGNUP_CONSENT_DOCUMENT_PATH,
          expiresAt: expect.any(Number),
        }),
      );
      expect(new Date(payload!.consentedAt).toString()).not.toBe(
        "Invalid Date",
      );
    },
  );

  it("rejects missing, malformed, and tampered tokens", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "test-secret");

    const token = createSignupConsentToken("user");
    const [encodedPayload, signature] = token.split(".");

    expect(verifySignupConsentToken(undefined)).toBeNull();
    expect(verifySignupConsentToken("not-a-token")).toBeNull();
    expect(
      verifySignupConsentToken(`${encodedPayload}.${signature}x`),
    ).toBeNull();
  });

  it("rejects expired tokens and signed payloads with invalid metadata", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "test-secret");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));

    const validMetadata = {
      kind: "user",
      version: SIGNUP_CONSENT_VERSION,
      documentPath: SIGNUP_CONSENT_DOCUMENT_PATH,
      consentedAt: new Date().toISOString(),
      expiresAt: Date.now() - 1,
    };
    const expiredToken = signPayload(JSON.stringify(validMetadata));
    const invalidVersionToken = signPayload(
      JSON.stringify({
        ...validMetadata,
        version: "older-version",
        expiresAt: Date.now() + SIGNUP_CONSENT_MAX_AGE_SECONDS * 1000,
      }),
    );

    expect(verifySignupConsentToken(expiredToken)).toBeNull();
    expect(verifySignupConsentToken(invalidVersionToken)).toBeNull();
    expect(verifySignupConsentToken(signPayload("not-json"))).toBeNull();
  });

  it("requires the signing secret", () => {
    vi.stubEnv("BETTER_AUTH_SECRET", "");

    expect(() => createSignupConsentToken("user")).toThrow(
      "BETTER_AUTH_SECRET is required for signup consent",
    );
  });
});
