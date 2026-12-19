import React from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import "./Pagination.css";

// Every API page with a next link is full. On the last page, its number is the total.
export function apiPageCount(data, page) {
  return data.next ? Math.ceil(data.count / data.results.length) : page;
}

export default function Pagination({ label, page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const start = Math.max(1, Math.min(page - 1, totalPages - 2));
  const numbers = [
    ...new Set([
      1,
      start,
      start + 1,
      Math.min(start + 2, totalPages),
      totalPages,
    ]),
  ];

  return (
    <nav className="site-pagination" aria-label={label}>
      <button
        type="button"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
      >
        <FiChevronLeft aria-hidden="true" />
      </button>
      {numbers.map((number, index) => (
        <React.Fragment key={number}>
          {number - numbers[index - 1] > 1 && <span aria-hidden="true">…</span>}
          <button
            type="button"
            aria-label={`Page ${number}`}
            aria-current={number === page ? "page" : undefined}
            onClick={() => number !== page && onPageChange(number)}
          >
            {number}
          </button>
        </React.Fragment>
      ))}
      <button
        type="button"
        aria-label="Next page"
        disabled={page === totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        <FiChevronRight aria-hidden="true" />
      </button>
    </nav>
  );
}
