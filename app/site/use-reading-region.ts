import { useEffect, useState } from "react";

const READING_LINE = "-30% 0px -69% 0px";

export const useReadingRegion = (view: string, firstRegion: string) => {
	const [reading, setReading] = useState({ view, region: firstRegion });

	useEffect(() => {
		setReading({ view, region: firstRegion });

		const watcher = new IntersectionObserver(
			(sections) => {
				const current = sections.find(({ isIntersecting }) => isIntersecting);
				if (!current) return;

				const region = current.target.getAttribute("data-region") ?? "";
				setReading({ view, region });
			},
			{ rootMargin: READING_LINE },
		);
		for (const section of document.querySelectorAll("[data-region]")) {
			watcher.observe(section);
		}

		return () => watcher.disconnect();
	}, [view, firstRegion]);

	return reading.view === view ? reading.region : firstRegion;
};
