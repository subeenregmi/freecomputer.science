const CELL = { width: 6.5, height: 11, letterFill: 0.2 };
const NARROW_CELL = { width: 3.5, height: 6, letterFill: 0.62 };
const NARROW_VIEWPORT = 640;
const MARGIN_SCREENS = 0.4;
const LEAST_SLACK = 0.35;

export type Grid = {
	columns: number;
	rows: number;
	topRow: number;
	cellWidth: number;
	cellHeight: number;
};

export type Strip = ReturnType<typeof createStrip>;

export const createStrip = (canvas: HTMLCanvasElement) => {
	const page = canvas.parentElement as HTMLElement;
	const grid: Grid = {
		columns: 0,
		rows: 0,
		topRow: 0,
		cellWidth: CELL.width,
		cellHeight: CELL.height,
	};
	let ratio = 1;
	let letterFill = CELL.letterFill;
	let viewHeight = innerHeight;
	let measuredWidth = innerWidth;

	const top = () => grid.topRow * grid.cellHeight;
	const height = () => grid.rows * grid.cellHeight;
	const lift = () => scrollY - top();

	return {
		grid,
		lift,
		look: () => ({ ratio, letterFill }),
		viewRows: () => viewHeight / grid.cellHeight,
		resize: (newRatio: number) => {
			const isSameWidth = innerWidth === measuredWidth;
			viewHeight = isSameWidth
				? Math.max(viewHeight, innerHeight)
				: innerHeight;
			measuredWidth = innerWidth;
			ratio = newRatio;

			const cell = innerWidth < NARROW_VIEWPORT ? NARROW_CELL : CELL;
			letterFill = cell.letterFill;
			const deviceWidth = Math.round(cell.width * ratio);
			const deviceHeight = Math.round(cell.height * ratio);
			const screens = 1 + MARGIN_SCREENS * 2;
			const rows = Math.ceil((viewHeight * screens * ratio) / deviceHeight);
			const width = Math.round(page.clientWidth * ratio);

			grid.cellWidth = deviceWidth / ratio;
			grid.cellHeight = deviceHeight / ratio;
			grid.columns = Math.ceil(width / deviceWidth);
			grid.rows = rows;

			const isSameSize =
				canvas.width === width && canvas.height === rows * deviceHeight;
			if (isSameSize) return false;

			canvas.width = width;
			canvas.height = rows * deviceHeight;
			canvas.style.width = `${width / ratio}px`;
			canvas.style.height = `${height()}px`;

			return true;
		},
		moveToScreen: () => {
			const margin = Math.ceil((viewHeight * MARGIN_SCREENS) / grid.cellHeight);
			const wanted = Math.floor(scrollY / grid.cellHeight) - margin;
			const pageRows = Math.ceil(page.clientHeight / grid.cellHeight);
			const lastRow = Math.max(pageRows - grid.rows, 0);

			grid.topRow = Math.min(Math.max(wanted, 0), lastRow);
			canvas.style.transform = `translateY(${top()}px)`;
		},
		isNearEdge: () => {
			const slack = viewHeight * MARGIN_SCREENS * LEAST_SLACK;
			const isAtTop = grid.topRow === 0;
			const isAtEnd = top() + height() >= page.clientHeight;
			const hasRoomAbove = isAtTop || lift() >= slack;
			const hasRoomBelow = isAtEnd || height() - lift() - viewHeight >= slack;

			return !hasRoomAbove || !hasRoomBelow;
		},
	};
};
