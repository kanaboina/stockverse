import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock @clerk/express
vi.mock("@clerk/express", () => ({
  getAuth: vi.fn(),
  clerkClient: {
    users: {
      getUser: vi.fn(),
    },
  },
}));

// Mock User model
vi.mock("../../models/User.js", () => {
  return {
    default: {
      findOne: vi.fn(),
      create: vi.fn(),
    },
  };
});

import { getAuth, clerkClient } from "@clerk/express";
import User from "../../models/User.js";
import protect from "../../middleware/auth.js";

describe("Auth Middleware (protect)", () => {
  let req, res, next;

  beforeEach(() => {
    vi.clearAllMocks();
    req = {
      headers: {},
      method: "GET",
      originalUrl: "/api/portfolio",
    };
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    };
    next = vi.fn();
  });

  it("returns 401 if Clerk auth userId is missing", async () => {
    getAuth.mockReturnValue({});

    await protect(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Not authorized" });
    expect(next).not.toHaveBeenCalled();
  });

  it("attaches existing user to req.user and calls next()", async () => {
    getAuth.mockReturnValue({ userId: "user_clerk_123" });
    const mockUser = {
      _id: "mongo_user_1",
      clerkUserId: "user_clerk_123",
      name: "John Doe",
      email: "john@example.com",
    };
    User.findOne.mockResolvedValueOnce(mockUser);

    await protect(req, res, next);

    expect(User.findOne).toHaveBeenCalledWith({ clerkUserId: "user_clerk_123" });
    expect(req.user).toBe(mockUser);
    expect(next).toHaveBeenCalled();
  });

  it("auto-provisions a new User if user not found in DB", async () => {
    getAuth.mockReturnValue({ userId: "user_clerk_new" });
    User.findOne
      .mockResolvedValueOnce(null) // by clerkUserId
      .mockResolvedValueOnce(null); // by email

    clerkClient.users.getUser.mockResolvedValue({
      id: "user_clerk_new",
      firstName: "Jane",
      lastName: "Smith",
      primaryEmailAddressId: "email_1",
      emailAddresses: [{ id: "email_1", emailAddress: "jane@example.com" }],
      imageUrl: "https://example.com/avatar.png",
    });

    const createdUser = {
      _id: "mongo_user_2",
      clerkUserId: "user_clerk_new",
      name: "Jane Smith",
      email: "jane@example.com",
    };
    User.create.mockResolvedValue(createdUser);

    await protect(req, res, next);

    expect(clerkClient.users.getUser).toHaveBeenCalledWith("user_clerk_new");
    expect(User.create).toHaveBeenCalledWith(
      expect.objectContaining({
        clerkUserId: "user_clerk_new",
        name: "Jane Smith",
        email: "jane@example.com",
      })
    );
    expect(req.user).toBe(createdUser);
    expect(next).toHaveBeenCalled();
  });
});
