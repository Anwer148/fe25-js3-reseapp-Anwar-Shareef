import { useCallback, useEffect, useState } from "react";
import { fetchAllCountries } from "../api/countries";
import type { CountryData } from "../types/types";

export function useCountries() {
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const refetch = useCallback(() => {
    setRetryCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let isActive = true;
    const controller = new AbortController();

    const loadCountries = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await fetchAllCountries(controller.signal);
        if (isActive) {
          setCountries(data);
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        if (isActive) {
          setError("Kunde inte hämta länder.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadCountries();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [retryCount]);

  return { countries, loading, error, refetch };
}