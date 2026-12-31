import { type RefObject, useEffect } from "react";
import type { Field } from "@/field/field.ts";

const KONAMI_CODE = [
	"ArrowUp",
	"ArrowUp",
	"ArrowDown",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"ArrowLeft",
	"ArrowRight",
	"b",
	"a",
].join();
const KONAMI_LENGTH = KONAMI_CODE.split(",").length;

export const useShortcuts = (
	field: RefObject<Field | null>,
	searchBox: RefObject<HTMLInputElement | null>,
) => {
	useEffect(() => {
		let typed: string[] = [];

		const readKey = (event: KeyboardEvent) => {
			typed = [...typed, event.key].slice(-KONAMI_LENGTH);
			if (typed.join() === KONAMI_CODE) field.current?.jumble();

			const isTyping =
				event.target instanceof HTMLInputElement &&
				event.target.type !== "checkbox";
			const isSearchKey = event.key === "/" && !isTyping;
			if (!isSearchKey) return;

			event.preventDefault();
			searchBox.current?.focus({ preventScroll: true });
		};

		addEventListener("keydown", readKey);

		return () => removeEventListener("keydown", readKey);
	}, [field, searchBox]);
};
