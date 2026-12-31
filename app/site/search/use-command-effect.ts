import { type RefObject, useEffect } from "react";
import type { Field } from "@/field/field.ts";
import type { Command } from "./commands.ts";

export const useCommandEffect = (
	command: Command | undefined,
	field: RefObject<Field | null>,
	main: RefObject<HTMLElement | null>,
) => {
	useEffect(() => {
		if (command?.effect === "drop") {
			scrollTo(0, 0);
			field.current?.drop().then(() => main.current?.scrollIntoView());
		}
		if (command?.effect === "jumble") field.current?.jumble();
		if (command?.effect !== "donut") return;

		field.current?.force("graphics");

		return () => field.current?.force(null);
	}, [command, field, main]);
};
