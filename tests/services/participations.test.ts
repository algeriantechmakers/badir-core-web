import {
  ParticipantRole,
  ParticipationStatus,
  TargetAudience,
} from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prismaMock } from "../__mocks__/prisma";

vi.mock("@/lib/db", () => ({ prisma: prismaMock }));

import { ParticipationService } from "@/services/participations";

describe("ParticipationService", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("combines participant and organizer results with ratings and pagination", async () => {
    prismaMock.initiativeParticipant.count.mockResolvedValue(1);
    prismaMock.initiative.count
      .mockResolvedValueOnce(1)
      .mockResolvedValueOnce(0);
    prismaMock.initiativeParticipant.findMany.mockResolvedValue([
      {
        initiativeId: "participant-initiative",
        participantRole: ParticipantRole.helper,
        status: ParticipationStatus.approved,
        initiative: {
          id: "participant-initiative",
          category: {},
          organizerUser: null,
          organizerOrg: null,
        },
      },
    ]);
    prismaMock.initiative.findMany
      .mockResolvedValueOnce([
        {
          id: "organized-initiative",
          category: {},
          organizerUser: null,
          organizerOrg: null,
        },
      ])
      .mockResolvedValueOnce([]);
    prismaMock.userInitiativeRating.findMany.mockResolvedValue([
      { initiativeId: "participant-initiative", rating: 5 },
    ]);
    prismaMock.userInitiativeRating.groupBy.mockResolvedValue([
      { initiativeId: "participant-initiative", _avg: { rating: 4.5 } },
      { initiativeId: "organized-initiative", _avg: { rating: 3.5 } },
    ]);

    const result = await ParticipationService.getJoinedParticipations(
      "user-1",
      {
        search: "community",
        categoryId: "category-1",
        targetAudience: TargetAudience.helpers,
        status: ParticipationStatus.approved,
      },
      { page: 1, limit: 3 },
    );

    expect(result).toEqual({
      data: [
        expect.objectContaining({
          type: "participant",
          initiative: expect.objectContaining({
            id: "participant-initiative",
          }),
          rating: { initiativeId: "participant-initiative", rating: 5 },
          avgRating: 4.5,
        }),
        expect.objectContaining({
          type: "organizer",
          initiative: expect.objectContaining({
            id: "organized-initiative",
          }),
          avgRating: 3.5,
        }),
      ],
      pagination: {
        page: 1,
        limit: 3,
        total: 2,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    });
    expect(prismaMock.initiativeParticipant.count).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: "user-1",
          status: ParticipationStatus.approved,
          initiative: expect.objectContaining({
            categoryId: "category-1",
            targetAudience: {
              in: [TargetAudience.helpers, TargetAudience.both],
            },
          }),
          OR: expect.arrayContaining([
            expect.objectContaining({
              initiative: expect.objectContaining({
                titleAr: { contains: "community", mode: "insensitive" },
              }),
            }),
          ]),
        }),
      }),
    );
  });

  it("returns an empty result page when no matching participations exist", async () => {
    prismaMock.initiativeParticipant.count.mockResolvedValue(0);
    prismaMock.initiative.count.mockResolvedValue(0);
    prismaMock.initiativeParticipant.findMany.mockResolvedValue([]);
    prismaMock.initiative.findMany.mockResolvedValue([]);
    prismaMock.userInitiativeRating.findMany.mockResolvedValue([]);
    prismaMock.userInitiativeRating.groupBy.mockResolvedValue([]);

    await expect(
      ParticipationService.getJoinedParticipations(
        "user-1",
        {},
        { page: 2, limit: 5 },
      ),
    ).resolves.toEqual({
      data: [],
      pagination: {
        page: 2,
        limit: 5,
        total: 0,
        totalPages: 0,
        hasNext: false,
        hasPrev: true,
      },
    });
    expect(prismaMock.initiative.findMany).toHaveBeenCalledTimes(1);
  });

  it("includes user participations and initiatives they organize", async () => {
    prismaMock.initiativeParticipant.findMany.mockResolvedValue([
      {
        initiativeId: "joined",
        participantRole: ParticipantRole.participant,
        status: ParticipationStatus.registered,
        initiative: {
          id: "joined",
          category: {},
          organizerUser: null,
          organizerOrg: null,
        },
      },
    ]);
    prismaMock.initiative.findMany.mockResolvedValue([
      {
        id: "organized",
        category: {},
        organizerUser: null,
        organizerOrg: null,
      },
    ]);
    prismaMock.userInitiativeRating.findMany.mockResolvedValue([]);
    prismaMock.userInitiativeRating.groupBy.mockResolvedValue([]);

    await expect(
      ParticipationService.getUserParticipations("user-1"),
    ).resolves.toEqual([
      expect.objectContaining({
        type: "participant",
        initiative: expect.objectContaining({ id: "joined" }),
        avgRating: null,
      }),
      expect.objectContaining({
        type: "organizer",
        participantRole: ParticipantRole.manager,
        initiative: expect.objectContaining({ id: "organized" }),
        avgRating: null,
      }),
    ]);
    expect(prismaMock.initiativeParticipant.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          userId: "user-1",
          status: { not: ParticipationStatus.rejected },
        },
      }),
    );
  });

  it("includes rejected participations when the profile owner requests them", async () => {
    prismaMock.initiativeParticipant.findMany.mockResolvedValue([]);
    prismaMock.initiative.findMany.mockResolvedValue([]);
    prismaMock.userInitiativeRating.findMany.mockResolvedValue([]);
    prismaMock.userInitiativeRating.groupBy.mockResolvedValue([]);

    await ParticipationService.getUserParticipations("user-1", true);

    expect(prismaMock.initiativeParticipant.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "user-1", status: undefined },
      }),
    );
  });

  it("gets all participations", async () => {
    prismaMock.initiativeParticipant.findMany.mockResolvedValue([
      { id: "participation-1" },
    ]);

    await expect(ParticipationService.getAll()).resolves.toEqual([
      { id: "participation-1" },
    ]);
    expect(prismaMock.initiativeParticipant.findMany).toHaveBeenCalledWith({
      include: {
        initiative: {
          include: {
            category: true,
            organizerUser: true,
            organizerOrg: true,
          },
        },
      },
    });
  });

  it("gets a participation by user and initiative IDs", async () => {
    prismaMock.initiativeParticipant.findFirst.mockResolvedValue({
      id: "participation-1",
    });

    await expect(
      ParticipationService.getByIds("user-1", "initiative-1"),
    ).resolves.toEqual({ id: "participation-1" });
    expect(prismaMock.initiativeParticipant.findFirst).toHaveBeenCalledWith({
      where: { initiativeId: "initiative-1", userId: "user-1" },
    });
  });

  it("creates a participant record with sanitized form answers", async () => {
    const formResponses = { motivation: "help", skills: ["planning"] };
    prismaMock.initiativeParticipant.create.mockResolvedValue({
      id: "participation-1",
    });

    await expect(
      ParticipationService.createParticipant(
        "initiative-1",
        "user-1",
        ParticipantRole.helper,
        ParticipationStatus.registered,
        formResponses,
      ),
    ).resolves.toEqual({ id: "participation-1" });
    expect(prismaMock.initiativeParticipant.create).toHaveBeenCalledWith({
      data: {
        initiativeId: "initiative-1",
        userId: "user-1",
        participantRole: ParticipantRole.helper,
        participationForm: formResponses,
        status: ParticipationStatus.registered,
      },
    });
  });

  it("propagates database errors", async () => {
    prismaMock.initiativeParticipant.findFirst.mockRejectedValue(
      new Error("db failed"),
    );

    await expect(
      ParticipationService.getByIds("user-1", "initiative-1"),
    ).rejects.toThrow("db failed");
  });
});
