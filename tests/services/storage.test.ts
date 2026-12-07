import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  clients: [] as Array<{
    config: Record<string, unknown>;
    send: ReturnType<typeof vi.fn>;
  }>,
  commands: [] as Array<{ name: string; input: Record<string, unknown> }>,
  send: vi.fn(),
}));

vi.mock("@aws-sdk/client-s3", () => {
  class S3ClientMock {
    send = mocks.send;

    constructor(public config: Record<string, unknown>) {
      mocks.clients.push({ config, send: this.send });
    }
  }

  class PutObjectCommandMock {
    constructor(public input: Record<string, unknown>) {
      mocks.commands.push({ name: "PutObjectCommand", input });
    }
  }

  class GetObjectCommandMock {
    constructor(public input: Record<string, unknown>) {
      mocks.commands.push({ name: "GetObjectCommand", input });
    }
  }

  class DeleteObjectCommandMock {
    constructor(public input: Record<string, unknown>) {
      mocks.commands.push({ name: "DeleteObjectCommand", input });
    }
  }

  class ListObjectsV2CommandMock {
    constructor(public input: Record<string, unknown>) {
      mocks.commands.push({ name: "ListObjectsV2Command", input });
    }
  }

  return {
    S3Client: S3ClientMock,
    PutObjectCommand: PutObjectCommandMock,
    GetObjectCommand: GetObjectCommandMock,
    DeleteObjectCommand: DeleteObjectCommandMock,
    ListObjectsV2Command: ListObjectsV2CommandMock,
  };
});

async function loadStorage() {
  return import("@/services/storage");
}

function setStorageEnv() {
  vi.stubEnv("S3_ENDPOINT", "https://s3.example.test");
  vi.stubEnv("S3_ACCESS_KEY_ID", "access-key");
  vi.stubEnv("S3_SECRET_ACCESS_KEY", "secret-key");
  vi.stubEnv("S3_BUCKET", "badir-bucket");
  vi.stubEnv("S3_PUBLIC_URL", "https://cdn.example.test///");
}

