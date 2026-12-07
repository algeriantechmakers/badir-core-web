import { PostStatus, PostType } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prismaMock } from "../__mocks__/prisma";

vi.mock("@/lib/db", () => ({ prisma: prismaMock }));

import { InitiativePostsService } from "@/services/posts";
import { ALLOWED_INITIATIVE_IMAGES } from "@/types/Statics";

describe("InitiativePostsService", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("removes a post and returns notification details", async () => {
    prismaMock.initiativePost.findUnique.mockResolvedValue({
      author: { email: "author@example.com", name: "Author" },
      initiative: { titleAr: "Initiative", organizerOrgId: "org-1" },
      title: null,
    });

    await expect(InitiativePostsService.remove("post-1")).resolves.toEqual({
      authorEmail: "author@example.com",
      authorName: "Author",
      postTitle: "منشور بدون عنوان",
      initiativeTitle: "Initiative",
      organizerOrgId: "org-1",
    });
    expect(prismaMock.initiativePost.delete).toHaveBeenCalledWith({
      where: { id: "post-1" },
    });
  });

  it.each([
    [null, "المنشور غير موجود"],
    [
      {
        author: null,
        initiative: { titleAr: "Initiative", organizerOrgId: null },
        title: "Post",
      },
      "لا يمكن إخطار صاحب المنشور",
    ],
  ])(
    "rejects removing a post when its required data is missing",
    async (post, message) => {
      prismaMock.initiativePost.findUnique.mockResolvedValue(post);

      await expect(InitiativePostsService.remove("post-1")).rejects.toThrow(
        message,
      );
      expect(prismaMock.initiativePost.delete).not.toHaveBeenCalled();
    },
  );

  it("checks the initiative attachment limit", async () => {
    prismaMock.postAttachment.count.mockResolvedValue(2);

    await expect(
      InitiativePostsService.checkInitiativeAttachmentsLimit("initiative-1"),
    ).resolves.toBe(2);
    expect(prismaMock.postAttachment.count).toHaveBeenCalledWith({
      where: { post: { initiativeId: "initiative-1" } },
    });

    prismaMock.postAttachment.count.mockResolvedValue(
      ALLOWED_INITIATIVE_IMAGES,
    );
    await expect(
      InitiativePostsService.checkInitiativeAttachmentsLimit("initiative-1"),
    ).rejects.toThrow("تجاوزت الحد المسموح");
  });

  it("lists initiative posts with optional filters and stable ordering", async () => {
    prismaMock.initiativePost.findMany.mockResolvedValue([{ id: "post-1" }]);

    await expect(
      InitiativePostsService.list("initiative-1", {
        status: PostStatus.published,
        onlyUserId: "author-1",
      }),
    ).resolves.toEqual([{ id: "post-1" }]);
    expect(prismaMock.initiativePost.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          initiativeId: "initiative-1",
          authorId: "author-1",
          status: PostStatus.published,
        },
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      }),
    );
  });

  it("gets one post with its author and attachments", async () => {
    prismaMock.initiativePost.findUnique.mockResolvedValue({ id: "post-1" });

    await expect(InitiativePostsService.getById("post-1")).resolves.toEqual({
      id: "post-1",
    });
    expect(prismaMock.initiativePost.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "post-1" },
        include: { author: expect.any(Object), attachments: true },
      }),
    );
  });

  it("creates posts with defaults and accepts explicit options", async () => {
    prismaMock.initiativePost.create.mockResolvedValue({ id: "post-1" });

    await InitiativePostsService.create({
      initiativeId: "initiative-1",
      authorId: "author-1",
      content: "Update",
    });
    expect(prismaMock.initiativePost.create).toHaveBeenCalledWith({
      data: {
        initiativeId: "initiative-1",
        authorId: "author-1",
        title: undefined,
        content: "Update",
        isPinned: false,
        postType: "announcement",
        status: "draft",
      },
    });

    await InitiativePostsService.create({
      initiativeId: "initiative-1",
      authorId: "author-1",
      title: "Announcement",
      content: "Text",
      isPinned: true,
      postType: "instruction",
      status: PostStatus.published,
    });
    expect(prismaMock.initiativePost.create).toHaveBeenLastCalledWith({
      data: expect.objectContaining({
        isPinned: true,
        postType: "instruction",
        status: PostStatus.published,
      }),
    });
  });

  it("updates posts only for their author or a manager", async () => {
    prismaMock.initiativePost.findUnique.mockResolvedValue({
      authorId: "author-1",
    });
    prismaMock.initiativePost.update.mockResolvedValue({ id: "post-1" });

    await expect(
      InitiativePostsService.update("post-1", "author-1", {
        content: "Updated",
      }),
    ).resolves.toEqual({ id: "post-1" });
    expect(prismaMock.initiativePost.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "post-1" },
        data: { content: "Updated" },
      }),
    );

    await expect(
      InitiativePostsService.update("post-1", "other-user", {
        content: "No access",
      }),
    ).rejects.toThrow("Unauthorized");
    await expect(
      InitiativePostsService.update(
        "post-1",
        "manager",
        { status: PostStatus.archived },
        true,
      ),
    ).resolves.toEqual({ id: "post-1" });
  });

  it("rejects updates for a missing post", async () => {
    prismaMock.initiativePost.findUnique.mockResolvedValue(null);

    await expect(
      InitiativePostsService.update("missing", "author", { title: "Title" }),
    ).rejects.toThrow("Post not found");
  });

  it("deletes posts with requester scoping unless the requester is a manager", async () => {
    prismaMock.initiativePost.delete.mockResolvedValue({ id: "post-1" });

    await InitiativePostsService.delete("post-1", "author-1", false);
    await InitiativePostsService.delete("post-2", "manager-1", true);

    expect(prismaMock.initiativePost.delete).toHaveBeenNthCalledWith(1, {
      where: { id: "post-1", authorId: "author-1" },
    });
    expect(prismaMock.initiativePost.delete).toHaveBeenNthCalledWith(2, {
      where: { id: "post-2" },
    });
  });

  it("pins and unpins posts", async () => {
    prismaMock.initiativePost.update.mockResolvedValue({ id: "post-1" });

    await InitiativePostsService.pin("post-1", true);
    await InitiativePostsService.pin("post-1", false);

    expect(prismaMock.initiativePost.update).toHaveBeenNthCalledWith(1, {
      where: { id: "post-1" },
      data: { isPinned: true },
    });
    expect(prismaMock.initiativePost.update).toHaveBeenNthCalledWith(2, {
      where: { id: "post-1" },
      data: { isPinned: false },
    });
  });

  it("reuses an existing image attachment or creates a new one", async () => {
    prismaMock.postAttachment.findUnique.mockResolvedValue({
      id: "attachment",
    });

    await expect(
      InitiativePostsService.addAttachment("post-1", "https://image.test/1"),
    ).resolves.toEqual({ id: "attachment" });
    expect(prismaMock.postAttachment.create).not.toHaveBeenCalled();

    prismaMock.postAttachment.findUnique.mockResolvedValue(null);
    prismaMock.postAttachment.create.mockResolvedValue({
      id: "new-attachment",
    });
    await expect(
      InitiativePostsService.addAttachment("post-1", "https://image.test/2"),
    ).resolves.toEqual({ id: "new-attachment" });
    expect(prismaMock.postAttachment.create).toHaveBeenCalledWith({
      data: {
        initiativePostId: "post-1",
        imageUrl: "https://image.test/2",
      },
    });
  });

  it("removes attachments by id or URL and rejects an empty request", async () => {
    prismaMock.postAttachment.delete.mockResolvedValue({ id: "attachment-1" });
    prismaMock.postAttachment.deleteMany.mockResolvedValue({ count: 1 });

    await InitiativePostsService.removeAttachment(undefined, "attachment-1");
    await InitiativePostsService.removeAttachment("https://image.test/1");

    expect(prismaMock.postAttachment.delete).toHaveBeenCalledWith({
      where: { id: "attachment-1" },
    });
    expect(prismaMock.postAttachment.deleteMany).toHaveBeenCalledWith({
      where: { imageUrl: "https://image.test/1" },
    });
    await expect(InitiativePostsService.removeAttachment()).rejects.toThrow(
      "Either imageUrl or attachmentId must be provided",
    );
  });

  it("replaces an attachment only when its image changes", async () => {
    prismaMock.postAttachment.findFirst.mockResolvedValue({
      id: "old-attachment",
      imageUrl: "https://image.test/old",
    });
    prismaMock.postAttachment.delete.mockResolvedValue({
      id: "old-attachment",
    });
    prismaMock.postAttachment.create.mockResolvedValue({
      id: "new-attachment",
    });

    await expect(
      InitiativePostsService.updatePostImageAttachment(
        "post-1",
        "https://image.test/new",
      ),
    ).resolves.toEqual({ id: "new-attachment" });
    expect(prismaMock.postAttachment.delete).toHaveBeenCalledWith({
      where: { id: "old-attachment" },
    });

    prismaMock.postAttachment.findFirst.mockResolvedValue({
      id: "same-attachment",
      imageUrl: "https://image.test/same",
    });
    await expect(
      InitiativePostsService.updatePostImageAttachment(
        "post-1",
        "https://image.test/same",
      ),
    ).resolves.toEqual({
      id: "same-attachment",
      imageUrl: "https://image.test/same",
    });
  });

  it("adds an image attachment when the post has none", async () => {
    prismaMock.postAttachment.findFirst.mockResolvedValue(null);
    prismaMock.postAttachment.create.mockResolvedValue({ id: "attachment" });

    await expect(
      InitiativePostsService.updatePostImageAttachment(
        "post-1",
        "https://image.test/new",
      ),
    ).resolves.toEqual({ id: "attachment" });
    expect(prismaMock.postAttachment.create).toHaveBeenCalledWith({
      data: {
        initiativePostId: "post-1",
        imageUrl: "https://image.test/new",
      },
    });
  });

  it("propagates database errors", async () => {
    prismaMock.initiativePost.create.mockRejectedValue(new Error("db failed"));

    await expect(
      InitiativePostsService.create({
        initiativeId: "initiative-1",
        authorId: "author-1",
        content: "Post",
        postType: PostType.update,
      }),
    ).rejects.toThrow("db failed");
  });
});
