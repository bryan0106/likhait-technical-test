import { useCallback, useEffect, useState } from "react";
import { fetchCategories } from "../services/api";

const STORAGE_KEY = "categories";

export interface Category {
  id: number;
  name: string;
}

/**
 * Load categories from sessionStorage (cache) or fetch from API and persist.
 * Use refreshCategories() after POST (create) or DELETE to re-fetch and update storage.
 */
export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadCategories = useCallback(async (forceRefresh = false) => {
    try {
      setError(null);
      if (!forceRefresh) {
        try {
          const cached = sessionStorage.getItem(STORAGE_KEY);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed)) {
              setCategories(parsed);
              return;
            }
          }
        } catch {
          // Invalid cache, fall through to fetch
        }
      }

      const data = await fetchCategories();
      if (!Array.isArray(data)) {
        setError("Invalid categories response");
        return;
      }
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (storageErr) {
        console.warn("Could not save categories to sessionStorage", storageErr);
      }
      setCategories(data);
    } catch (err) {
      console.error("Failed to load categories", err);
      setError("Failed to load categories");
    } finally {
      setIsLoading(false);
    }
  }, []);

  /** Call after POST or DELETE success to re-fetch from API and update sessionStorage. */
  const refreshCategories = useCallback(() => {
    setIsLoading(true);
    return loadCategories(true);
  }, [loadCategories]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  return {
    categories,
    error,
    isLoading,
    loadCategories,
    refreshCategories,
  };
}
