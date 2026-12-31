import { existsSync, readFileSync } from "node:fs";
import { parse } from "yaml";
import { z } from "zod";
import { TEACHERS } from "./field/scenes/teachers/names.ts";
import { VISUALS } from "./field/scenes/visuals/names.ts";

const KINDS = [
	"article",
	"blog",
	"book",
	"course",
	"exercises",
	"paper",
	"reference",
	"tool",
	"video",
] as const;
const TOPIC_FILES = ["program.ts", "backdrop.ts", "demo.ts"];
const ITEM_NAMES: Record<string, string> = {
	topics: "topic",
	ideas: "idea",
	entries: "entry",
	companions: "companion",
	works: "work",
};

const text = z.string("must be text (try quotes around it)").trim().min(1, {
	error: "must not be empty",
});
const webAddress = z.url({
	protocol: /^https?$/,
	error: "must be a full web address, such as https://example.com",
});
const listOf = <Item extends z.ZodType>(item: Item) =>
	z.array(item, "must be a list").min(1, { error: "needs at least one item" });

const entrySchema = z.strictObject({
	title: text,
	url: webAddress,
	by: text,
	kind: z.enum(KINDS, `must be one of: ${KINDS.join(", ")}`),
	note: text,
	show: z
		.string("must be text (try |- and an indented block)")
		.min(1, { error: "must not be empty" })
		.optional(),
	visual: z
		.enum(
			Object.values(VISUALS).flat(),
			"must be a name from app/field/scenes/visuals/names.ts",
		)
		.optional(),
	teacher: z
		.enum(TEACHERS, `must be one of: ${TEACHERS.join(", ")}`)
		.optional(),
});

const topicSchema = z.strictObject({
	name: text.regex(/^[a-z]+( [a-z]+)*$/, "must be lower-case words"),
	about: text,
	also: text,
	ideas: listOf(z.strictObject({ name: text, text })),
	picks: listOf(text),
	companions: listOf(
		z.strictObject({ label: text, title: text, choice: text.optional() }),
	).default([]),
	entries: listOf(entrySchema),
});

const listSchema = listOf(
	z.strictObject({ part: text, about: text, topics: listOf(topicSchema) }),
);

const peopleSchema = listOf(
	z.strictObject({
		name: text,
		about: text.optional(),
		site: webAddress.optional(),
		works: listOf(z.strictObject({ title: text, url: webAddress })).optional(),
	}),
);

export type Kind = (typeof KINDS)[number];

export type NamePart = { text: string; person?: string };

export type Entry = Omit<z.infer<typeof entrySchema>, "by"> & {
	by: NamePart[];
	topic: { name: string; slug: string; about: string; also: string };
};

export type ListedEntry = Omit<Entry, "show" | "visual" | "teacher">;

export type Companion = { label: string; choice?: string; entry: ListedEntry };

export type Topic = Omit<
	z.infer<typeof topicSchema>,
	"entries" | "picks" | "companions"
> & {
	slug: string;
	entries: ListedEntry[];
	picks: Entry[];
	companions: Companion[];
};

export type Part = { name: string; about: string; topics: Topic[] };

export type Person = z.infer<typeof peopleSchema>[number] & { slug: string };

const sentenceFor = (
	content: unknown,
	{ path, code, message, ...issue }: z.core.$ZodIssue,
	itemName: string,
) => {
	let value = content;
	let listName = itemName;
	const places: string[] = [];
	for (const step of path) {
		value = (value as Record<PropertyKey, unknown> | undefined)?.[step];
		if (typeof step === "string") listName = ITEM_NAMES[step] ?? listName;
		if (typeof step !== "number" || typeof value === "string") continue;

		const { title, name, part } = (value ?? {}) as Record<string, unknown>;
		const label = title ?? name ?? part;
		places.push(
			label ? `${listName} "${label}"` : `${listName} number ${step + 1}`,
		);
	}
	const place = places.slice(-2).reverse().join(" in ") || "the file";
	const field = path.findLast((step) => typeof step === "string");

	if (code === "unrecognized_keys" && "keys" in issue) {
		return `${place} has an unknown field "${issue.keys}". Remove it or check the spelling.`;
	}
	if (value === undefined) {
		return `${place} has no "${String(field)}". Add it.`;
	}

	const subject = field ? `"${String(field)}" of ${place}` : place;
	return `${subject} is ${JSON.stringify(value)}, but it ${message}.`;
};

