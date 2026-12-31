import type { Scene } from "./scene.ts";
import type { TeacherName } from "./teachers/names.ts";
import { loadVisual } from "./visuals/index.ts";

type MakeScene = () => Scene;

const kinds = import.meta.glob<{ scene: MakeScene }>("./kinds/*.ts");

export const PANEL = "panel";

const loadPanel = async (
	kind: string,
	visualName = "",
	teacherName = "",
): Promise<MakeScene> => {
	const visual = await loadVisual(visualName);
	if (kind === "course") {
		const [{ lesson }, { loadTeacher }] = await Promise.all([
			import("./course.ts"),
			import("./teachers/index.ts"),
		]);
		return lesson(await loadTeacher(teacherName as TeacherName), visual);
	}

	return (await import("./panels.ts")).panelScene(kind, visual);
};

export const loadScene = async (
	name: string,
): Promise<MakeScene | undefined> => {
	const [first, kind, visualName, teacherName] = name.split(":");
	if (first === PANEL) return loadPanel(kind, visualName, teacherName);
	if (first === "course") return (await import("./course.ts")).course;
	if (first === "portrait") return (await import("./portrait.ts")).portrait;
	if (first === "tool") return (await import("./toolbox.ts")).toolbox;

	const loadKind = kinds[`./kinds/${first}.ts`];
	return (await loadKind?.())?.scene;
};
