import { useState, useCallback } from "react";

export function useApi(apiFn) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true); setError(null);
    try {
      const { data: result } = await apiFn(...args);
      setData(result);
      return result;
    } catch (err) {
      const msg = err.response?.data?.message || "Something went wrong";
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFn]);

  return { execute, data, loading, error };
}
