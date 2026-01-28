import { describe, test, expect, vi, beforeEach } from "vitest";

// GV_ Mock server-only (it throws an error when imported in non-server context)
vi.mock("server-only", () => ({}));

// GV_ Mock jose module
vi.mock("jose", () => ({
  SignJWT: vi.fn().mockImplementation(() => ({
    setProtectedHeader: vi.fn().mockReturnThis(),
    setExpirationTime: vi.fn().mockReturnThis(),
    setIssuedAt: vi.fn().mockReturnThis(),
    sign: vi.fn().mockResolvedValue("mock-jwt-token"),
  })),
  jwtVerify: vi.fn(),
}));

// GV_ Mock next/headers with factory function to avoid hoisting issues
vi.mock("next/headers", () => {
  const mockCookieStore = {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  };
  return {
    cookies: vi.fn().mockResolvedValue(mockCookieStore),
    __mockCookieStore: mockCookieStore,
  };
});

import { createSession, getSession, deleteSession, verifySession } from "../auth";
import { jwtVerify } from "jose";
import * as nextHeaders from "next/headers";

// GV_ Get reference to mock cookie store
const getMockCookieStore = () => (nextHeaders as any).__mockCookieStore;

describe("auth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createSession", () => {
    test("creates a session with correct parameters", async () => {
      const mockCookieStore = getMockCookieStore();

      await createSession("user-123", "test@example.com");

      expect(mockCookieStore.set).toHaveBeenCalledWith(
        "auth-token",
        "mock-jwt-token",
        expect.objectContaining({
          httpOnly: true,
          sameSite: "lax",
          path: "/",
        })
      );
    });

    test("sets cookie expiration to 7 days", async () => {
      const mockCookieStore = getMockCookieStore();
      const now = Date.now();
      vi.setSystemTime(now);

      await createSession("user-123", "test@example.com");

      const setCookieCall = mockCookieStore.set.mock.calls[0];
      const cookieOptions = setCookieCall[2];

      const expectedExpiry = new Date(now + 7 * 24 * 60 * 60 * 1000);
      expect(cookieOptions.expires.getTime()).toBe(expectedExpiry.getTime());

      vi.useRealTimers();
    });
  });

  describe("getSession", () => {
    test("returns null when no token exists", async () => {
      const mockCookieStore = getMockCookieStore();
      mockCookieStore.get.mockReturnValue(undefined);

      const session = await getSession();

      expect(session).toBeNull();
    });

    test("returns session payload when token is valid", async () => {
      const mockCookieStore = getMockCookieStore();
      const mockPayload = {
        userId: "user-123",
        email: "test@example.com",
        expiresAt: new Date(),
      };

      mockCookieStore.get.mockReturnValue({ value: "valid-token" });
      vi.mocked(jwtVerify).mockResolvedValue({ payload: mockPayload } as any);

      const session = await getSession();

      expect(session).toEqual(mockPayload);
      expect(jwtVerify).toHaveBeenCalled();
      const call = vi.mocked(jwtVerify).mock.calls[0];
      expect(call[0]).toBe("valid-token");
      expect(call[1]?.constructor?.name).toBe("Uint8Array");
    });

    test("returns null when token verification fails", async () => {
      const mockCookieStore = getMockCookieStore();
      mockCookieStore.get.mockReturnValue({ value: "invalid-token" });
      vi.mocked(jwtVerify).mockRejectedValue(new Error("Invalid token"));

      const session = await getSession();

      expect(session).toBeNull();
    });
  });

  describe("deleteSession", () => {
    test("deletes the auth cookie", async () => {
      const mockCookieStore = getMockCookieStore();

      await deleteSession();

      expect(mockCookieStore.delete).toHaveBeenCalledWith("auth-token");
    });
  });

  describe("verifySession", () => {
    test("returns null when no token in request", async () => {
      const mockRequest = {
        cookies: {
          get: vi.fn().mockReturnValue(undefined),
        },
      } as any;

      const session = await verifySession(mockRequest);

      expect(session).toBeNull();
    });

    test("returns session payload when request token is valid", async () => {
      const mockPayload = {
        userId: "user-456",
        email: "another@example.com",
        expiresAt: new Date(),
      };

      const mockRequest = {
        cookies: {
          get: vi.fn().mockReturnValue({ value: "request-token" }),
        },
      } as any;

      vi.mocked(jwtVerify).mockResolvedValue({ payload: mockPayload } as any);

      const session = await verifySession(mockRequest);

      expect(session).toEqual(mockPayload);
      expect(jwtVerify).toHaveBeenCalled();
      const call = vi.mocked(jwtVerify).mock.calls[0];
      expect(call[0]).toBe("request-token");
      expect(call[1]?.constructor?.name).toBe("Uint8Array");
    });

    test("returns null when request token verification fails", async () => {
      const mockRequest = {
        cookies: {
          get: vi.fn().mockReturnValue({ value: "bad-token" }),
        },
      } as any;

      vi.mocked(jwtVerify).mockRejectedValue(new Error("Expired token"));

      const session = await verifySession(mockRequest);

      expect(session).toBeNull();
    });
  });
});
