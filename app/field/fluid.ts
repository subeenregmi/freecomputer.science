const COLUMNS = 96;
const ROWS = 40;
const SIZE = COLUMNS * ROWS;
const PRESSURE_PASSES = 12;
const VISCOUS_PASSES = 6;
const RELAX_PER_SECOND = 0.22;
const REACH = 9;
const STILL_ENERGY = 1e-4;

export const createFluid = () => {
	let across = new Float32Array(SIZE);
	let down = new Float32Array(SIZE);
	let shiftX = new Float32Array(SIZE);
	let shiftY = new Float32Array(SIZE);
	let spareAcross = new Float32Array(SIZE);
	let spareDown = new Float32Array(SIZE);
	let spareX = new Float32Array(SIZE);
	let spareY = new Float32Array(SIZE);
	const before = new Float32Array(SIZE);
	const pressure = new Float32Array(SIZE);
	const spread = new Float32Array(SIZE);
	const shifts = new Float32Array(SIZE * 2);
	let energy = 0;

	const thicken = (field: Float32Array, amount: number) => {
		before.set(field);

		for (let pass = 0; pass < VISCOUS_PASSES; pass++) {
			for (let y = 1; y < ROWS - 1; y++) {
				const end = (y + 1) * COLUMNS - 1;
				for (let index = y * COLUMNS + 1; index < end; index++) {
					field[index] =
						(before[index] +
							amount *
								(field[index - 1] +
									field[index + 1] +
									field[index - COLUMNS] +
									field[index + COLUMNS])) /
						(1 + 4 * amount);
				}
			}
		}
	};

	const keepVolume = () => {
		pressure.fill(0);
		for (let index = COLUMNS + 1; index < SIZE - COLUMNS - 1; index++) {
			spread[index] =
				(across[index + 1] -
					across[index - 1] +
					down[index + COLUMNS] -
					down[index - COLUMNS]) *
				-0.5;
		}

		for (let pass = 0; pass < PRESSURE_PASSES; pass++) {
			for (let y = 1; y < ROWS - 1; y++) {
				const end = (y + 1) * COLUMNS - 1;
				for (let index = y * COLUMNS + 1; index < end; index++) {
					pressure[index] =
						(spread[index] +
							pressure[index - 1] +
							pressure[index + 1] +
							pressure[index - COLUMNS] +
							pressure[index + COLUMNS]) /
						4;
				}
			}
		}

		for (let y = 1; y < ROWS - 1; y++) {
			const end = (y + 1) * COLUMNS - 1;
			for (let index = y * COLUMNS + 1; index < end; index++) {
				across[index] -= (pressure[index + 1] - pressure[index - 1]) * 0.5;
				down[index] -=
					(pressure[index + COLUMNS] - pressure[index - COLUMNS]) * 0.5;
			}
		}
	};

	return {
		columns: COLUMNS,
		rows: ROWS,
		shifts,
		isMoving: () => energy > STILL_ENERGY,
		push: (x: number, y: number, forceX: number, forceY: number) => {
			const column = Math.round(x * COLUMNS);
			const row = Math.round(y * ROWS);

			for (
				let spotY = Math.max(row - REACH, 1);
				spotY < Math.min(row + REACH, ROWS - 1);
				spotY++
			) {
				for (
					let spotX = Math.max(column - REACH, 1);
					spotX < Math.min(column + REACH, COLUMNS - 1);
					spotX++
				) {
					const far = (spotX - column) ** 2 + (spotY - row) ** 2;
					const share = Math.exp(-far / 9);
					across[spotY * COLUMNS + spotX] += forceX * share;
					down[spotY * COLUMNS + spotX] += forceY * share;
				}
			}
			energy += forceX ** 2 + forceY ** 2;
		},
		step: (seconds: number, viscosity: number) => {
			const thickness = viscosity ** 2 * 60 * seconds * 10;
			thicken(across, thickness);
			thicken(down, thickness);
			keepVolume();

			const drag = Math.exp(-seconds * (0.12 + viscosity * 2.4));
			const relax = Math.exp(-seconds * RELAX_PER_SECOND);
			let most = 0;

			for (let y = 1; y < ROWS - 1; y++) {
				for (let x = 1; x < COLUMNS - 1; x++) {
					const index = y * COLUMNS + x;
					const fromX = Math.min(
						Math.max(x - across[index] * seconds, 0),
						COLUMNS - 1.001,
					);
					const fromY = Math.min(
						Math.max(y - down[index] * seconds, 0),
						ROWS - 1.001,
					);
					const start = (fromY | 0) * COLUMNS + (fromX | 0);
					const shareX = fromX - (fromX | 0);
					const shareY = fromY - (fromY | 0);
					const a = (1 - shareX) * (1 - shareY);
					const b = shareX * (1 - shareY);
					const c = (1 - shareX) * shareY;
					const d = shareX * shareY;
					const below = start + COLUMNS;

					spareAcross[index] =
						(across[start] * a +
							across[start + 1] * b +
							across[below] * c +
							across[below + 1] * d) *
						drag;
					spareDown[index] =
						(down[start] * a +
							down[start + 1] * b +
							down[below] * c +
							down[below + 1] * d) *
						drag;
					spareX[index] =
						(shiftX[start] * a +
							shiftX[start + 1] * b +
							shiftX[below] * c +
							shiftX[below + 1] * d -
							across[index] * seconds) *
						relax;
					spareY[index] =
						(shiftY[start] * a +
							shiftY[start + 1] * b +
							shiftY[below] * c +
							shiftY[below + 1] * d -
							down[index] * seconds) *
						relax;

					shifts[index * 2] = spareX[index] / ROWS;
					shifts[index * 2 + 1] = spareY[index] / ROWS;
					most = Math.max(most, spareX[index] ** 2 + spareY[index] ** 2);
				}
			}

			energy = most;
			[across, spareAcross] = [spareAcross, across];
			[down, spareDown] = [spareDown, down];
			[shiftX, spareX] = [spareX, shiftX];
			[shiftY, spareY] = [spareY, shiftY];
		},
	};
};
