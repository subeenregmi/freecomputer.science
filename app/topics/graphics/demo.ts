import { channelsOf } from "@/demo/colour.ts";
import { drawPicture, statusTop, writeStatus } from "@/demo/draw.ts";
import type { Demo } from "@/demo/surface.ts";
import { turnedBy } from "./rotation.ts";
import { CORNERS, SCENE } from "./shaders.ts";

const SAMPLES = { across: 2, down: 3 };
const RADIANS_PER_PIXEL = 0.009;
const IDLE_SPIN = { x: 0.42, y: 0.16 };
const SPIN_SETTLES = 1.1;
const FASTEST_SPIN = 9;
const THROW_FOLLOWS = 0.35;
const SHORTEST_FRAME_SECONDS = 1 / 120;
const IDENTITY = [1, 0, 0, 0, 1, 0, 0, 0, 1];

const shaderColourOf = (hex: string) =>
	channelsOf(hex).map((level) => level / 255);

const tracerOn = (gl: WebGL2RenderingContext) => {
	const program = gl.createProgram();
	for (const [type, source] of [
		[gl.VERTEX_SHADER, CORNERS],
		[gl.FRAGMENT_SHADER, SCENE],
	] as const) {
		const shader = gl.createShader(type) as WebGLShader;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	WebGL2RenderingContext.prototype.useProgram.call(gl, program);

	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(
		gl.ARRAY_BUFFER,
		new Float32Array([-1, -1, 3, -1, -1, 3]),
		gl.STATIC_DRAW,
	);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

	return {
		canvas: gl.canvas as HTMLCanvasElement,
		gl,
		at: (name: string) => gl.getUniformLocation(program, name),
	};
};

const createTracer = () => {
	const canvas = document.createElement("canvas");
	const gl = canvas.getContext("webgl2", { antialias: false });

	return gl && tracerOn(gl);
};

export const demo = (): Demo => {
	const tracer = createTracer();
	let pose = turnedBy(IDENTITY, 0.5, 0.75);
	let spin = { ...IDLE_SPIN };
	let dragged = { x: 0, y: 0 };
	let grabbed: { x: number; y: number } | null = null;

	const followDrag = (elapsed: number) => {
		const seconds = Math.max(elapsed, SHORTEST_FRAME_SECONDS);
		pose = turnedBy(pose, dragged.x, dragged.y);
		for (const axis of ["x", "y"] as const) {
			const speed = dragged[axis] / seconds;
			const latest = Math.min(Math.max(speed, -FASTEST_SPIN), FASTEST_SPIN);
			spin[axis] += (latest - spin[axis]) * THROW_FOLLOWS;
		}
		dragged = { x: 0, y: 0 };
	};

	const coast = (elapsed: number) => {
		const settled = 1 - Math.exp(-elapsed * SPIN_SETTLES);
		spin = {
			x: spin.x + (IDLE_SPIN.x - spin.x) * settled,
			y: spin.y + (IDLE_SPIN.y - spin.y) * settled,
		};
		pose = turnedBy(pose, spin.x * elapsed, spin.y * elapsed);
	};

	return {
		press: (point, isStart) => {
			if (!isStart && grabbed) {
				dragged.x += (point.x - grabbed.x) * RADIANS_PER_PIXEL;
				dragged.y += (point.y - grabbed.y) * RADIANS_PER_PIXEL;
			}
			grabbed = point;
		},
		release: () => {
			grabbed = null;
		},
		draw: (surface, { time, elapsed, value }) => {
			const { width, cell, columns, palette } = surface;
			if (!tracer) {
				writeStatus(
					surface,
					"This one needs WebGL, and your browser has it turned off.",
				);
				return;
			}

			const { canvas, gl, at } = tracer;
			const tall = statusTop(surface);
			const wide = columns * SAMPLES.across;
			const high = Math.round(tall / cell.height) * SAMPLES.down;
			if (canvas.width !== wide || canvas.height !== high) {
				canvas.width = wide;
				canvas.height = high;
				gl.viewport(0, 0, wide, high);
			}

			if (grabbed) followDrag(elapsed);
			else coast(elapsed);

			gl.uniform2f(at("size"), wide, high);
			gl.uniform1f(at("aspect"), width / tall);
			gl.uniform1f(at("time"), time);
			gl.uniform1f(at("blend"), Number(value));
			gl.uniformMatrix3fv(at("turn"), false, pose);
			gl.uniform3fv(at("deep"), shaderColourOf(palette.deep));
			gl.uniform3fv(at("ink"), shaderColourOf(palette.ink));
			gl.uniform3fv(at("accent"), shaderColourOf(palette.accent));
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			drawPicture(surface, canvas, tall);
			writeStatus(
				surface,
				"One ray for each corner of each letter. Drag to turn the donut.",
			);
		},
	};
};
