import { act, renderHook, waitFor } from "@testing-library/react";

import { useApiHandler } from "./index";

const mockPromise = jest.fn();

const makeSut = (isLazy = true) => {
  const { result } = renderHook(() => useApiHandler(mockPromise, isLazy));
  return { result };
};

describe("useApiHandler", () => {
  describe("Initial State", () => {
    it("should initialize with default values when lazy is true", () => {
      const { result } = makeSut(true);

      expect(result.current.isLoading).toBe(false);
      expect(result.current.isSuccess).toBe(false);
      expect(result.current.data).toBeNull();
      expect(result.current.error).toBeUndefined();
      expect(mockPromise).not.toHaveBeenCalled();
    });

    it("should call fetch automatically when isLazy is false", async () => {
      mockPromise.mockResolvedValueOnce({ data: "auto-fetch" });

      const { result } = makeSut(false);

      await waitFor(() => {
        expect(mockPromise).toHaveBeenCalledTimes(1);
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual({ data: "auto-fetch" });
    });
  });

  describe("fetch", () => {
    it("should set loading state to true while fetching", async () => {
      mockPromise.mockImplementationOnce(
        () => new Promise((resolve) => setTimeout(() => resolve("data"), 100)),
      );

      const { result } = makeSut();

      act(() => {
        result.current.fetch();
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(true);
      });
    });

    it("should set data and success state on successful fetch", async () => {
      const mockData = { id: 1, name: "Test" };
      mockPromise.mockResolvedValueOnce(mockData);

      const { result } = makeSut();

      await act(async () => {
        await result.current.fetch();
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockData);
      expect(result.current.error).toBeUndefined();
      expect(result.current.isLoading).toBe(false);
    });

    it("should set error state on failed fetch", async () => {
      const mockError = new Error("Fetch failed");
      mockPromise.mockRejectedValueOnce(mockError);

      const { result } = makeSut();

      await act(async () => {
        await result.current.fetch();
      });

      await waitFor(() => {
        expect(result.current.error).toEqual(mockError);
      });

      expect(result.current.isSuccess).toBe(false);
      expect(result.current.isLoading).toBe(false);
    });

    it("should pass arguments to the promise function", async () => {
      mockPromise.mockResolvedValueOnce("success");

      const { result } = makeSut();

      await act(async () => {
        await result.current.fetch("arg1", "arg2", 123);
      });

      await waitFor(() => {
        expect(mockPromise).toHaveBeenCalledWith("arg1", "arg2", 123);
      });
    });

    it("should return the result from the promise", async () => {
      const mockData = { result: "success" };
      mockPromise.mockResolvedValueOnce(mockData);

      const { result } = makeSut();

      let returnedValue;
      await act(async () => {
        returnedValue = await result.current.fetch();
      });

      expect(returnedValue).toEqual(mockData);
    });

    it("should clear previous error on new fetch", async () => {
      const mockError = new Error("First error");
      mockPromise.mockRejectedValueOnce(mockError);

      const { result } = makeSut();

      await act(async () => {
        await result.current.fetch();
      });

      await waitFor(() => {
        expect(result.current.error).toEqual(mockError);
      });

      mockPromise.mockResolvedValueOnce({ data: "success" });

      await act(async () => {
        await result.current.fetch();
      });

      await waitFor(() => {
        expect(result.current.error).toBeUndefined();
      });

      expect(result.current.isSuccess).toBe(true);
    });
  });

  describe("refetch", () => {
    it("should refetch with the same arguments as last fetch", async () => {
      mockPromise.mockResolvedValue("success");

      const { result } = makeSut();

      await act(async () => {
        await result.current.fetch("arg1", "arg2");
      });

      await waitFor(() => {
        expect(mockPromise).toHaveBeenCalledWith("arg1", "arg2");
      });

      jest.clearAllMocks();

      await act(async () => {
        await result.current.refetch();
      });

      await waitFor(() => {
        expect(mockPromise).toHaveBeenCalledWith("arg1", "arg2");
      });
    });

    it("should refetch with empty arguments if fetch was never called", async () => {
      mockPromise.mockResolvedValue("success");

      const { result } = makeSut();

      await act(async () => {
        await result.current.refetch();
      });

      await waitFor(() => {
        expect(mockPromise).toHaveBeenCalledWith();
      });
    });

    it("should update data on refetch", async () => {
      mockPromise
        .mockResolvedValueOnce({ data: "first" })
        .mockResolvedValueOnce({ data: "second" });

      const { result } = makeSut();

      await act(async () => {
        await result.current.fetch();
      });

      await waitFor(() => {
        expect(result.current.data).toEqual({ data: "first" });
      });

      await act(async () => {
        await result.current.refetch();
      });

      await waitFor(() => {
        expect(result.current.data).toEqual({ data: "second" });
      });
    });
  });

  describe("State Management", () => {
    it("should handle multiple consecutive fetches correctly", async () => {
      mockPromise
        .mockResolvedValueOnce({ count: 1 })
        .mockResolvedValueOnce({ count: 2 })
        .mockResolvedValueOnce({ count: 3 });

      const { result } = makeSut();

      await act(async () => {
        await result.current.fetch();
      });
      await waitFor(() => expect(result.current.data).toEqual({ count: 1 }));

      await act(async () => {
        await result.current.fetch();
      });
      await waitFor(() => expect(result.current.data).toEqual({ count: 2 }));

      await act(async () => {
        await result.current.fetch();
      });
      await waitFor(() => expect(result.current.data).toEqual({ count: 3 }));

      expect(mockPromise).toHaveBeenCalledTimes(3);
    });

    it("should maintain isSuccess as false after error", async () => {
      mockPromise.mockRejectedValueOnce(new Error("Failed"));

      const { result } = makeSut();

      await act(async () => {
        await result.current.fetch();
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(false);
        expect(result.current.error).toBeDefined();
      });
    });
  });
});
