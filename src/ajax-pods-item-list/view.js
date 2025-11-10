import { createRoot } from "@wordpress/element";
import blockClass from "./utils/blockClass";
import PodsItemList from "./components/PodsItemList";

document.addEventListener("DOMContentLoaded", () => {
	const blockSelector = ".wp-block-ajax-pods-item-list-ajax-pods-item-list";

	document.querySelectorAll(blockSelector).forEach(async (block) => {
		const attributesSelector = `.${blockClass("attributes")}`;
		const blockAttributes = block.querySelector(attributesSelector);

		if (!blockAttributes) return;

		let parsedAttributes;

		// JSON.parse() will throw an error if it receives incorrectly formatted JSON
		try {
			parsedAttributes = JSON.parse(blockAttributes.textContent);
		} catch (error) {
			console.error("Error parsing block attributes:", error);
			return;
		}

		const { postType, template, customTemplate, postsPerPage } =
			parsedAttributes;

		try {
			const root = createRoot(block);

			root.render(
				<PodsItemList
					postType={postType}
					template={template}
					customTemplate={customTemplate}
					postsPerPage={postsPerPage}
				/>,
			);
		} catch (error) {
			console.error("Error rendering PodsItemList:", error);
		}
	});
});
