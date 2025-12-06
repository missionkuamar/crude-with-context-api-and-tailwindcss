import { useState, useCallback } from 'react';

const usePagination = (initialPage = 1, initialLimit = 10) => {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const goToPage = useCallback((page) => {
    setCurrentPage(Math.max(1, page));
  }, []);

  const nextPage = useCallback(() => {
    setCurrentPage(prev => prev + 1);
  }, []);

  const prevPage = useCallback(() => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  }, []);

  const updatePagination = useCallback((data) => {
    if (data) {
      setTotalPages(data.totalPages || 1);
      setTotalItems(data.total || 0);
      setCurrentPage(data.currentPage || 1);
    }
  }, []);

  const getPaginationParams = useCallback(() => {
    return {
      page: currentPage,
      limit: limit
    };
  }, [currentPage, limit]);

  return {
    currentPage,
    limit,
    totalPages,
    totalItems,
    setLimit,
    goToPage,
    nextPage,
    prevPage,
    updatePagination,
    getPaginationParams
  };
};

export default usePagination;