import { beforeEach, describe, expect, it, vi } from "vitest";
import { prismaMock } from "../__mocks__/prisma";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  getUserImage: vi.fn(),
  uploadFile: vi.fn(),
  deleteFile: vi.fn(),
  getPublicUrl: vi.fn(),
  extractStoragePath: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("next/headers", () => ({
  headers: vi.fn().mockResolvedValue(new Headers()),
}));
vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));
vi.mock("@/lib/db", () => ({ prisma: prismaMock }));
vi.mock("@/services/user", () => ({
  UserService: { getUserImage: mocks.getUserImage },
}));
vi.mock("@/services/storage", () => ({
  StorageHelpers: vi.fn(function StorageHelpers() {
    return {
      uploadFile: mocks.uploadFile,
      deleteFile: mocks.deleteFile,
      getPublicUrl: mocks.getPublicUrl,
    };
  }),
  extractStoragePath: mocks.extractStoragePath,
}));

import {
  uploadOrganizationLogo,
  uploadUserProfileImage,
} from "@/actions/helpers-sf";
import { BUCKET_SIZE_LIMITS } from "@/types/Statics";

function formWithFile(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  return formData;
}

describe("avatar upload server validation", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.getSession.mockResolvedValue({ user: { id: "user-1" } });
  });

  it.each([
    [
      new File(["invalid"], "avatar.gif", { type: "image/gif" }),
      "نوع الصورة غير مدعوم. يرجى اختيار صورة بصيغة JPG أو PNG.",
    ],
    [
      new File([new Uint8Array(BUCKET_SIZE_LIMITS.avatars + 1)], "large.png", {
        type: "image/png",
      }),
      "حجم الصورة يتجاوز الحد الأقصى (10 ميغابايت).",
    ],
  ])(
    "rejects invalid profile images before storage upload",
    async (file, error) => {
      await expect(uploadUserProfileImage(formWithFile(file))).resolves.toEqual(
        { success: false, error },
      );

      expect(mocks.getUserImage).not.toHaveBeenCalled();
      expect(mocks.uploadFile).not.toHaveBeenCalled();
    },
  );

  it.each([
    [
      new File(["invalid"], "logo.gif", { type: "image/gif" }),
      "نوع الصورة غير مدعوم. يرجى اختيار صورة بصيغة JPG أو PNG.",
    ],
    [
      new File([new Uint8Array(BUCKET_SIZE_LIMITS.avatars + 1)], "large.png", {
        type: "image/png",
      }),
      "حجم الصورة يتجاوز الحد الأقصى (10 ميغابايت).",
    ],
  ])(
    "rejects invalid organization logos before database and storage access",
    async (file, error) => {
      await expect(uploadOrganizationLogo(formWithFile(file))).resolves.toEqual(
        { success: false, error },
      );

      expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
      expect(mocks.uploadFile).not.toHaveBeenCalled();
    },
  );
});
