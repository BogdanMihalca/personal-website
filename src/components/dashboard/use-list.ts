"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

export const PAGE_SIZE = 10;

export interface PageRequest {
  skip: number;
  take: number;
  searchQuery: string;
}

/**
 * Search, paging and reloading for one dashboard table. Keep `fetchPage` stable
 * with useCallback: a new function means a new filter, so the list reloads.
 */
export function useList<T>(
  fetchPage: (request: PageRequest) => Promise<{ items: T[]; total: number }>
) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [items, setItems] = useState<T[] | null>(null);
  const [total, setTotal] = useState(0);
  const [failed, setFailed] = useState(false);

  const request = useMemo(
    () => ({ fetchPage, page, query, version }),
    [fetchPage, page, query, version]
  );
  // The last request that came back, whether it worked or not
  const [answered, setAnswered] = useState<typeof request | null>(null);

  useEffect(() => {
    const { fetchPage, page, query } = request;
    let stale = false;
    // Wait for a pause in typing
    const timer = setTimeout(
      async () => {
        try {
          const result = await fetchPage({
            skip: (page - 1) * PAGE_SIZE,
            take: PAGE_SIZE,
            searchQuery: query.trim(),
          });
          if (stale) return;
          setTotal(result.total);
          setFailed(false);
          // The last row of the last page was deleted
          if (!result.items.length && page > 1) {
            setPage(Math.max(1, Math.ceil(result.total / PAGE_SIZE)));
          } else {
            setItems(result.items);
          }
        } catch {
          if (!stale) setFailed(true);
        }
        if (!stale) setAnswered(request);
      },
      query ? 250 : 0
    );
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [request]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);

  return {
    items,
    total,
    failed,
    /** Waiting for the server, for whatever reason */
    loading: answered !== request,
    /** The rows still belong to the previous page, search or filter */
    outdated:
      answered !== null &&
      (answered.page !== page ||
        answered.query !== query ||
        answered.fetchPage !== fetchPage),
    page,
    setPage,
    query,
    search: (text: string) => {
      setQuery(text);
      setPage(1);
    },
    reload,
  };
}

export type List<T> = ReturnType<typeof useList<T>>;
