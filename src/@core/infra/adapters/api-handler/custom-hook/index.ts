import { useCallback, useEffect, useMemo, useState } from "react";

import { ApiHandler } from "@/src/@core/application/protocols/api-handler";

export const useApiHandler = <T extends (...args: any[]) => Promise<any>>(
  promise: T,
  isLazy = true,
): ApiHandler<T> => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [lastArgs, setLastArgs] = useState<any[]>([]);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<Error | undefined>(undefined);

  const fetch = useCallback(
    async (...args: any[]) => {
      setIsLoading(true);
      setIsSuccess(false);
      setError(undefined);
      setLastArgs(args);

      try {
        const result = await promise(...args);
        setData(result);
        setIsSuccess(true);
        return result;
      } catch (err) {
        setIsSuccess(false);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    },
    [promise],
  );

  const refetch = useCallback(() => {
    fetch(...lastArgs);
  }, [fetch, lastArgs]);

  const memoizedValues = useMemo(
    () => ({
      isLoading,
      isSuccess,
      data,
      error,
      fetch: fetch as T,
      refetch,
    }),
    [data, error, fetch, isLoading, isSuccess, refetch],
  );

  useEffect(() => {
    if (!isLazy) {
      fetch();
    }
  }, [isLazy, fetch]);

  return memoizedValues;
};
