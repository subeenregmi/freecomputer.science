export const TEACHERS = [
	"writing",
	"drawing",
	"gesturing",
	"pointing",
	"explaining",
	"turning",
	"teaching",
] as const;

export type TeacherName = (typeof TEACHERS)[number];
