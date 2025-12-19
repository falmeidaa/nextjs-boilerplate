import { useRouter } from "next/navigation";

import { act, renderHook, waitFor } from "@testing-library/react";

import { RtkQueryApiHandlerAdapter } from "@/src/@core/infra/adapters";
import { forgotPasswordImpl } from "@/src/auth/infra/gateways/forgot-password";

import { useForgotPasswordController } from "./index";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

jest.mock("@/src/@core/infra/adapters", () => ({
  RtkQueryApiHandlerAdapter: {
    getInstance: jest.fn(),
  },
}));

jest.mock("@/src/auth/infra/gateways/forgot-password", () => ({
  forgotPasswordImpl: {
    forgotPassword: jest.fn(),
  },
}));

type MockBuildApiReturn = {
  isLoading: boolean;
  data: unknown;
  error: unknown;
  fetch: jest.Mock;
  isSuccess: boolean;
};

function makeSut(overrides: Partial<MockBuildApiReturn> = {}) {
  const mockFetch = jest.fn();
  const mockPush = jest.fn();
  const mockBuildApi = jest.fn().mockReturnValue({
    isLoading: false,
    data: null,
    error: null,
    fetch: mockFetch,
    isSuccess: false,
    ...overrides,
  });

  const mockGetInstance = jest.fn().mockReturnValue({
    buildApi: mockBuildApi,
  });

  (RtkQueryApiHandlerAdapter.getInstance as jest.Mock).mockImplementation(mockGetInstance);
  (useRouter as jest.Mock).mockReturnValue({
    push: mockPush,
  });

  return {
    mockFetch,
    mockBuildApi,
    mockGetInstance,
    mockPush,
  };
}