describe("StorageHelpers", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    vi.resetAllMocks();
    mocks.clients.length = 0;
    mocks.commands.length = 0;
  });

  it("extracts storage-relative paths from null, legacy, and current URLs", async () => {
    const { extractStoragePath } = await loadStorage();
    vi.stubEnv("S3_BUCKET", "badir-bucket");

    expect(extractStoragePath(null)).toBeNull();
    expect(
      extractStoragePath(
        "https://project.supabase.co/storage/v1/object/public/avatars/user%201/profile.png",
      ),
    ).toBe("user 1/profile.png");
    expect(
      extractStoragePath(
        "https://cdn.example.test/avatars/user%201/profile.png",
      ),
    ).toBe("user 1/profile.png");
    expect(
      extractStoragePath(
        "https://s3.example.test/badir-bucket/post-images/post%201.png",
      ),
    ).toBe("post 1.png");
  });

  it("accepts relative paths and strips recognized logical bucket prefixes", async () => {
    const { extractStoragePath } = await loadStorage();

    expect(extractStoragePath("/documents/org-1/license.pdf")).toBe(
      "org-1/license.pdf",
    );
    expect(extractStoragePath("avatars/user-1/photo.png")).toBe(
      "user-1/photo.png",
    );
    expect(extractStoragePath("custom/path/file.pdf")).toBe(
      "custom/path/file.pdf",
    );
    expect(extractStoragePath("avatars")).toBe("avatars");
  });

  it("leaves S3 construction lazy and encodes each public URL segment", async () => {
    setStorageEnv();
    const { StorageHelpers } = await loadStorage();
    const storage = new StorageHelpers();

    await expect(
      storage.getPublicUrl("avatars", "/user 1/profile#photo.png"),
    ).resolves.toBe(
      "https://cdn.example.test/avatars/user%201/profile%23photo.png",
    );
    expect(mocks.clients).toHaveLength(0);
  });

  it("uploads objects with the configured bucket, key, and content type", async () => {
    setStorageEnv();
    vi.stubEnv("S3_REGION", "test-region");
    vi.stubEnv("S3_FORCE_PATH_STYLE", "true");
    const { StorageHelpers } = await loadStorage();
    const storage = new StorageHelpers();
    const file = Buffer.from("image-data");
    mocks.clients.length = 0;

    await expect(
      storage.uploadFile("avatars", "/user-1/photo.png", file, "image/png"),
    ).resolves.toEqual({ path: "user-1/photo.png" });

    expect(mocks.clients).toHaveLength(1);
    expect(mocks.clients[0].config).toEqual(
      expect.objectContaining({
        region: "test-region",
        endpoint: "https://s3.example.test",
        forcePathStyle: true,
        credentials: {
          accessKeyId: "access-key",
          secretAccessKey: "secret-key",
        },
      }),
    );
    expect(mocks.commands).toEqual([
      {
        name: "PutObjectCommand",
        input: {
          Bucket: "badir-bucket",
          Key: "avatars/user-1/photo.png",
          Body: file,
          ContentType: "image/png",
        },
      },
    ]);
  });

  it("reports missing S3 configuration instead of uploading", async () => {
    vi.stubEnv("S3_ACCESS_KEY_ID", "access-key");
    vi.stubEnv("S3_SECRET_ACCESS_KEY", "secret-key");
    vi.stubEnv("S3_BUCKET", "badir-bucket");
    const { StorageHelpers } = await loadStorage();

    await expect(
      new StorageHelpers().uploadFile(
        "documents",
        "file.pdf",
        Buffer.from("x"),
      ),
    ).rejects.toThrow("Missing required environment variable: S3_ENDPOINT");
    expect(mocks.clients).toHaveLength(0);
  });

  it("deletes an object using its prefixed key", async () => {
    setStorageEnv();
    const { StorageHelpers } = await loadStorage();
    mocks.clients.length = 0;

    await new StorageHelpers().deleteFile("post-images", "post-1/image.png");

    expect(mocks.commands).toContainEqual({
      name: "DeleteObjectCommand",
      input: {
        Bucket: "badir-bucket",
        Key: "post-images/post-1/image.png",
      },
    });
  });

  it("downloads an object as a Blob with its content type", async () => {
    setStorageEnv();
    const { StorageHelpers } = await loadStorage();
    const bytes = new Uint8Array([1, 2, 3]);
    const transformToByteArray = vi.fn().mockResolvedValue(bytes);
    mocks.clients.length = 0;
    mocks.send.mockResolvedValue({
      Body: { transformToByteArray },
      ContentType: "image/png",
    });

    const file = await new StorageHelpers().downloadFile(
      "avatars",
      "user-1/photo.png",
    );

    expect(file).toBeInstanceOf(Blob);
    expect(file.type).toBe("image/png");
    expect([...new Uint8Array(await file.arrayBuffer())]).toEqual([1, 2, 3]);
    expect(transformToByteArray).toHaveBeenCalledOnce();
    expect(mocks.commands).toContainEqual({
      name: "GetObjectCommand",
      input: {
        Bucket: "badir-bucket",
        Key: "avatars/user-1/photo.png",
      },
    });
  });

  it("rejects downloads with an empty response body", async () => {
    setStorageEnv();
    const { StorageHelpers } = await loadStorage();
    const storage = new StorageHelpers();
    mocks.send.mockResolvedValue({ Body: undefined });

    await expect(
      storage.downloadFile("documents", "empty.pdf"),
    ).rejects.toThrow("Empty response body for empty.pdf");
  });

  it("lists objects relative to a folder or the logical bucket", async () => {
    setStorageEnv();
    const { StorageHelpers } = await loadStorage();
    const storage = new StorageHelpers();
    mocks.clients.length = 0;
    mocks.send
      .mockResolvedValueOnce({
        Contents: [
          {
            Key: "post-images/initiative-1/photo 1.png",
            Size: 42,
            LastModified: new Date("2026-01-01T00:00:00.000Z"),
          },
          { Key: undefined, Size: 0, LastModified: undefined },
        ],
      })
      .mockResolvedValueOnce({ Contents: undefined });

    await expect(
      storage.listFiles("post-images", "initiative-1"),
    ).resolves.toEqual([
      {
        name: "photo 1.png",
        size: 42,
        updatedAt: new Date("2026-01-01T00:00:00.000Z"),
      },
      { name: "", size: 0, updatedAt: undefined },
    ]);
    await expect(storage.listFiles("avatars")).resolves.toEqual([]);

    expect(mocks.commands).toContainEqual({
      name: "ListObjectsV2Command",
      input: {
        Bucket: "badir-bucket",
        Prefix: "post-images/initiative-1/",
      },
    });
    expect(mocks.commands).toContainEqual({
      name: "ListObjectsV2Command",
      input: { Bucket: "badir-bucket", Prefix: "avatars/" },
    });
  });
});
