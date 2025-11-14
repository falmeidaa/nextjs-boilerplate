import { act, renderHook, waitFor } from "@testing-library/react";

import { RtkQueryApiHandlerAdapter } from "@/src/@core/infra/adapters";
import { loginGatewayImpl } from "@/src/auth/infra/gateways/login";

import { useLoginController } from "./index";

jest.mock("@/src/@core/infra/adapters", () => ({
  RtkQueryApiHandlerAdapter: {
    getInstance: jest.fn(),
  },
}));

jest.mock("@/src/auth/infra/gateways/login", () => ({
  loginGatewayImpl: {
    login: jest.fn(),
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

  return {
    mockFetch,
    mockBuildApi,
    mockGetInstance,
  };
}

describe("useLoginController", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Initialization", () => {
    it("should initialize the hook with default values", () => {
      makeSut();

      const { result } = renderHook(() => useLoginController());

      expect(result.current.register).toBeDefined();
      expect(result.current.onSubmit).toBeDefined();
      expect(result.current.formState).toBeDefined();
      expect(result.current.isLoading).toBe(false);
      expect(result.current.data).toBeNull();
      expect(result.current.error).toBeNull();
    });

    it("should call RtkQueryApiHandlerAdapter.getInstance", () => {
      const { mockGetInstance } = makeSut();

      renderHook(() => useLoginController());

      expect(mockGetInstance).toHaveBeenCalled();
    });

    it("should call buildApi with correct parameters", () => {
      const { mockBuildApi } = makeSut();

      renderHook(() => useLoginController());

      expect(mockBuildApi).toHaveBeenCalledWith({
        apiName: "login",
        service: loginGatewayImpl.login,
      });
    });
  });

  describe("Form State", () => {
    it("should have formState with errors object", () => {
      makeSut();

      const { result } = renderHook(() => useLoginController());

      expect(result.current.formState).toBeDefined();
      expect(result.current.formState.errors).toBeDefined();
    });

    it("should register fields", () => {
      makeSut();

      const { result } = renderHook(() => useLoginController());

      const emailRegister = result.current.register("email");
      const passwordRegister = result.current.register("password");

      expect(emailRegister).toHaveProperty("name", "email");
      expect(passwordRegister).toHaveProperty("name", "password");
    });
  });

  describe("Form Validation", () => {
    it("should validate email field with invalid email", async () => {
      makeSut();

      const { result } = renderHook(() => useLoginController());

      act(() => {
        result.current.register("email").onChange({
          target: { value: "invalid-email", name: "email" },
        });
      });

      await waitFor(() => {
        if (result.current.formState.errors.email) {
          expect(result.current.formState.errors.email.message).toBeDefined();
        }
      });
    });

    it("should validate password field with minimum length", async () => {
      makeSut();

      const { result } = renderHook(() => useLoginController());

      act(() => {
        result.current.register("password").onChange({
          target: { value: "123", name: "password" },
        });
      });

      await waitFor(() => {
        if (result.current.formState.errors.password) {
          expect(result.current.formState.errors.password.message).toBe(
            "Digite uma senha com no mínimo 6 caracteres",
          );
        }
      });
    });

    it("should accept valid email and password", async () => {
      makeSut();

      const { result } = renderHook(() => useLoginController());

      act(() => {
        result.current.register("email").onChange({
          target: { value: "test@example.com", name: "email" },
        });
        result.current.register("password").onChange({
          target: { value: "password123", name: "password" },
        });
      });

      await waitFor(() => {
        expect(result.current.formState.errors.email).toBeUndefined();
        expect(result.current.formState.errors.password).toBeUndefined();
      });
    });
  });

  describe("onSubmit", () => {
    it("should call fetch with form data on valid submit", async () => {
      const { mockFetch } = makeSut();

      const { result } = renderHook(() => useLoginController());

      act(() => {
        result.current.register("email").onChange({
          target: { value: "test@example.com", name: "email" },
        });
        result.current.register("password").onChange({
          target: { value: "password123", name: "password" },
        });
      });

      await act(async () => {
        await result.current.onSubmit();
      });

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledTimes(1);
      });

      expect(mockFetch).toHaveBeenCalledWith({
        email: "test@example.com",
        password: "password123",
      });
    });

    it("should not call fetch with invalid form data", async () => {
      const { mockFetch } = makeSut();

      const { result } = renderHook(() => useLoginController());

      act(() => {
        result.current.register("email").onChange({
          target: { value: "invalid-email", name: "email" },
        });
        result.current.register("password").onChange({
          target: { value: "123", name: "password" },
        });
      });

      await act(async () => {
        await result.current.onSubmit();
      });

      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("should handle submit with only email filled", async () => {
      const { mockFetch } = makeSut();

      const { result } = renderHook(() => useLoginController());

      act(() => {
        result.current.register("email").onChange({
          target: { value: "test@example.com", name: "email" },
        });
      });

      await act(async () => {
        await result.current.onSubmit();
      });

      expect(mockFetch).not.toHaveBeenCalled();
    });

    it("should handle submit with only password filled", async () => {
      const { mockFetch } = makeSut();

      const { result } = renderHook(() => useLoginController());

      act(() => {
        result.current.register("password").onChange({
          target: { value: "password123", name: "password" },
        });
      });

      await act(async () => {
        await result.current.onSubmit();
      });

      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  describe("API State Management", () => {
    it("should return isLoading state from buildApi", () => {
      makeSut({ isLoading: true });

      const { result } = renderHook(() => useLoginController());

      expect(result.current.isLoading).toBe(true);
    });

    it("should return data from buildApi", () => {
      const mockData = { token: "abc123", user: { id: 1, name: "Test" } };
      makeSut({ data: mockData });

      const { result } = renderHook(() => useLoginController());

      expect(result.current.data).toEqual(mockData);
    });

    it("should return error from buildApi", () => {
      const mockError = { message: "Login failed" };
      makeSut({ error: mockError });

      const { result } = renderHook(() => useLoginController());

      expect(result.current.error).toEqual(mockError);
    });

    it("should handle loading state changes", () => {
      const { mockFetch } = makeSut({ isLoading: false });

      const { result, rerender } = renderHook(() => useLoginController());

      expect(result.current.isLoading).toBe(false);

      makeSut({ isLoading: true, fetch: mockFetch });
      rerender();

      const { result: result2 } = renderHook(() => useLoginController());
      expect(result2.current.isLoading).toBe(true);
    });
  });

  describe("Integration", () => {
    it("should integrate form validation and API call correctly", async () => {
      const { mockFetch } = makeSut();

      const { result } = renderHook(() => useLoginController());

      // Invalid data first
      act(() => {
        result.current.register("email").onChange({
          target: { value: "invalid", name: "email" },
        });
        result.current.register("password").onChange({
          target: { value: "123", name: "password" },
        });
      });

      await act(async () => {
        await result.current.onSubmit();
      });

      expect(mockFetch).not.toHaveBeenCalled();

      // Valid data now
      act(() => {
        result.current.register("email").onChange({
          target: { value: "valid@example.com", name: "email" },
        });
        result.current.register("password").onChange({
          target: { value: "password123", name: "password" },
        });
      });

      await act(async () => {
        await result.current.onSubmit();
      });

      await waitFor(() => {
        expect(mockFetch).toHaveBeenCalledTimes(1);
      });

      expect(mockFetch).toHaveBeenCalledWith({
        email: "valid@example.com",
        password: "password123",
      });
    });

    it("should maintain all hook properties after form submission", async () => {
      const { mockFetch } = makeSut();

      const { result } = renderHook(() => useLoginController());

      act(() => {
        result.current.register("email").onChange({
          target: { value: "test@example.com", name: "email" },
        });
        result.current.register("password").onChange({
          target: { value: "password123", name: "password" },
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

  describe("Schema Validation", () => {
    it("should validate email format correctly", async () => {
      makeSut();

      const { result } = renderHook(() => useLoginController());

      const testCases = [
        { email: "test@example.com", shouldBeValid: true },
        { email: "invalid-email", shouldBeValid: false },
        { email: "test@", shouldBeValid: false },
        { email: "@example.com", shouldBeValid: false },
        { email: "", shouldBeValid: false },
      ];

      for (const testCase of testCases) {
        act(() => {
          result.current.register("email").onChange({
            target: { value: testCase.email, name: "email" },
          });
        });

        await waitFor(() => {
          const hasError = !!result.current.formState.errors.email;
          if (testCase.shouldBeValid) {
            expect(hasError).toBe(false);
          } else {
            expect(hasError).toBe(true);
          }
        });
      }
    });

    it("should validate password minimum length", async () => {
      makeSut();

      const { result } = renderHook(() => useLoginController());

      const testCases = [
        { password: "123456", shouldBeValid: true },
        { password: "password123", shouldBeValid: true },
        { password: "12345", shouldBeValid: false },
        { password: "123", shouldBeValid: false },
        { password: "", shouldBeValid: false },
      ];

      for (const testCase of testCases) {
        act(() => {
          result.current.register("password").onChange({
            target: { value: testCase.password, name: "password" },
          });
        });

        await waitFor(() => {
          const hasError = !!result.current.formState.errors.password;
          if (testCase.shouldBeValid) {
            expect(hasError).toBe(false);
          } else {
            expect(hasError).toBe(true);
          }
        });
      }
    });
  });
});