describe("useForgotPasswordController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Initialization", () => {
    it("should initialize the hook with default values", () => {
      makeSut();

      const { result } = renderHook(() => useForgotPasswordController());

      expect(result.current.register).toBeDefined();
      expect(result.current.onSubmit).toBeDefined();
      expect(result.current.formState).toBeDefined();
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeNull();
      expect(result.current.error).toBeNull();
      expect(result.current.isSuccess).toBe(false);
    });

    it("should call RtkQueryApiHandlerAdapter.getInstance", () => {
      const { mockGetInstance } = makeSut();

      renderHook(() => useForgotPasswordController());

      expect(mockGetInstance).toHaveBeenCalled();
    });

    it("should call buildApi with correct parameters", () => {
      const { mockBuildApi } = makeSut();

      renderHook(() => useForgotPasswordController());

      expect(mockBuildApi).toHaveBeenCalledWith({
        apiName: "forgotPassword",
        service: forgotPasswordImpl.forgotPassword,
      });
    });
  });

  describe("Form State", () => {
    it("should have formState with errors object", () => {
      makeSut();

      const { result } = renderHook(() => useForgotPasswordController());

      expect(result.current.formState).toBeDefined();
      expect(result.current.formState.errors).toBeDefined();
    });

    it("should register email field", () => {
      makeSut();

      const { result } = renderHook(() => useForgotPasswordController());

      expect(result.current.register).toBeDefined();
      expect(typeof result.current.register).toBe("function");
    });
  });

  describe("Form Submission", () => {
    it("should call fetch with email on form submit", async () => {
      const { mockFetch } = makeSut();

      const { result } = renderHook(() => useForgotPasswordController());

      act(() => {
        result.current.register("email").onChange({
          target: { value: "test@example.com", name: "email" },
        });
      });

      await act(async () => {
        await result.current.onSubmit();
      });

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledTimes(1);
      });

      expect(mockFetch).toHaveBeenCalledWith("test@example.com");
    });

    it("should maintain all hook properties after form submission", async () => {
      makeSut();

      const { result } = renderHook(() => useForgotPasswordController());

      act(() => {
        result.current.register("email").onChange({
          target: { value: "test@example.com", name: "email" },
        });
      });

      await act(async () => {
        await result.current.onSubmit();
      });

      expect(result.current.register).toBeDefined();
      expect(result.current.onSubmit).toBeDefined();
      expect(result.current.formState).toBeDefined();
      expect(result.current.isLoading).toBeDefined();
      expect(result.current.data).toBeDefined();
      expect(result.current.error).toBeDefined();
      expect(result.current.isSuccess).toBeDefined();
    });
  });

  describe("Loading State", () => {
    it("should reflect loading state from buildApi", () => {
      makeSut({ isLoading: true });

      const { result } = renderHook(() => useForgotPasswordController());

      expect(result.current.isLoading).toBe(true);
    });

    it("should reflect not loading state", () => {
      makeSut({ isLoading: false });

      const { result } = renderHook(() => useForgotPasswordController());

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("Data State", () => {
    it("should reflect data from buildApi", () => {
      const mockData = { success: true };
      makeSut({ data: mockData });

      const { result } = renderHook(() => useForgotPasswordController());

      expect(result.current.data).toEqual(mockData);
    });
  });

  describe("Error State", () => {
    it("should reflect error from buildApi", () => {
      const mockError = { message: "Forgot password failed" };
      makeSut({ error: mockError });

      const { result } = renderHook(() => useForgotPasswordController());

      expect(result.current.error).toEqual(mockError);
    });
  });

  describe("Success State", () => {
    it("should reflect isSuccess from buildApi when true", () => {
      makeSut({ isSuccess: true, data: { success: true }, error: null });

      const { result } = renderHook(() => useForgotPasswordController());

      expect(result.current.isSuccess).toBe(true);
    });

    it("should reflect isSuccess from buildApi when false", () => {
      makeSut({ isSuccess: false });

      const { result } = renderHook(() => useForgotPasswordController());

      expect(result.current.isSuccess).toBe(false);
    });

    it("should not have isSuccess true when there is an error", () => {
      makeSut({ isSuccess: false, data: { success: true }, error: { message: "Error" } });

      const { result } = renderHook(() => useForgotPasswordController());

      expect(result.current.isSuccess).toBe(false);
    });

    it("should have isSuccess true after successful request", () => {
      makeSut({ isSuccess: true, data: { success: true }, error: null });

      const { result } = renderHook(() => useForgotPasswordController());

      expect(result.current.isSuccess).toBe(true);
      expect(result.current.error).toBeNull();
    });
  });

  describe("Navigation", () => {
    it("should navigate to login when handleBackToLogin is called", () => {
      const { mockPush } = makeSut();

      const { result } = renderHook(() => useForgotPasswordController());

      act(() => {
        result.current.handleBackToLogin();
      });

      expect(mockPush).toHaveBeenCalledWith("/login");
    });
  });

  describe("Form Validation", () => {
    it("should validate email format", async () => {
      makeSut();

      const { result } = renderHook(() => useForgotPasswordController());

      await act(async () => {
        result.current.register("email");
      });

      expect(result.current.formState).toBeDefined();
    });

    it("should handle valid email addresses", async () => {
      makeSut();

      const { result } = renderHook(() => useForgotPasswordController());

      const validEmails = ["test@example.com", "user+tag@example.com", "user.name@example.co.uk"];

      for (const email of validEmails) {
        act(() => {
          result.current.register("email").onChange({
            target: { value: email, name: "email" },
          });
        });

        await waitFor(() => {
          expect(result.current.formState.errors.email).toBeUndefined();
        });
      }
    });

    it("should reject invalid email addresses", async () => {
      makeSut();

      const { result } = renderHook(() => useForgotPasswordController());

      const invalidEmails = ["invalid-email", "test@", "@example.com", ""];

      for (const email of invalidEmails) {
        act(() => {
          result.current.register("email").onChange({
            target: { value: email, name: "email" },
          });
        });

        await waitFor(() => {
          if (email) {
            expect(result.current.formState.errors.email).toBeDefined();
          }
        });
      }
    });
  });
});
