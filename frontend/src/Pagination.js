 
import React from "react";

function Pagination({ page, setPage, total, limit }) {
  const totalPages = Math.ceil(total / limit);

  if (totalPages <= 1) {
    return null; // Don't show pagination if there's only one page or no pages
  }

  return (
    <div className="pagination">
      <button 
        className="pagination-btn"
        disabled={page === 1} 
        onClick={() => setPage(page - 1)}
      >
        ← Previous
      </button>
      
      <div className="pagination-info">
        Page {page} of {totalPages}
        <br />
        <small>{total} total contacts</small>
      </div>
      
      <button 
        className="pagination-btn"
        disabled={page === totalPages} 
        onClick={() => setPage(page + 1)}
      >
        Next →
      </button>
    </div>
  );
}

export default Pagination;
