export interface ApiHandler<TPromise extends (...args: any[]) => Promise<any> = any> {
  isLoading?: boolean;
  isSuccess?: boolean;
  data?: Awaited<ReturnType<TPromise>>;
  error?: Error;
  fetch: TPromise;
  refetch: () => void;
}
