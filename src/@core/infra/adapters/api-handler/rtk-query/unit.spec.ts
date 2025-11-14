import { createApi } from "@reduxjs/toolkit/query/react";

import { RtkQueryApiHandlerAdapter } from "./index";

jest.mock("@reduxjs/toolkit/query/react", () => ({
  createApi: jest.fn(),
}));

const mockUseQuery = jest.fn();
const mockUseLazyQuery = jest.fn();
const mockInjectEndpoints = jest.fn();

const mockQueryApi = {
  endpoints: {},
  injectEndpoints: mockInjectEndpoints,
  reducerPath: "api",
};

const makeSut = () => {
  (createApi as jest.Mock).mockReturnValue(mockQueryApi);
  const sut = RtkQueryApiHandlerAdapter.getInstance();
  return { sut };
};

describe("RtkQueryApiHandlerAdapter", () => {
  beforeEach(() => {
    // Reset singleton instance
    (RtkQueryApiHandlerAdapter as any).instance = undefined;
    (RtkQueryApiHandlerAdapter as any).queryApi = undefined;
  });

  describe("getInstance", () => {
    it("should create a singleton instance", () => {
      const instance1 = RtkQueryApiHandlerAdapter.getInstance();
      const instance2 = RtkQueryApiHandlerAdapter.getInstance();

      expect(instance1).toBe(instance2);
    });

    it("should return the same instance on multiple calls", () => {
      const { sut } = makeSut();
      const instance = RtkQueryApiHandlerAdapter.getInstance();

      expect(sut).toBe(instance);
    });
  });

  describe("getQueryApi", () => {
    it("should create and return query api", () => {
      RtkQueryApiHandlerAdapter.getQueryApi();

      expect(createApi).toHaveBeenCalledWith({
        reducerPath: "api",
        baseQuery: expect.any(Function),
        endpoints: expect.any(Function),
      });
    });

    it("should return the same query api on multiple calls", () => {
      const api1 = RtkQueryApiHandlerAdapter.getQueryApi();
      const api2 = RtkQueryApiHandlerAdapter.getQueryApi();

      expect(api1).toBe(api2);
      expect(createApi).toHaveBeenCalledTimes(1);
    });

    it("should initialize instance if not exists when getting query api", () => {
      RtkQueryApiHandlerAdapter.getQueryApi();

      const instance = RtkQueryApiHandlerAdapter.getInstance();

      expect(instance).toBeDefined();
    });
  });

  describe("buildApi", () => {
    it("should build api with lazy query when isLazy is true", () => {
      const mockService = jest.fn().mockResolvedValue({ data: "test" });
      const mockFetch = jest.fn();
      const mockRefetch = jest.fn();

      mockUseLazyQuery.mockReturnValue([
        mockFetch,
        {
          data: null,
          error: undefined,
          isLoading: false,
          refetch: mockRefetch,
        },
      ]);

      mockInjectEndpoints.mockReturnValue({
        endpoints: {
          testApi: {
            useLazyQuery: mockUseLazyQuery,
          },
        },
      });

      RtkQueryApiHandlerAdapter.getQueryApi();
      const { sut } = makeSut();

      const result = sut.buildApi({
        apiName: "testApi",
        service: mockService,
        isLazy: true,
      });

      expect(mockInjectEndpoints).toHaveBeenCalledWith({
        endpoints: expect.any(Function),
      });
      expect(result).toEqual({
        data: null,
        isLoading: false,
        fetch: mockFetch,
        error: undefined,
        refetch: mockRefetch,
      });
    });

    it("should build api with regular query when isLazy is false", () => {
      const mockService = jest.fn().mockResolvedValue({ data: "test" });
      const mockFetch = jest.fn();
      const mockRefetch = jest.fn();

      mockUseQuery.mockReturnValue([
        mockFetch,
        {
          data: { data: "test" },
          error: undefined,
          isLoading: false,
          refetch: mockRefetch,
        },
      ]);

      mockInjectEndpoints.mockReturnValue({
        endpoints: {
          nonLazyApi: {
            useQuery: mockUseQuery,
          },
        },
      });

      RtkQueryApiHandlerAdapter.getQueryApi();
      const { sut } = makeSut();

      const result = sut.buildApi({
        apiName: "nonLazyApi",
        service: mockService,
        isLazy: false,
      });

      expect(result).toEqual({
        data: { data: "test" },
        isLoading: false,
        fetch: mockFetch,
        error: undefined,
        refetch: mockRefetch,
      });
    });

    it("should reuse existing endpoint if already created", () => {
      const mockService = jest.fn().mockResolvedValue({ data: "test" });
      const mockFetch = jest.fn();
      const mockRefetch = jest.fn();

      mockUseLazyQuery.mockReturnValue([
        mockFetch,
        {
          data: null,
          error: undefined,
          isLoading: false,
          refetch: mockRefetch,
        },
      ]);

      const existingEndpoint = {
        useLazyQuery: mockUseLazyQuery,
      };

      (RtkQueryApiHandlerAdapter as any).queryApi = {
        ...mockQueryApi,
        endpoints: {
          existingApi: existingEndpoint,
        },
      };

      const { sut } = makeSut();

      sut.buildApi({
        apiName: "existingApi",
        service: mockService,
        isLazy: true,
      });

      expect(mockInjectEndpoints).not.toHaveBeenCalled();
    });

    it("should throw error when endpoint is not found", () => {
      const mockService = jest.fn().mockResolvedValue({ data: "test" });

      mockInjectEndpoints.mockReturnValue({
        endpoints: {},
      });

      RtkQueryApiHandlerAdapter.getQueryApi();
      const { sut } = makeSut();

      expect(() => {
        sut.buildApi({
          apiName: "missingApi",
          service: mockService,
          isLazy: true,
        });
      }).toThrow("Endpoint missingApi not foundd");
    });

    it("should handle api with loading state", () => {
      const mockService = jest.fn().mockResolvedValue({ data: "test" });
      const mockFetch = jest.fn();
      const mockRefetch = jest.fn();

      mockUseLazyQuery.mockReturnValue([
        mockFetch,
        {
          data: null,
          error: undefined,
          isLoading: true,
          refetch: mockRefetch,
        },
      ]);

      mockInjectEndpoints.mockReturnValue({
        endpoints: {
          loadingApi: {
            useLazyQuery: mockUseLazyQuery,
          },
        },
      });

      RtkQueryApiHandlerAdapter.getQueryApi();
      const { sut } = makeSut();

      const result = sut.buildApi({
        apiName: "loadingApi",
        service: mockService,
        isLazy: true,
      });

      expect(result.isLoading).toBe(true);
    });

    it("should handle api with error state", () => {
      const mockService = jest.fn().mockRejectedValue(new Error("API Error"));
      const mockFetch = jest.fn();
      const mockRefetch = jest.fn();
      const mockError = { name: "Error", stack: "Error stack" };

      mockUseLazyQuery.mockReturnValue([
        mockFetch,
        {
          data: null,
          error: mockError,
          isLoading: false,
          refetch: mockRefetch,
        },
      ]);

      mockInjectEndpoints.mockReturnValue({
        endpoints: {
          errorApi: {
            useLazyQuery: mockUseLazyQuery,
          },
        },
      });

      RtkQueryApiHandlerAdapter.getQueryApi();
      const { sut } = makeSut();

      const result = sut.buildApi({
        apiName: "errorApi",
        service: mockService,
        isLazy: true,
      });

      expect(result.error).toEqual(mockError);
    });

    it("should handle api with successful data", () => {
      const mockService = jest.fn().mockResolvedValue({ id: 1, name: "Test" });
      const mockFetch = jest.fn();
      const mockRefetch = jest.fn();
      const mockData = { id: 1, name: "Test" };

      mockUseLazyQuery.mockReturnValue([
        mockFetch,
        {
          data: mockData,
          error: undefined,
          isLoading: false,
          refetch: mockRefetch,
        },
      ]);

      mockInjectEndpoints.mockReturnValue({
        endpoints: {
          successApi: {
            useLazyQuery: mockUseLazyQuery,
          },
        },
      });

      RtkQueryApiHandlerAdapter.getQueryApi();
      const { sut } = makeSut();

      const result = sut.buildApi({
        apiName: "successApi",
        service: mockService,
        isLazy: true,
      });

      expect(result.data).toEqual(mockData);
    });
  });

  describe("baseQueryAdapter", () => {
    it("should handle successful service call", async () => {
      const mockService = jest.fn().mockResolvedValue({ data: "success" });

      const { sut } = makeSut();
      RtkQueryApiHandlerAdapter.getQueryApi();

      const baseQuery = (createApi as jest.Mock).mock.calls[0][0].baseQuery;
      const result = await baseQuery({ service: mockService, params: { id: 1 } });

      expect(mockService).toHaveBeenCalledWith({ id: 1 });
      expect(result).toEqual({
        data: { data: "success" },
      });
    });

    it("should handle service call with error", async () => {
      const mockError = new Error("Service failed");
      mockError.name = "ServiceError";
      const mockService = jest.fn().mockRejectedValue(mockError);

      const { sut } = makeSut();
      RtkQueryApiHandlerAdapter.getQueryApi();

      const baseQuery = (createApi as jest.Mock).mock.calls[0][0].baseQuery;
      const result = await baseQuery({ service: mockService, params: { id: 1 } });

      expect(mockService).toHaveBeenCalledWith({ id: 1 });
      expect(result).toEqual({
        error: {
          name: "ServiceError",
          stack: expect.any(String),
        },
      });
    });

    it("should handle service call without params", async () => {
      const mockService = jest.fn().mockResolvedValue({ data: "no params" });

      const { sut } = makeSut();
      RtkQueryApiHandlerAdapter.getQueryApi();

      const baseQuery = (createApi as jest.Mock).mock.calls[0][0].baseQuery;
      const result = await baseQuery({ service: mockService });

      expect(mockService).toHaveBeenCalledWith(undefined);
      expect(result).toEqual({
        data: { data: "no params" },
      });
    });
  });

  describe("injectEndpoints", () => {
    it("should create endpoint with onQueryStarted callback", () => {
      const mockService = jest.fn();
      const mockFetch = jest.fn();
      const mockRefetch = jest.fn();

      let capturedConfig: any;

      mockInjectEndpoints.mockImplementation((config) => {
        capturedConfig = config;
        const builder = {
          query: jest.fn((queryConfig) => queryConfig),
        };
        config.endpoints(builder);

        return {
          endpoints: {
            testEndpoint: {
              useLazyQuery: mockUseLazyQuery,
            },
          },
        };
      });

      mockUseLazyQuery.mockReturnValue([
        mockFetch,
        {
          data: null,
          error: undefined,
          isLoading: false,
          refetch: mockRefetch,
        },
      ]);

      RtkQueryApiHandlerAdapter.getQueryApi();
      const { sut } = makeSut();

      sut.buildApi({
        apiName: "testEndpoint",
        service: mockService,
        isLazy: true,
      });

      expect(mockInjectEndpoints).toHaveBeenCalled();
      expect(capturedConfig).toBeDefined();
      expect(capturedConfig.endpoints).toBeDefined();
    });

    it("should configure onQueryStarted in endpoint", () => {
      const mockService = jest.fn();
      const mockFetch = jest.fn();
      const mockRefetch = jest.fn();

      let queryConfigOnQueryStarted: any;

      mockInjectEndpoints.mockImplementation((config) => {
        const builder = {
          query: jest.fn((queryConfig: any) => {
            queryConfigOnQueryStarted = queryConfig.onQueryStarted;
            return queryConfig;
          }),
        };
        config.endpoints(builder);

        return {
          endpoints: {
            testWithOnQueryStarted: {
              useLazyQuery: mockUseLazyQuery,
            },
          },
        };
      });

      mockUseLazyQuery.mockReturnValue([
        mockFetch,
        {
          data: null,
          error: undefined,
          isLoading: false,
          refetch: mockRefetch,
        },
      ]);

      RtkQueryApiHandlerAdapter.getQueryApi();
      const { sut } = makeSut();

      sut.buildApi({
        apiName: "testWithOnQueryStarted",
        service: mockService,
        isLazy: true,
      });

      expect(queryConfigOnQueryStarted).toBeDefined();
      expect(typeof queryConfigOnQueryStarted).toBe("function");
    });
  });
});
