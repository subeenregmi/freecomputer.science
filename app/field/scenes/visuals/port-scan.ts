import type { CodeColour } from "@/code/highlight.ts";
import type { Visual } from "../pen.ts";

const OPEN_PORTS: Record<number, string> = {
	22: "ssh",
	53: "dns",
	80: "http",
	118: "sql",
};
const COLUMNS = 16;
const PORT_COUNT = COLUMNS * 8;
const PORTS_PER_SECOND = 22;
const DONE_PAUSE_PORTS = 60;

export const visual: Visual = ({ wide, block, say }, time) => {
	const now = Math.floor(
		(time * PORTS_PER_SECOND) % (PORT_COUNT + DONE_PAUSE_PORTS),
	);
	const each = Math.min(Math.floor((wide - 22) / COLUMNS), 3);

	const lookOf = (port: number): [CodeColour, number] => {
		if (port === now) return ["string", 1];
		if (port > now) return ["comment", 0.18];

		const isOpen = OPEN_PORTS[port] !== undefined;
		return isOpen ? ["function", 1] : ["comment", 0.45];
	};

	for (let port = 0; port < PORT_COUNT; port++) {
		const x = (port % COLUMNS) * each;
		const y = Math.floor(port / COLUMNS) * 2;
		block(x, y, each - 1, 1, ...lookOf(port));
	}
	Object.entries(OPEN_PORTS).forEach(([port, name], row) => {
		if (Number(port) < now)
			say(COLUMNS * each + 3, row * 4, `${port} ${name}`, "function");
	});
};
