import { BLOCK_NAMESPACE } from "./constants";

export default function blockClass(className = "block") {
	return [BLOCK_NAMESPACE, className].join("-");
}
