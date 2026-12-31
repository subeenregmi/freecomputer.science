import { useEffect } from "react";

const STOPPED_TITLE = "[1]+  Stopped";

export const useTitleJoke = () => {
	useEffect(() => {
		let title = document.title;

		const swapTitle = () => {
			if (document.hidden) title = document.title;
			document.title = document.hidden ? STOPPED_TITLE : title;
		};

		document.addEventListener("visibilitychange", swapTitle);

		return () => document.removeEventListener("visibilitychange", swapTitle);
	}, []);
};
