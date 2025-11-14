/* eslint-disable @typescript-eslint/no-empty-object-type */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseQueryFn, createApi } from "@reduxjs/toolkit/query/react";

import { ApiHandler } from "@/src/@core/application/protocols/api-handler";

type TRTKError = {
  name?: string;
  stack?: string;
};

const baseQueryAdapter: BaseQueryFn<
  {
    service: (params?: any) => Promise<any>;
    params?: any;
  },
  any,
  TRTKError
> = async ({ params, service }) => {
  try {
    const response = await service(params);

    return {
      data: response,
    };
  } catch (err) {
    return {
      error: {
        name: (err as Error)?.name,
        stack: JSON.stringify(err as Error),
      },
    };
  }
};

type TCreateApi = ReturnType<typeof createApi<typeof baseQueryAdapter, {}, "api", never>>;

export class RtkQueryApiHandlerAdapter {
  private static instance: RtkQueryApiHandlerAdapter;

  private static queryApi: TCreateApi;

  private constructor() {}

  private getEndpoint(apiName: string, service: (...args: any[]) => Promise<any>) {
    const existingEndpoint = (
      RtkQueryApiHandlerAdapter.queryApi.endpoints as Record<string, any>
    )?.[apiName];
    if (!existingEndpoint) {
      const createdEndpoint = RtkQueryApiHandlerAdapter.queryApi.injectEndpoints({
        endpoints: (builder) => ({
          [apiName]: builder.query({
            // RTK Query internal callback - tested in integration
            /* istanbul ignore next */
            query: (params) => ({
              service,
              params,
            }),
            // RTK Query internal callback - requires full Redux store setup
            /* istanbul ignore next */
            onQueryStarted: async (_, { queryFulfilled }) => {
              queryFulfilled.then(({ data }) => {
                if (data) {
                  const { link } = data;

                  if (window) window.location.href = link.hiperlink;
                }
              });
            },
          }),
        }),
      });
      return createdEndpoint.endpoints[apiName];
    }

    return existingEndpoint;
  }

  buildApi<T extends (...args: any[]) => Promise<any>>({
    apiName,
    service,
    isLazy = true,
  }: {
    apiName: string;
    service: T;
    isLazy?: boolean;
  }): ApiHandler {
    let serviceParams;
    const endpoint = this.getEndpoint(apiName, service);

    const result = isLazy
      ? (endpoint?.useLazyQuery(serviceParams) ?? null)
      : (endpoint?.useQuery(serviceParams) ?? null);

    if (!result) {
      throw new Error(`Endpoint ${apiName} not foundd`);
    }

    const [fetch, { data, error, isLoading, refetch }] = result;

    return {
      data,
      isLoading,
      fetch: fetch as T,
      error,
      refetch,
    };
  }

  static getQueryApi() {
    if (!this.instance) {
      RtkQueryApiHandlerAdapter.getInstance();
    }
    if (!RtkQueryApiHandlerAdapter.queryApi) {
      RtkQueryApiHandlerAdapter.queryApi = createApi({
        reducerPath: "api",
        baseQuery: baseQueryAdapter,
        endpoints: () => ({}),
      });
    }

    return RtkQueryApiHandlerAdapter.queryApi;
  }

  static getInstance() {
    if (!RtkQueryApiHandlerAdapter.instance) {
      RtkQueryApiHandlerAdapter.instance = new RtkQueryApiHandlerAdapter();
    }
    return RtkQueryApiHandlerAdapter.instance;
  }
}
