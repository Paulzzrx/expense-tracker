export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, total } = pagination;

  return (
    <div className="pagination">
      <span>
        Page {page} of {totalPages} ({total} expenses)
      </span>
      <div>
        <button className="btn btn--secondary" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </button>
        <button className="btn btn--secondary" disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}