const parsedYaml = (file: string): unknown => {
	try {
		return parse(readFileSync(file, "utf8"));
	} catch (error) {
		throw new Error(`${file}: ${(error as Error).message}`, { cause: error });
	}
};

const readContent = <Schema extends z.ZodType>(
	file: string,
	schema: Schema,
	itemName: string,
): z.infer<Schema> => {
	const content = parsedYaml(file);

	const result = schema.safeParse(content);
	if (!result.success) {
		const { issues } = result.error;
		const misspelling = issues.find(({ code }) => code === "unrecognized_keys");
		const sentence = sentenceFor(content, misspelling ?? issues[0], itemName);
		throw new Error(`${file}: ${sentence}`);
	}

	return result.data;
};

const slugOf = (name: string) =>
	name
		.normalize("NFD")
		.replace(/\p{Diacritic}/gu, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

export const readPeople = (): Person[] => {
	const people = readContent("people.yaml", peopleSchema, "person").map(
		(person) => ({ ...person, slug: slugOf(person.name) }),
	);

	const slugs = new Set<string>();
	for (const { name, slug } of people) {
		if (slugs.has(slug)) {
			throw new Error(
				`people.yaml: "${name}" is listed twice. Merge the two into one.`,
			);
		}
		slugs.add(slug);
	}

	return people;
};

const namePartsOf = (by: string, people: Person[]): NamePart[] => {
	const [first] = people
		.map(({ name, slug }) => ({
			slug,
			start: by.toLowerCase().indexOf(name.toLowerCase()),
			length: name.length,
		}))
		.filter(({ start }) => start >= 0)
		.sort((one, other) => one.start - other.start || other.length - one.length);
	if (!first) return by === "" ? [] : [{ text: by }];

	const end = first.start + first.length;
	const before = by.slice(0, first.start);
	return [
		...(before === "" ? [] : [{ text: before }]),
		{ text: by.slice(first.start, end), person: first.slug },
		...namePartsOf(by.slice(end), people),
	];
};

const withoutPanel = ({
	show,
	visual,
	teacher,
	...listed
}: Entry): ListedEntry => listed;

export const readParts = (): Part[] => {
	const people = readPeople();
	const parts = readContent("list.yaml", listSchema, "part");
	const placeByUrl = new Map<string, string>();

	return parts.map(({ part, about: partAbout, topics }) => ({
		name: part,
		about: partAbout,
		topics: topics.map(({ picks, companions, entries, ...topic }) => {
			const { name, about, also } = topic;
			const slug = name.replaceAll(" ", "-");
			const missingFile = TOPIC_FILES.find(
				(file) => !existsSync(`app/topics/${slug}/${file}`),
			);
			if (missingFile) {
				throw new Error(
					`list.yaml: topic "${name}" has no app/topics/${slug}/${missingFile}. Copy that file from another topic and change it.`,
				);
			}

			const known = entries.map((entry) => {
				const place = `entry "${entry.title}" in topic "${name}"`;
				const firstPlace = placeByUrl.get(entry.url);
				if (firstPlace) {
					throw new Error(
						`list.yaml: ${place} has the same url as ${firstPlace}. Delete one of them.`,
					);
				}
				placeByUrl.set(entry.url, place);

				return {
					...entry,
					by: namePartsOf(entry.by, people),
					topic: { name, slug, about, also },
				};
			});
			const entryFor = (use: "pick" | "companion", title: string) => {
				const named = known.find((entry) => entry.title === title);
				if (!named) {
					throw new Error(
						`list.yaml: topic "${name}" has the ${use} "${title}", which is not one of its entries. Copy the title exactly, or remove the ${use}.`,
					);
				}
				return named;
			};

			return {
				...topic,
				slug,
				picks: picks.map((title) => entryFor("pick", title)),
				companions: companions.map(({ title, ...companion }) => ({
					...companion,
					entry: withoutPanel(entryFor("companion", title)),
				})),
				entries: known.map(withoutPanel),
			};
		}),
	}));
};

export const readTopics = () => readParts().flatMap(({ topics }) => topics);

export const readEntries = () => readTopics().flatMap(({ entries }) => entries);

export const entriesBy = (person: string) =>
	readEntries().filter(({ by }) => by.some((part) => part.person === person));

export const readPagePaths = () => [
	"/",
	"/everything",
	...readTopics().map(({ slug }) => `/${slug}`),
	...readPeople().map(({ slug }) => `/by/${slug}`),
];
