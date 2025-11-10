import { registerBlockType } from "@wordpress/blocks";
import Edit from "./edit";
import Save from "./save";
import "./index.css";

registerBlockType("ajax-pods-item-list/ajax-pods-item-list", {
	edit: Edit,
	save: Save,
});
