import { CheckIcon, CopyIcon, XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import ActionButton from "./action-button";

const icons = { idle: CopyIcon, copied: CheckIcon, failed: XIcon };

// Without showText, it is only an icon with a tooltip
export default function CopyButton({
	value,
	label,
	showText = false,
	className,
}: {
	value: string;
	label: string;
	showText?: boolean;
	className?: string;
}) {
	const [status, setStatus] = useState<keyof typeof icons>("idle");

	useEffect(() => {
		if (status === "idle") return;

		const timer = setTimeout(() => setStatus("idle"), 2000);
		return () => clearTimeout(timer);
	}, [status]);

	async function handleCopy() {
		try {
			await navigator.clipboard.writeText(value);
			setStatus("copied");
		} catch (error) {
			// Browsers only allow copying on https or localhost
			console.error(error);
			setStatus("failed");
		}
	}

	const text = {
		idle: label,
		copied: "Copied",
		failed: "Could not copy",
	}[status];

	return (
		<ActionButton
			icon={icons[status]}
			tooltip={text}
			text={showText ? text : undefined}
			color={status === "failed" ? "red" : "green"}
			className={className}
			onClick={handleCopy}
		/>
	);
}
