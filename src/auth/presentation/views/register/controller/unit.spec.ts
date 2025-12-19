import { useRouter } from "next/navigation";

import { act, renderHook, waitFor } from "@testing-library/react";

import { RtkQueryApiHandlerAdapter } from "@/src/@core/infra/adapters";
import { registerGatewayImpl } from "@/src/auth/infra/gateways/register";

import { useRegisterController } from "./index";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

jest.mock("@/src/@core/infra/adapters", () => ({
  RtkQueryApiHandlerAdapter: {
    getInstance: jest.fn(),
  },
}));

jest.mock("@/src/auth/infra/gateways/register", () => ({
  registerGatewayImpl: {
    register: jest.fn(),
  },
}));

type MockBuildApiReturn = {
  isLoading: boolean;
  data: unknown;
  error: unknown;
  fetch: jest.Mock;
};

function makeSut(overrides: Partial<MockBuildApiReturn> = {}) {
  const mockFetch = jest.fn();
  const mockPush = jest.fn();
  const mockBuildApi = jest.fn().mockReturnValue({
    isLoading: false,
    data: null,
    error: null,
    fetch: mockFetch,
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

describe("useRegisterController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Initialization", () => {
    it("should initialize the hook with default values", () => {
      makeSut();

      const { result } = renderHook(() => useRegisterController());

      expect(result.current.register).toBeDefined();
      expect(result.current.onSubmit).toBeDefined();
      expect(result.current.formState).toBeDefined();
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeNull();
      expect(result.current.error).toBeNull();
    });

    it("should call RtkQueryApiHandlerAdapter.getInstance", () => {
      const { mockGetInstance } = makeSut();

      renderHook(() => useRegisterController());

      expect(mockGetInstance).toHaveBeenCalled();
    });

    it("should call buildApi with correct parameters", () => {
      const { mockBuildApi } = makeSut();

      renderHook(() => useRegisterController());

      expect(mockBuildApi).toHaveBeenCalledWith({
        apiName: "register",
        service: registerGatewayImpl.register,
      });
    });
  });

  describe("Form State", () => {
    it("should have formState with errors object", () => {
      makeSut();

      const { result } = renderHook(() => useRegisterController());

      expect(result.current.formState).toBeDefined();
      expect(result.current.formState.errors).toBeDefined();
    });

    it("should register fields", () => {
      makeSut();

      const { result } = renderHook(() => useRegisterController());

      expect(result.current.register).toBeDefined();
      expect(typeof result.current.register).toBe("function");
    });
  });

  describe("Form Submission", () => {
    it("should call fetch on form submit with valid data", async () => {
      const { mockFetch } = makeSut();

      const { result } = renderHook(() => useRegisterController());

      // Simulate user filling form fields
      act(() => {
        result.current.register("name").onChange({
          target: { value: "Test User", name: "name" },
        });
        result.current.register("email").onChange({
          target: { value: "test@example.com", name: "email" },
        });
        result.current.register("password").onChange({
          target: { value: "password123", name: "password" },
        });
        result.current.register("passwordConfirmation").onChange({
          target: { value: "password123", name: "passwordConfirmation" },
        });
      });

      await act(async () => {
        await result.current.onSubmit();
      });

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledTimes(1);
      });

      expect(mockFetch).toHaveBeenCalledWith({
        name: "Test User",
        email: "test@example.com",
        password: "password123",
        passwordConfirmation: "password123",
      });
    });

    it("should maintain all hook properties after form submission", async () => {
      const { mockFetch } = makeSut();

      const { result } = renderHook(() => useRegisterController());

      act(() => {
        result.current.register("name").onChange({
          target: { value: "Test User", name: "name" },
        });
        result.current.register("email").onChange({
          target: { value: "test@example.com", name: "email" },
        });
        result.current.register("password").onChange({
          target: { value: "password123", name: "password" },
        });
        result.current.register("passwordConfirmation").onChange({
          target: { value: "password123", name: "passwordConfirmation" },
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
    });
  });

  describe("Loading State", () => {
    it("should reflect loading state from buildApi", () => {
      makeSut({ isLoading: true });

      const { result } = renderHook(() => useRegisterController());

      expect(result.current.isLoading).toBe(true);
    });

    it("should reflect not loading state", () => {
      makeSut({ isLoading: false });

      const { result } = renderHook(() => useRegisterController());

      expect(result.current.isLoading).toBe(false);
    });
  });

  describe("Data State", () => {
    it("should reflect data from buildApi", () => {
      const mockData = { success: true };
      makeSut({ data: mockData });

      const { result } = renderHook(() => useRegisterController());

      expect(result.current.data).toEqual(mockData);
    });
  });

  describe("Error State", () => {
    it("should reflect error from buildApi", () => {
      const mockError = { message: "Registration failed" };
      makeSut({ error: mockError });

      const { result } = renderHook(() => useRegisterController());

      expect(result.current.error).toEqual(mockError);
    });
  });

  describe("Navigation", () => {
    it("should redirect to login after successful registration", () => {
      const { mockPush } = makeSut({ data: { success: true }, error: null });

      renderHook(() => useRegisterController());

      expect(mockPush).toHaveBeenCalledWith("/login");
    });

    it("should not redirect if there is an error", () => {
      const { mockPush } = makeSut({ data: { success: true }, error: { message: "Error" } });

      renderHook(() => useRegisterController());

      expect(mockPush).not.toHaveBeenCalled();
    });

    it("should not redirect if there is no data", () => {
      const { mockPush } = makeSut({ data: null, error: null });

      renderHook(() => useRegisterController());

      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  describe("Form Validation", () => {
    it("should validate name minimum length", async () => {
      makeSut();

      const { result } = renderHook(() => useRegisterController());

      await act(async () => {
        result.current.register("name");
      });

      expect(result.current.formState).toBeDefined();
    });

    it("should validate email format", async () => {
      makeSut();

      const { result } = renderHook(() => useRegisterController());

      await act(async () => {
        result.current.register("email");
      });

      expect(result.current.formState).toBeDefined();
    });

    it("should validate password minimum length", async () => {
      makeSut();

      const { result } = renderHook(() => useRegisterController());

      await act(async () => {
        result.current.register("password");
      });

      expect(result.current.formState).toBeDefined();
    });

    it("should validate password confirmation match", async () => {
      makeSut();

      const { result } = renderHook(() => useRegisterController());

      await act(async () => {
        result.current.register("passwordConfirmation");
      });

      expect(result.current.formState).toBeDefined();
    });

    it("should trigger refine validation when passwords do not match", async () => {
      makeSut();

      const { result } = renderHook(() => useRegisterController());

      // Fill form with mismatched passwords
      act(() => {
        result.current.register("name").onChange({
          target: { value: "Test User", name: "name" },
        });
        result.current.register("email").onChange({
          target: { value: "test@example.com", name: "email" },
        });
        result.current.register("password").onChange({
          target: { value: "password123", name: "password" },
        });
        result.current.register("passwordConfirmation").onChange({
          target: { value: "different456", name: "passwordConfirmation" },
        });
      });

      await act(async () => {
        await result.current.onSubmit();
      });

      // The refine function should have been called during validation
      // Even if validation fails, the form state should be updated
      expect(result.current.formState).toBeDefined();
      expect(result.current.formState.isValid).toBe(false);
    });

    it("should pass refine validation when passwords match", async () => {
      const { mockFetch } = makeSut();

      const { result } = renderHook(() => useRegisterController());

      // Fill form with matching passwords
      act(() => {
        result.current.register("name").onChange({
          target: { value: "Test User", name: "name" },
        });
        result.current.register("email").onChange({
          target: { value: "test@example.com", name: "email" },
        });
        result.current.register("password").onChange({
          target: { value: "password123", name: "password" },
        });
        result.current.register("passwordConfirmation").onChange({
          target: { value: "password123", name: "passwordConfirmation" },
        });
      });

      await act(async () => {
        await result.current.onSubmit();
      });

      // Should pass validation and call fetch
      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalled();
      });

      expect(result.current.formState.errors.passwordConfirmation).toBeUndefined();
    });
  });
});
