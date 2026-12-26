import { LoaderCircleIcon } from "lucide-react";

export default function Loading() {
	return (
		<output className="flex min-h-[80svh] items-center justify-center">
			<LoaderCircleIcon className="size-8 animate-spin text-primary" />
			<span className="sr-only">Loading</span>
		</output>
	);
}
