import { useBlockProps } from "@wordpress/block-editor";
import blockClass from "./utils/blockClass";

export default function Save({ attributes }) {
	const { postType, template, customTemplate, postsPerPage } = attributes;

	return (
		<div {...useBlockProps.save()}>
			<script className={blockClass("attributes")} type="application/json">
				{JSON.stringify({ postType, template, customTemplate, postsPerPage })}
			</script>
		</div>
	);
}
