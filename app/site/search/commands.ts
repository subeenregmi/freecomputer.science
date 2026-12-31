export type Command = {
	reply: string;
	effect?: "drop" | "donut" | "jumble";
};

const COMMANDS: [RegExp, Command][] = [
	[
		/^(help|man|\?)$/,
		{
			reply: "Try ls, whoami, sudo, vim, donut or rm -rf /. There are others.",
		},
	],
	[
		/^ls$/,
		{
			reply:
				"articles  blogs  books  courses  exercises  papers  references  tools  videos",
		},
	],
	[/^whoami$/, { reply: "Someone who types whoami into websites. Welcome." }],
	[
		/^sudo( .*)?$/,
		{
			reply: "You are not in the sudoers file. This incident will be reported.",
		},
	],
	[
		/^(vim?|emacs)$/,
		{ reply: "You are in Vim now. You know how to leave. Don't you?" },
	],
	[/^:(q|wq|q!)$/, { reply: "You got out. Most people close the terminal." }],
	[
		/^donut(\.c)?$/,
		{ reply: "Everything is donut.c until you clear this.", effect: "donut" },
	],
	[
		/^rm -rf \/\*?$/,
		{
			reply: "It was a static site, so it is already back.",
			effect: "drop",
		},
	],
	[
		/^(merge|git merge)$/,
		{
			reply: "CONFLICT: fourteen programs want the same screen.",
			effect: "jumble",
		},
	],
	[/^git push --force$/, { reply: "No." }],
	[/^make$/, { reply: "make: Nothing to be done for 'all'." }],
	[/^hello,? world!?$/, { reply: "Hello yourself." }],
	[/^xyzzy$/, { reply: "Nothing happens." }],
	[/^exit$/, { reply: "There is no exit. There is a back button." }],
];

export const commandFor = (query: string) =>
	COMMANDS.find(([pattern]) => pattern.test(query.trim().toLowerCase()))?.[1];
