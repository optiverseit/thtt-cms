import "./Pagination.css";

const DEFAULT_PER_PAGE_OPTIONS = [20, 50, 100];

const getVisiblePages = (page, totalPages) => {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    if (page <= 4) {
        return [1, 2, 3, 4, 5, "...", totalPages];
    }

    if (page >= totalPages - 3) {
        return [
            1,
            "...",
            totalPages - 4,
            totalPages - 3,
            totalPages - 2,
            totalPages - 1,
            totalPages,
        ];
    }

    return [1, "...", page - 1, page, page + 1, "...", totalPages];
};

const Pagination = ({
    page,
    totalPages,
    onPageChange,
    perPage,
    onPerPageChange,
    perPageOptions = DEFAULT_PER_PAGE_OPTIONS,
}) => {
    const hasPages = totalPages > 1;
    const hasPerPage = typeof onPerPageChange === "function";

    if (!hasPages && !hasPerPage) {
        return null;
    }

    const visiblePages = hasPages ? getVisiblePages(page, totalPages) : [];

    return (
        <div className="pagination">
            {hasPages && (
                <>
                    <button
                        disabled={page === 1}
                        onClick={() => onPageChange(page - 1)}
                    >
                        Previous
                    </button>

                    {visiblePages.map((item, index) =>
                        item === "..." ? (
                            <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                                ...
                            </span>
                        ) : (
                            <button
                                key={item}
                                className={page === item ? "active" : ""}
                                onClick={() => onPageChange(item)}
                            >
                                {item}
                            </button>
                        )
                    )}

                    <button
                        disabled={page === totalPages}
                        onClick={() => onPageChange(page + 1)}
                    >
                        Next
                    </button>
                </>
            )}

            {hasPerPage && (
                <select
                    className="pagination-per-page"
                    value={perPage}
                    aria-label="Items per page"
                    onChange={(e) => onPerPageChange(Number(e.target.value))}
                >
                    {perPageOptions.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </select>
            )}
        </div>
    );
};

export default Pagination;