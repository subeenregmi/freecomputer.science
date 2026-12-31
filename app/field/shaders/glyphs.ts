import { CODE_COLOURS } from "@/code/highlight.ts";
import { backdrops } from "@/topics/backdrops.ts";
import { CODE_ROW, FRAME_ROW, RAMP_LENGTH } from "../atlas.ts";
import { channelsOf } from "../colour.ts";
import { LOOKS } from "./helpers.ts";

const codeInks = Object.values(CODE_COLOURS)
	.map((hex) =>
		channelsOf(hex)
			.map((level) => level.toFixed(4))
			.join(", "),
	)
	.map((channels) => `vec3(${channels})`);

export const glyphShader = `#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;

uniform vec2 grid;
uniform vec2 cellSize;
uniform float height;
uniform float letterFill;
uniform vec3 grounds[${backdrops.length}];
uniform vec3 inks[${backdrops.length}];
uniform usampler2D characters;
uniform sampler2D atlas;
uniform sampler2D bigAtlas;

out vec4 colour;

${LOOKS}

const uint SKETCH_FRAME = 1u;
const uint SKETCH_BRIGHT = 4u;
const uint SKETCH_BIG = 8u;
const uint SKETCH_RIGHT = 16u;
const uint SKETCH_LOWER = 32u;
const vec3 WHITE = vec3(1.0);
const vec3 CODE_INKS[${codeInks.length}] = vec3[](${codeInks.join(", ")});

bool has(uint flags, uint flag) {
	return (flags & flag) != 0u;
}

void main() {
	vec2 pixel = vec2(floor(gl_FragCoord.x), height - 1.0 - floor(gl_FragCoord.y));
	vec2 cell = floor(pixel / cellSize);
	vec2 inside = pixel - cell * cellSize;
	uvec4 character = texelFetch(characters, ivec2(cell.x, grid.y - 1.0 - cell.y), 0);
	uint look = character.r >> 8;
	uint mode = look & 3u;
	bool isInverse = has(look, INVERSE);
	bool inLetter = has(look, LETTER);
	int id = int(character.b);

	uint sketch = mode == SCENE ? character.g & 255u : 0u;
	uint hue = mode == SCENE ? character.g >> 8 : 0u;
	bool isFrame = mode == FRAME || has(sketch, SKETCH_FRAME);
	vec2 quadrant = vec2(has(sketch, SKETCH_RIGHT), has(sketch, SKETCH_LOWER));

	float column = float(character.r & 255u);
	float row = isFrame ? ${FRAME_ROW}.0 : mode == SCENE ? ${CODE_ROW}.0 : float(id);
	vec2 corner = vec2(column, row);
	float glyph = has(sketch, SKETCH_BIG)
		? texelFetch(bigAtlas, ivec2((corner * 2.0 + quadrant) * cellSize + inside), 0).r
		: texelFetch(atlas, ivec2(corner * cellSize + inside), 0).r;

	float tone = float(character.a) / 255.0;
	float accent = mode == SCENE ? float(has(sketch, SKETCH_BRIGHT)) : float(character.g) / 255.0;
	vec3 ground = grounds[id];
	vec3 ink = inks[id];
	vec3 back = isInverse ? mix(ink, WHITE, 0.82) : ground;
	vec3 front = isInverse ? ground : mix(ink, WHITE, accent);
	float opacity = tone;
	if (has(look, DARK)) back *= 0.58;
	if (mode == SCENE) opacity = tone * 0.88;
	if (mode == RAMP) opacity = mix(tone * (0.55 + 0.45 * column / ${RAMP_LENGTH - 1}.0), 1.0, accent);

	if (inLetter) {
		back = mix(back, isInverse ? ground : ink, letterFill);
		front = isInverse ? ground : WHITE;
		opacity = 1.0;
	}

	if (hue > 0u) {
		vec3 codeInk = CODE_INKS[hue - 1u];
		vec3 codeGround = ground * 0.42;
		vec3 onBlock = tone > 0.6 ? codeGround : CODE_INKS[0];
		back = isInverse ? mix(codeGround, codeInk, tone) : codeGround;
		front = isInverse ? onBlock : codeInk;
		opacity = isInverse ? 1.0 : tone;
	}

	colour = vec4(mix(back, front, glyph * opacity), 1.0);
}`;
