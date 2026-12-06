import { BUCKET_SIZE_LIMITS } from "@/types/Statics";
import { getAvatarUploadError } from "@/lib/avatar-upload-validation";
import { describe, expect, it } from "vitest";

describe("avatar upload validation", () => {
  it("allows supported image types within the size limit", () => {
    for (const type of ["image/jpeg", "image/jpg", "image/png"]) {
      expect(
        getAvatarUploadError(new File(["image"], "avatar", { type })),
      ).toBeNull();
    }

    expect(
      getAvatarUploadError(
        new File([new Uint8Array(BUCKET_SIZE_LIMITS.avatars)], "avatar.png", {
          type: "image/png",
        }),
      ),
    ).toBeNull();
  });

  it("rejects unsupported image types", () => {
    expect(
      getAvatarUploadError(
        new File(["image"], "avatar.gif", { type: "image/gif" }),
      ),
    ).toBe("نوع الصورة غير مدعوم. يرجى اختيار صورة بصيغة JPG أو PNG.");
  });

  it("rejects images larger than the avatar limit", () => {
    expect(
      getAvatarUploadError(
        new File(
          [new Uint8Array(BUCKET_SIZE_LIMITS.avatars + 1)],
          "large.png",
          { type: "image/png" },
        ),
      ),
    ).toBe("حجم الصورة يتجاوز الحد الأقصى (10 ميغابايت).");
  });
});
