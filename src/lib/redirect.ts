const DEFAULT_POST_LOGIN_PATH = "/dashboard";

export function safeInternalPath(path: string | undefined, fallback = "") {
	if (!path) return fallback;

	const trimmed = path.trim();
	if (
		!trimmed.startsWith("/") ||
		trimmed.startsWith("//") ||
		trimmed.startsWith("/\\")
	) {
		return fallback;
	}

	try {
		const url = new URL(trimmed, "http://localhost");
		if (url.origin !== "http://localhost") return fallback;
		return `${url.pathname}${url.search}${url.hash}`;
	} catch {
		return fallback;
	}
}

export function resolvePostLoginPath(redirect: string | undefined) {
	const safe = safeInternalPath(redirect);
	if (!safe) return DEFAULT_POST_LOGIN_PATH;
	if (safe === "/login" || safe.startsWith("/login?")) {
		return DEFAULT_POST_LOGIN_PATH;
	}
	if (safe.startsWith("/api/")) return DEFAULT_POST_LOGIN_PATH;
	return safe;
}
