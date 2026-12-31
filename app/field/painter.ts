import { programs } from "@/topics/programs.ts";
import { BIG_SCALE, drawnAtlas } from "./atlas.ts";
import { channelsOf } from "./colour.ts";
import { createCover, createPass, createTexture } from "./gl.ts";
import { cellShader } from "./shaders/cells.ts";
import { glyphShader } from "./shaders/glyphs.ts";
import { pieceShader, pieceVertexShader } from "./shaders/pieces.ts";
import type { Strip } from "./strip.ts";

export const NUMBERS_PER_PIECE = 6;

const BYTES = 4;

export type PagePictures = {
	stage: HTMLCanvasElement;
	boxes: HTMLCanvasElement;
};

export type Eddies = { columns: number; rows: number; shifts: Float32Array };

type CellValues = Parameters<ReturnType<typeof createPass>["use"]>[0];

export const createPainter = (gl: WebGL2RenderingContext, strip: Strip) => {
	const { grid } = strip;
	const cells = createPass(gl, cellShader);
	const glyphs = createPass(gl, glyphShader);
	const pieces = createPass(gl, pieceShader, pieceVertexShader);
	const cover = createCover(gl);

	const picture = {
		stored: gl.RGBA,
		channels: gl.RGBA,
		size: gl.UNSIGNED_BYTE,
	};
	const stage = createTexture(gl, picture);
	const boxes = createTexture(gl, picture);
	const atlas = createTexture(gl, picture);
	const bigAtlas = createTexture(gl, picture);
	const missing = createTexture(gl, {
		stored: gl.R8,
		channels: gl.RED,
		size: gl.UNSIGNED_BYTE,
	});
	const scenes = createTexture(gl, {
		stored: gl.RGBA8UI,
		channels: gl.RGBA_INTEGER,
		size: gl.UNSIGNED_BYTE,
	});
	const eddies = createTexture(gl, {
		stored: gl.RG32F,
		channels: gl.RG,
		size: gl.FLOAT,
	});
	const characters = createTexture(gl, {
		stored: gl.RGBA16UI,
		channels: gl.RGBA_INTEGER,
		size: gl.UNSIGNED_SHORT,
	});
	const charactersTarget = gl.createFramebuffer();
	const pieceLayout = gl.createVertexArray();
	const pieceBuffer = gl.createBuffer();
	const grounds = programs.flatMap(({ ground }) => channelsOf(ground));
	const inks = programs.flatMap(({ ink }) => channelsOf(ink));
	let atlasSize = "";

	const deviceCell = () => {
		const { ratio } = strip.look();
		return [
			Math.round(grid.cellWidth * ratio),
			Math.round(grid.cellHeight * ratio),
		];
	};

	const layOutPieces = () => {
		const stride = NUMBERS_PER_PIECE * BYTES;

		gl.bindVertexArray(pieceLayout);
		gl.bindBuffer(gl.ARRAY_BUFFER, pieceBuffer);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 4, gl.FLOAT, false, stride, 0);
		gl.enableVertexAttribArray(1);
		gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride, 4 * BYTES);
	};

	gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
	layOutPieces();

	return {
		ready: () => Promise.all([cells.ready(), glyphs.ready(), pieces.ready()]),
		resize: () => {
			const { columns, rows } = grid;
			for (const texture of [missing, scenes, characters]) {
				texture.fill(columns, rows);
			}
			gl.bindFramebuffer(gl.FRAMEBUFFER, charactersTarget);
			gl.framebufferTexture2D(
				gl.FRAMEBUFFER,
				gl.COLOR_ATTACHMENT0,
				gl.TEXTURE_2D,
				characters.texture,
				0,
			);

			const [width, height] = deviceCell();
			const newAtlasSize = `${width}x${height}`;
			if (newAtlasSize === atlasSize) return;

			atlasSize = newAtlasSize;
			atlas.copy(drawnAtlas(width, height));
			bigAtlas.copy(drawnAtlas(width * BIG_SCALE, height * BIG_SCALE));
		},
		copyPage: (page: PagePictures) => {
			stage.copy(page.stage);
			boxes.copy(page.boxes);
		},
		copyScenes: (values: Uint8Array) => {
			scenes.fill(grid.columns, grid.rows, values);
		},
		copyMissing: (values: Uint8Array) => {
			missing.fill(grid.columns, grid.rows, values);
		},
		copyEddies: ({ columns, rows, shifts }: Eddies) => {
			eddies.fill(columns, rows, shifts);
		},
		paintCells: (values: CellValues) => {
			gl.bindFramebuffer(gl.FRAMEBUFFER, charactersTarget);
			gl.viewport(0, 0, grid.columns, grid.rows);
			cells.use(
				{
					grid: [grid.columns, grid.rows],
					aspect: grid.cellWidth / grid.cellHeight,
					...values,
				},
				{
					stage: stage.texture,
					boxes: boxes.texture,
					missing: missing.texture,
					scenes: scenes.texture,
					eddies: eddies.texture,
				},
			);
			cover.draw();
		},
		paintGlyphs: () => {
			const { width, height } = gl.canvas;
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.viewport(0, 0, width, height);
			glyphs.use(
				{
					grid: [grid.columns, grid.rows],
					cellSize: deviceCell(),
					height,
					letterFill: strip.look().letterFill,
					grounds,
					inks,
				},
				{
					characters: characters.texture,
					atlas: atlas.texture,
					bigAtlas: bigAtlas.texture,
				},
			);
			cover.draw();
		},
		paintPieces: (numbers: Float32Array) => {
			if (numbers.length === 0) return;

			const { width, height } = gl.canvas;
			pieces.use(
				{
					size: [width, height],
					cellSize: deviceCell(),
					ratio: strip.look().ratio,
				},
				{ atlas: atlas.texture },
			);
			gl.bindVertexArray(pieceLayout);
			gl.bindBuffer(gl.ARRAY_BUFFER, pieceBuffer);
			gl.bufferData(gl.ARRAY_BUFFER, numbers, gl.DYNAMIC_DRAW);
			gl.enable(gl.BLEND);
			gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
			gl.drawArrays(gl.POINTS, 0, numbers.length / NUMBERS_PER_PIECE);
			gl.disable(gl.BLEND);
		},
	};
};
