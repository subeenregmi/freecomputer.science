export const turnedBy = (pose: number[], across: number, down: number) => {
	const [cosX, sinX] = [Math.cos(across), Math.sin(across)];
	const [cosY, sinY] = [Math.cos(down), Math.sin(down)];
	const [x, y, z] = [pose.slice(0, 3), pose.slice(3, 6), pose.slice(6, 9)];
	const sideways = x.map((value, index) => cosX * value - sinX * z[index]);
	const depth = x.map((value, index) => sinX * value + cosX * z[index]);

	return [
		...sideways,
		...y.map((value, index) => cosY * value + sinY * depth[index]),
		...y.map((value, index) => cosY * depth[index] - sinY * value),
	];
};
