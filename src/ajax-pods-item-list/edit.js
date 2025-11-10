import { InspectorControls, useBlockProps } from "@wordpress/block-editor";
import {
	PanelBody,
	SelectControl,
	TextareaControl,
	TextControl,
	Placeholder,
} from "@wordpress/components";
import { useEffect, useState } from "@wordpress/element";
import apiFetch from "@wordpress/api-fetch";
import { __ } from "@wordpress/i18n";
import { BLOCK_NAMESPACE, ROUTE_NAMESPACE } from "./utils/constants";

export default function Edit({ attributes, setAttributes }) {
	const { postType, template, customTemplate, postsPerPage } = attributes;
	const [postTypes, setPostTypes] = useState([]);
	const [templates, setTemplates] = useState([]);

	// Fetch Pod types
	useEffect(() => {
		const controller = new AbortController();
		const { signal } = controller;

		apiFetch({ path: `${ROUTE_NAMESPACE}/pods`, signal })
			.then((response) => {
				if (!Array.isArray(response)) throw new Error("Invalid response.");

				const formattedResponse = response.map((pod) => ({
					label: pod.label,
					value: pod.name,
				}));

				setPostTypes(formattedResponse);
			})
			.catch((error) => {
				// Ignore aborts
				if (error?.name === "AbortError") return;

				console.error("Error fetching Pods:", error);

				setPostTypes([]);
			});

		// Abort request on unmount
		return () => controller.abort();
	}, []);

	// Fetch Pods Templates
	useEffect(() => {
		const controller = new AbortController();
		const { signal } = controller;

		apiFetch({ path: `${ROUTE_NAMESPACE}/templates`, signal })
			.then((response) => {
				if (!Array.isArray(response)) throw new Error("Invalid response.");

				const formattedResponse = response.map((podTemplate) => ({
					label: podTemplate.name,
					value: podTemplate.slug,
				}));

				setTemplates(formattedResponse);
			})
			.catch((error) => {
				if (error?.name === "AbortError") return;

				console.error("Error fetching Pods Templates:", error);

				setTemplates([]);
			});

		return () => controller.abort();
	}, []);

	return (
		<div {...useBlockProps()}>
			<InspectorControls>
				<PanelBody title={__("Pods Settings", BLOCK_NAMESPACE)}>
					<SelectControl
						label={__("Pods Type", BLOCK_NAMESPACE)}
						value={postType}
						options={[
							{ label: __("None", BLOCK_NAMESPACE), value: "" },
							...postTypes,
						]}
						onChange={(selection) => setAttributes({ postType: selection })}
					/>
					<SelectControl
						label={__("Pods Template", BLOCK_NAMESPACE)}
						value={template}
						options={[
							{ label: __("None", BLOCK_NAMESPACE), value: "" },
							...templates,
						]}
						onChange={(selection) => setAttributes({ template: selection })}
					/>
					<TextareaControl
						label={__("Custom Template", BLOCK_NAMESPACE)}
						value={customTemplate}
						help={__(
							"You can specify a custom template to use, it accepts HTML and magic tags. A custom template will override whatever Template you may have chosen above.",
							BLOCK_NAMESPACE,
						)}
						onChange={(input) => setAttributes({ customTemplate: input })}
					/>
				</PanelBody>
				<PanelBody title={__("Query Settings", BLOCK_NAMESPACE)}>
					<TextControl
						label={__("Items Per Page", BLOCK_NAMESPACE)}
						value={postsPerPage}
						type="number"
						onChange={(input) =>
							setAttributes({ postsPerPage: parseInt(input) || 10 })
						}
					/>
				</PanelBody>
			</InspectorControls>
			<Placeholder
				label={`${__("AJAX Pods Item List", BLOCK_NAMESPACE)} (${
					postType ? postType : __("None", BLOCK_NAMESPACE)
				})`}
				instructions={__("No preview available (yet).", BLOCK_NAMESPACE)}
			/>
		</div>
	);
}
