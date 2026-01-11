import React, { createContext, useContext, useEffect, useState } from "react";

const initialState = {
	theme: "system",
	setTheme: () => null,
	resolvedTheme: "light",
};

const ThemeProviderContext = createContext(initialState);

export function ThemeProvider({
	children,
	defaultTheme = "system",
	storageKey = "vite-ui-theme",
	...props
}) {
	const [theme, setThemeState] = useState(() => {
		try {
			return localStorage.getItem(storageKey) || defaultTheme;
		} catch (e) {
			return defaultTheme;
		}
	});

	const [resolvedTheme, setResolvedTheme] = useState("light");

	useEffect(() => {
		const root = window.document.documentElement;

		root.classList.remove("light", "dark");

		if (theme === "system") {
			const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
				? "dark"
				: "light";

			root.classList.add(systemTheme);
			setResolvedTheme(systemTheme);
			return;
		}

		root.classList.add(theme);
		setResolvedTheme(theme);
	}, [theme]);

	const value = {
		theme,
		setTheme: (t) => {
			try {
				localStorage.setItem(storageKey, t);
			} catch (e) {
				/* ignore */
			}
			setThemeState(t);
		},
		resolvedTheme,
	};

	return (
		<ThemeProviderContext.Provider {...props} value={value}>
			{children}
		</ThemeProviderContext.Provider>
	);
}

export function useTheme() {
	const context = useContext(ThemeProviderContext);
	if (context === undefined) throw new Error("useTheme must be used within a ThemeProvider");
	return context;
}
