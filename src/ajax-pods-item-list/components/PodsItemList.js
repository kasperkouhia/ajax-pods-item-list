import { useEffect, useState } from "@wordpress/element";
import apiFetch from "@wordpress/api-fetch";
import { ROUTE_NAMESPACE } from "../utils/constants";
import blockClass from "../utils/blockClass";
import Search from "./Search";
import Pagination from "./Pagination";

export default function PodsItemList({
	postType,
	template,
	customTemplate,
	postsPerPage,
}) {
	// Page number is 1 by default
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState("");
	const [posts, setPosts] = useState([]);
	// Total page count is 1 by default
	// Pagination will only be rendered on a page count greater than 1
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(true);

	// Fetch templated Pods items
	useEffect(() => {
		setLoading(true);

		const controller = new AbortController();
		const { signal } = controller;
		const base = `${ROUTE_NAMESPACE}/templated-items`;
		const parameters = `pod=${postType}&template=${template}&custom-template=${customTemplate}&per-page=${postsPerPage}&page=${page}&search=${search}`;

		apiFetch({ path: `${base}?${parameters}`, signal })
			.then((response) => {
				// Ensure response is in the correct format
				if (
					!response ||
					typeof response !== "object" ||
					!Array.isArray(response.items) ||
					typeof response.totalItems !== "number" ||
					typeof response.page !== "number" ||
					typeof response.totalPages !== "number"
				) {
					throw new Error("Invalid response.");
				}

				setPosts(response.items);

				// If the response returns a 0, set value to 1
				// Done to make things a little easier for Pagination
				setTotalPages(response.totalPages || 1);
			})
			.catch((error) => {
				// Ignore aborts
				if (error?.name === "AbortError") return;

				console.error("Error fetching templated items:", error);

				setPosts([]);
			})
			.finally(() => {
				setLoading(false);
			});

		// Abort request on unmount
		return () => controller.abort();
	}, [page, search, postType, template, customTemplate, postsPerPage]);

	return (
		<>
			<Search
				page={page}
				setPage={setPage}
				search={search}
				setSearch={setSearch}
			/>
			{loading ? (
				<p>Loading...</p>
			) : !posts.length ? (
				<p>No items found.</p>
			) : (
				<div className={blockClass("block-container")}>
					{posts.map((post) => (
						<div
							key={post.id}
							className={blockClass("item-container")}
							dangerouslySetInnerHTML={{ __html: post.display }}
						/>
					))}
				</div>
			)}
			<Pagination page={page} setPage={setPage} totalPages={totalPages} />
		</>
	);
}
