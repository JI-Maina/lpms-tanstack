import { useSyncExternalStore } from "react";

export const themes = ["light", "dark", "system"] as const;
export type Theme = (typeof themes)[number];

const storageKey = "theme";
const changeEvent = "themechange";

// Runs in <head> before the page is drawn, so the wrong theme never flashes.
// It keeps listening for changes made here, in other tabs, or by the system.
export const themeScript = `(() => {
	const system = matchMedia("(prefers-color-scheme: dark)");
	const apply = () => {
		let theme = null;
		try { theme = localStorage.getItem("${storageKey}"); } catch {}
		const isDark = theme === "dark" || (theme !== "light" && system.matches);
		document.documentElement.classList.toggle("dark", isDark);
	};
	apply();
	system.addEventListener("change", apply);
	addEventListener("storage", apply);
	addEventListener("${changeEvent}", apply);
})()`;

function getTheme(): Theme {
	try {
		const saved = localStorage.getItem(storageKey);
		return themes.find((theme) => theme === saved) ?? "system";
	} catch {
		return "system";
	}
}

function setTheme(theme: Theme) {
	try {
		localStorage.setItem(storageKey, theme);
	} catch (error) {
		console.error("Could not save the theme", error);
	}

	window.dispatchEvent(new Event(changeEvent));
}

function subscribe(onChange: () => void) {
	window.addEventListener(changeEvent, onChange);
	window.addEventListener("storage", onChange);

	return () => {
		window.removeEventListener(changeEvent, onChange);
		window.removeEventListener("storage", onChange);
	};
}

export function useTheme() {
	const theme = useSyncExternalStore<Theme>(
		subscribe,
		getTheme,
		() => "system",
	);

	return { theme, setTheme };
}
