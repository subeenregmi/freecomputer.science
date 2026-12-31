const COVER_VERTEX = `#version 300 es
layout(location = 0) in vec2 corner;

void main() {
	gl_Position = vec4(corner, 0.0, 1.0);
}`;

const COVER_CORNERS = new Float32Array([-1, -1, 3, -1, -1, 3]);

type Value = number | Iterable<number>;
type SetUniform = (values: Iterable<number>) => void;

const compiled = (gl: WebGL2RenderingContext, type: number, source: string) => {
	const shader = gl.createShader(type) as WebGLShader;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);

	return shader;
};

const linked = (
	gl: WebGL2RenderingContext,
	fragment: string,
	vertex: string,
) => {
	const program = gl.createProgram();
	gl.attachShader(program, compiled(gl, gl.VERTEX_SHADER, vertex));
	gl.attachShader(program, compiled(gl, gl.FRAGMENT_SHADER, fragment));
	gl.linkProgram(program);

	return program;
};

const nextFrame = () => new Promise(requestAnimationFrame);

const untilLinked = async (
	gl: WebGL2RenderingContext,
	program: WebGLProgram,
) => {
	const parallel = gl.getExtension("KHR_parallel_shader_compile");
	while (
		parallel &&
		!gl.isContextLost() &&
		!gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
	) {
		await nextFrame();
	}

	const isLinked = gl.getProgramParameter(program, gl.LINK_STATUS);
	if (isLinked || gl.isContextLost()) return;

	const [, fragment] = gl.getAttachedShaders(program) ?? [];
	const reason = fragment && gl.getShaderInfoLog(fragment);
	throw new Error(reason || "The shader failed");
};

const uniformSetters = (gl: WebGL2RenderingContext, program: WebGLProgram) => {
	const setters = new Map<string, SetUniform>();
	const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);

	for (let index = 0; index < count; index++) {
		const { name, type } = gl.getActiveUniform(
			program,
			index,
		) as WebGLActiveInfo;
		const location = gl.getUniformLocation(program, name);
		const setByType: Record<number, SetUniform> = {
			[gl.FLOAT]: (values) => gl.uniform1fv(location, [...values]),
			[gl.FLOAT_VEC2]: (values) => gl.uniform2fv(location, [...values]),
			[gl.FLOAT_VEC3]: (values) => gl.uniform3fv(location, [...values]),
			[gl.FLOAT_VEC4]: (values) => gl.uniform4fv(location, [...values]),
			[gl.INT]: (values) => gl.uniform1iv(location, [...values]),
			[gl.SAMPLER_2D]: (values) => gl.uniform1iv(location, [...values]),
			[gl.UNSIGNED_INT_SAMPLER_2D]: (values) =>
				gl.uniform1iv(location, [...values]),
		};
		setters.set(name.replace("[0]", ""), setByType[type]);
	}

	return setters;
};

export type Pass = ReturnType<typeof createPass>;

export const createPass = (
	gl: WebGL2RenderingContext,
	fragment: string,
	vertex = COVER_VERTEX,
) => {
	const program = linked(gl, fragment, vertex);
	let setters: Map<string, SetUniform> | null = null;

	return {
		ready: () => untilLinked(gl, program),
		use: (
			values: Record<string, Value>,
			textures: Record<string, WebGLTexture> = {},
		) => {
			setters ??= uniformSetters(gl, program);
			gl.useProgram(program);

			Object.entries(textures).forEach(([name, texture], unit) => {
				gl.activeTexture(gl.TEXTURE0 + unit);
				gl.bindTexture(gl.TEXTURE_2D, texture);
				setters?.get(name)?.([unit]);
			});
			for (const [name, value] of Object.entries(values)) {
				setters.get(name)?.(typeof value === "number" ? [value] : value);
			}
		},
	};
};

export const createCover = (gl: WebGL2RenderingContext) => {
	const layout = gl.createVertexArray();
	gl.bindVertexArray(layout);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, COVER_CORNERS, gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

	return {
		draw: () => {
			gl.bindVertexArray(layout);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		},
	};
};

export type Grain = { stored: number; channels: number; size: number };

export const createTexture = (gl: WebGL2RenderingContext, grain: Grain) => {
	const texture = gl.createTexture();
	const { stored, channels, size } = grain;

	gl.bindTexture(gl.TEXTURE_2D, texture);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

	return {
		texture,
		fill: (
			width: number,
			height: number,
			values: ArrayBufferView | null = null,
		) => {
			gl.bindTexture(gl.TEXTURE_2D, texture);
			gl.texImage2D(
				gl.TEXTURE_2D,
				0,
				stored,
				width,
				height,
				0,
				channels,
				size,
				values,
			);
		},
		copy: (picture: HTMLCanvasElement) => {
			gl.bindTexture(gl.TEXTURE_2D, texture);
			gl.texImage2D(gl.TEXTURE_2D, 0, stored, channels, size, picture);
		},
	};
};
