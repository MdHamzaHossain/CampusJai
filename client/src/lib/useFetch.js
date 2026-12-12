// Load data from the API when a component opens (and again when `path` changes).
//
//   const { data, error, loading, reload } = useFetch("/tags");
import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";

export function useFetch(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!path) return;
    setLoading(true);
    try {
      setData(await api(path));
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, error, loading, reload: load };
}
