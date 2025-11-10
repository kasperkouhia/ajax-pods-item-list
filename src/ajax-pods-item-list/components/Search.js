import { BLOCK_NAMESPACE } from "../utils/constants";
import blockClass from "../utils/blockClass";

export default function Search({ page, setPage, search, setSearch }) {
	const inputName = `${BLOCK_NAMESPACE}-search`;

	return (
		<form
			className={blockClass("search-box")}
			onSubmit={(event) => {
				event.preventDefault();

				const form = event.target;
				const searchInput = form.elements[inputName];
				const searchString = searchInput.value.trim();

				if (searchString !== search) {
					if (page !== 1) setPage(1);
					setSearch(searchString);
				}
			}}
		>
			<input
				className={blockClass("search-box-input")}
				name={inputName}
				type="search"
			></input>
			<button className={blockClass("search-box-submit")} type="submit">
				Search
			</button>
		</form>
	);
}
