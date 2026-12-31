const SLICE_TICKS = 7;
const KEPT_TICKS = 160;

export type Task = {
	name: string;
	weight: number;
	worksFor: number;
	sleepsFor: number;
	used: number;
	fairTime: number;
	worked: number;
	sleeping: number;
};

const task = (
	name: string,
	weight: number,
	worksFor = Infinity,
	sleepsFor = 0,
): Task => ({
	name,
	weight,
	worksFor,
	sleepsFor,
	used: 0,
	fairTime: 0,
	worked: 0,
	sleeping: 0,
});

export const createScheduler = () => {
	const tasks = [
		task("this page", 3),
		task("music", 2, 5, 12),
		task("backup", 1),
		task("mail", 1, 9, 22),
		task("search", 1),
		task("updates", 1, 30, 16),
	];
	const running: (Task | null)[] = [];
	const ticksLeft: number[] = [];
	const lanes: (Task | null)[][] = [];

	const runCore = (core: number) => {
		const current = running[core];
		const isDone = !current || current.sleeping > 0 || ticksLeft[core] <= 0;

		if (isDone) {
			running[core] = null;
			const [next] = tasks
				.filter((other) => other.sleeping === 0 && !running.includes(other))
				.sort((first, second) => first.fairTime - second.fairTime);
			running[core] = next ?? null;
			ticksLeft[core] = SLICE_TICKS;
		}

		const chosen = running[core];
		lanes[core] = [...(lanes[core] ?? []), chosen].slice(-KEPT_TICKS);
		ticksLeft[core]--;
		if (!chosen) return;

		chosen.used++;
		chosen.worked++;
		chosen.fairTime += 1 / chosen.weight;
		if (chosen.worked >= chosen.worksFor) {
			chosen.worked = 0;
			chosen.sleeping = chosen.sleepsFor;
		}
	};

	const scheduler = {
		tasks,
		running,
		lanes,
		ticks: 0,
		tick: (cores: number) => {
			running.length = cores;
			lanes.length = cores;
			scheduler.ticks++;

			for (const sleeper of tasks) {
				if (sleeper.sleeping > 0) sleeper.sleeping--;
			}
			for (let core = 0; core < cores; core++) runCore(core);

			const lowest = Math.min(
				...tasks
					.filter(({ sleeping }) => sleeping === 0)
					.map(({ fairTime }) => fairTime),
			);
			for (const sleeper of tasks) {
				if (sleeper.sleeping > 0)
					sleeper.fairTime = Math.max(sleeper.fairTime, lowest - 1);
			}
		},
	};

	return scheduler;
};
