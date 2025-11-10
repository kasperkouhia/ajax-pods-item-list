import blockClass from "../utils/blockClass";

export default function Pagination({
	page,
	setPage,
	totalPages,
	maxVisible = 5,
}) {
	if (totalPages <= 1) return null;

	// Always include the first page
	const pageNumbers = [1];

	// Range for displayed page numbers
	const start =
		page >= totalPages - 2
			? Math.max(2, totalPages - (maxVisible - 1))
			: Math.max(2, page - 2);
	const end =
		page <= 3
			? Math.min(totalPages - 1, maxVisible)
			: Math.min(totalPages - 1, page + 2);

	for (let pageNumber = start; pageNumber <= end; pageNumber++) {
		pageNumbers.push(pageNumber);
	}

	// Always include the last page
	pageNumbers.push(totalPages);

	return (
		<nav className={blockClass("pagination")}>
			<ul className={blockClass("pagination-ul")}>
				{pageNumbers.map((pageNumber, index) => (
					<li
						key={pageNumber}
						className={`${blockClass("pagination-li")}${
							pageNumber === page
								? ` ${blockClass("pagination-li-active")}`
								: ""
						}`}
						onClick={
							pageNumber !== page ? () => setPage(pageNumber) : undefined
						}
					>
						{index === pageNumbers.length - 1 && end < totalPages - 1 ? (
							<span className={blockClass("pagination-ellipsis")}>...</span>
						) : null}
						<span>{pageNumber}</span>
						{index === 0 && start > 2 ? (
							<span className={blockClass("pagination-ellipsis")}>...</span>
						) : null}
					</li>
				))}
			</ul>
		</nav>
	);
}
