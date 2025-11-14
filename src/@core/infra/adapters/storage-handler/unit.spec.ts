import { cookies } from "next/headers";

import * as NextCookieAdapter from "./next-cookie";

jest.mock("next/headers", () => ({
  cookies: jest.fn(),
}));

type MockCookieStore = {
  set: jest.Mock;
  get: jest.Mock;
  delete: jest.Mock;
};

function makeSut() {
  const mockCookieStore: MockCookieStore = {
    set: jest.fn(),
    get: jest.fn(),
    delete: jest.fn(),
  };

  (cookies as jest.Mock).mockResolvedValue(mockCookieStore);

  return {
    mockCookieStore,
  };
}

describe("NextCookieAdapter", () => {
  describe("setItem", () => {
    it("should set a cookie with the provided key and value", async () => {
      const { mockCookieStore } = makeSut();
      const key = "test-key";
      const value = "test-value";

      await NextCookieAdapter.setItem(key, value);

      expect(cookies).toHaveBeenCalledTimes(1);
      expect(mockCookieStore.set).toHaveBeenCalledWith(key, value);
      expect(mockCookieStore.set).toHaveBeenCalledTimes(1);
    });

    it("should handle multiple setItem calls", async () => {
      const { mockCookieStore } = makeSut();

      await NextCookieAdapter.setItem("key1", "value1");
      await NextCookieAdapter.setItem("key2", "value2");

      expect(cookies).toHaveBeenCalledTimes(2);
      expect(mockCookieStore.set).toHaveBeenCalledTimes(2);
      expect(mockCookieStore.set).toHaveBeenNthCalledWith(1, "key1", "value1");
      expect(mockCookieStore.set).toHaveBeenNthCalledWith(2, "key2", "value2");
    });

    it("should handle empty string values", async () => {
      const { mockCookieStore } = makeSut();
      const key = "empty-key";
      const value = "";

      await NextCookieAdapter.setItem(key, value);

      expect(mockCookieStore.set).toHaveBeenCalledWith(key, value);
    });

    it("should handle special characters in key and value", async () => {
      const { mockCookieStore } = makeSut();
      const key = "special-key-@#$";
      const value = "value with spaces & symbols!";

      await NextCookieAdapter.setItem(key, value);

      expect(mockCookieStore.set).toHaveBeenCalledWith(key, value);
    });
  });

  describe("getItem", () => {
    it("should return the cookie value when it exists", async () => {
      const { mockCookieStore } = makeSut();
      const key = "test-key";
      const expectedValue = "test-value";

      mockCookieStore.get.mockReturnValue({ value: expectedValue });

      const result = await NextCookieAdapter.getItem(key);

      expect(cookies).toHaveBeenCalledTimes(1);
      expect(mockCookieStore.get).toHaveBeenCalledWith(key);
      expect(result).toBe(expectedValue);
    });

    it("should return null when cookie does not exist", async () => {
      const { mockCookieStore } = makeSut();
      const key = "non-existent-key";

      mockCookieStore.get.mockReturnValue(undefined);

      const result = await NextCookieAdapter.getItem(key);

      expect(mockCookieStore.get).toHaveBeenCalledWith(key);
      expect(result).toBeNull();
    });

    it("should return null when cookie value is undefined", async () => {
      const { mockCookieStore } = makeSut();
      const key = "undefined-key";

      mockCookieStore.get.mockReturnValue(null);

      const result = await NextCookieAdapter.getItem(key);

      expect(result).toBeNull();
    });

    it("should handle multiple getItem calls", async () => {
      const { mockCookieStore } = makeSut();

      mockCookieStore.get.mockImplementation((key: string) => {
        if (key === "key1") return { value: "value1" };
        if (key === "key2") return { value: "value2" };
        return undefined;
      });

      const result1 = await NextCookieAdapter.getItem("key1");
      const result2 = await NextCookieAdapter.getItem("key2");
      const result3 = await NextCookieAdapter.getItem("key3");

      expect(result1).toBe("value1");
      expect(result2).toBe("value2");
      expect(result3).toBeNull();
      expect(mockCookieStore.get).toHaveBeenCalledTimes(3);
    });

    it("should return empty string when cookie value is empty", async () => {
      const { mockCookieStore } = makeSut();
      const key = "empty-key";

      mockCookieStore.get.mockReturnValue({ value: "" });

      const result = await NextCookieAdapter.getItem(key);

      expect(result).toBe("");
    });
  });

  describe("removeItem", () => {
    it("should delete a cookie with the provided key", async () => {
      const { mockCookieStore } = makeSut();
      const key = "test-key";

      await NextCookieAdapter.removeItem(key);

      expect(cookies).toHaveBeenCalledTimes(1);
      expect(mockCookieStore.delete).toHaveBeenCalledWith(key);
      expect(mockCookieStore.delete).toHaveBeenCalledTimes(1);
    });

    it("should handle multiple removeItem calls", async () => {
      const { mockCookieStore } = makeSut();

      await NextCookieAdapter.removeItem("key1");
      await NextCookieAdapter.removeItem("key2");

      expect(cookies).toHaveBeenCalledTimes(2);
      expect(mockCookieStore.delete).toHaveBeenCalledTimes(2);
      expect(mockCookieStore.delete).toHaveBeenNthCalledWith(1, "key1");
      expect(mockCookieStore.delete).toHaveBeenNthCalledWith(2, "key2");
    });

    it("should not throw error when deleting non-existent cookie", async () => {
      const { mockCookieStore } = makeSut();
      const key = "non-existent-key";

      await expect(NextCookieAdapter.removeItem(key)).resolves.not.toThrow();

      expect(mockCookieStore.delete).toHaveBeenCalledWith(key);
    });

    it("should handle special characters in key", async () => {
      const { mockCookieStore } = makeSut();
      const key = "special-key-@#$";

      await NextCookieAdapter.removeItem(key);

      expect(mockCookieStore.delete).toHaveBeenCalledWith(key);
    });
  });

  describe("Integration scenarios", () => {
    it("should set, get, and remove a cookie in sequence", async () => {
      const { mockCookieStore } = makeSut();
      const key = "integration-key";
      const value = "integration-value";

      // Set
      await NextCookieAdapter.setItem(key, value);
      expect(mockCookieStore.set).toHaveBeenCalledWith(key, value);

      // Get
      mockCookieStore.get.mockReturnValue({ value });
      const retrievedValue = await NextCookieAdapter.getItem(key);
      expect(retrievedValue).toBe(value);

      // Remove
      await NextCookieAdapter.removeItem(key);
      expect(mockCookieStore.delete).toHaveBeenCalledWith(key);
    });

    it("should handle overwriting existing cookie", async () => {
      const { mockCookieStore } = makeSut();
      const key = "overwrite-key";

      await NextCookieAdapter.setItem(key, "old-value");
      await NextCookieAdapter.setItem(key, "new-value");

      expect(mockCookieStore.set).toHaveBeenCalledTimes(2);
      expect(mockCookieStore.set).toHaveBeenLastCalledWith(key, "new-value");
    });
  });

  describe("Error handling", () => {
    it("should propagate error when cookies() fails", async () => {
      makeSut();
      const error = new Error("Cookies error");
      (cookies as jest.Mock).mockRejectedValue(error);

      await expect(NextCookieAdapter.setItem("key", "value")).rejects.toThrow("Cookies error");
    });

    it("should propagate error when set operation fails", async () => {
      const { mockCookieStore } = makeSut();
      const error = new Error("Set error");
      mockCookieStore.set.mockImplementation(() => {
        throw error;
      });

      await expect(NextCookieAdapter.setItem("key", "value")).rejects.toThrow("Set error");
    });

    it("should propagate error when get operation fails", async () => {
      const { mockCookieStore } = makeSut();
      const error = new Error("Get error");
      mockCookieStore.get.mockImplementation(() => {
        throw error;
      });

      await expect(NextCookieAdapter.getItem("key")).rejects.toThrow("Get error");
    });

    it("should propagate error when delete operation fails", async () => {
      const { mockCookieStore } = makeSut();
      const error = new Error("Delete error");
      mockCookieStore.delete.mockImplementation(() => {
        throw error;
      });

      await expect(NextCookieAdapter.removeItem("key")).rejects.toThrow("Delete error");
    });
  });
});
