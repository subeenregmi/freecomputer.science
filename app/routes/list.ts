import { readEntries, readPeople } from "@/list.server.ts";

const fullList = () => ({
	entries: readEntries(),
	people: readPeople().map(({ name, slug }) => ({ name, slug })),
});

export type FullList = ReturnType<typeof fullList>;

export const loader = () => Response.json(fullList());
