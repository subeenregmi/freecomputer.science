import { createContext, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "opened";

type Ticks = {
	ticked: string[];
	tick: (url: string) => void;
	toggle: (url: string) => void;
};

export const TicksContext = createContext<Ticks>({
	ticked: [],
	tick: () => {},
	toggle: () => {},
});

export const useTicks = () => useContext(TicksContext);

export const useStoredTicks = (): Ticks => {
	const [ticked, setTicked] = useState<string[]>([]);

	useEffect(() => {
		const readTicks = () =>
			setTicked(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"));

		readTicks();
		addEventListener("storage", readTicks);

		return () => removeEventListener("storage", readTicks);
	}, []);

	const saveTicks = (urls: string[]) => {
		setTicked(urls);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(urls));
	};

	return {
		ticked,
		tick: (url) => saveTicks([...new Set([...ticked, url])]),
		toggle: (url) =>
			saveTicks(
				ticked.includes(url)
					? ticked.filter((other) => other !== url)
					: [...ticked, url],
			),
	};
};
