"use client";

import { useCallback, useEffect, useState } from "react";
import { http } from "../lib/api";

export function useApiData(path, dependencies = [], options = {}) {
  void dependencies;
  const [data, setData] = useState(options.initialValue ?? null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!path) return;
    setLoading(true);
    setError("");
    try {
      setData(await http.get(path));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    const timer = window.setTimeout(load, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  return { data, setData, loading, error, reload: load };
}
