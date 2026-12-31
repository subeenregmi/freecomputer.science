import { backdrops } from "@/topics/backdrops.ts";
import { RAMP_LENGTH } from "../atlas.ts";
import { MAX_REGIONS, TONE, TONE_STEP } from "../page-reader.ts";
import { BACKDROP_HELPERS, BACKDROP_SHARE, HASH, LOOKS } from "./helpers.ts";

const HELPER_NAME = /^\s*(?:float|int|bool|vec[234]|mat[234]) (\w+)\(/gm;

const backdropFunctions = backdrops
	.map(({ helpers = "", glsl, reveal }, index) => {
		const names = [...helpers.matchAll(HELPER_NAME)].map(([, name]) => name);
		const code = `
${helpers}

vec2 backdrop${index}(vec2 cell, vec2 p, vec2 m, vec2 area, float t) {
	float dial = dials[${index}];
	${glsl}
}

vec3 reveal${index}(vec2 cell, float progress, float grain) {
	${reveal}
}`;

		return names.reduce(
			(renamed, name) =>
				renamed.replace(new RegExp(`\\b${name}\\b`, "g"), `${name}${index}`),
			code,
		);
	})
	.join("\n");

const casesOf = (call: (index: number) => string) =>
	backdrops
		.map((_, index) => `case ${index}: return ${call(index)};`)
		.join("\n\t\t");

export const cellShader = `#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;

uniform vec2 grid;
uniform vec2 view;
uniform float screenTop;
uniform float aspect;
uniform float time;
uniform vec2 pointer;
uniform vec4 regions[${MAX_REGIONS}];
uniform float regionOrigins[${MAX_REGIONS}];
uniform int regionCount;
uniform int previous;
uniform int forced;
uniform float wipe;
uniform vec2 origin;
uniform float dials[${backdrops.length}];
uniform float flowTime;
uniform float fall;
uniform vec3 charge;
uniform float jumble;
uniform sampler2D stage;
uniform sampler2D boxes;
uniform sampler2D missing;
uniform usampler2D scenes;
uniform sampler2D eddies;

out uvec4 character;

${LOOKS}

const int LEAD = ${TONE.lead};
const int PAPER = ${TONE.paper};
const int SCREEN = ${TONE.screen};
const int PAGE = ${TONE.page};

${HASH}

${BACKDROP_HELPERS}

${backdropFunctions}

vec2 backdrop(int id, vec2 cell, vec2 p, vec2 m, vec2 area, float t) {
	switch (id) {
		${casesOf((index) => `backdrop${index}(cell, p, m, area, t)`)}
	}
	return vec2(0.0);
}

vec3 reveal(int id, vec2 cell, float progress, float grain) {
	switch (id) {
		${casesOf((index) => `reveal${index}(cell, progress, grain)`)}
	}
	return vec3(cell, 1.0);
}

vec2 pulled(vec2 cell, vec2 square) {
	if (charge.z <= 0.0) return vec2(0.0);

	vec2 away = (cell - charge.xy) * square / view.y;
	float grip = smoothstep(0.10 + charge.z * 0.85, 0.0, length(away)) * charge.z;
	float angle = grip * 0.7;
	mat2 turn = mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
	vec2 swirled = turn * away * (1.0 + grip * 0.35);
	float beat = floor(time * 30.0);
	vec2 shake = (vec2(hash(cell + beat), hash(cell + 7.0 + beat)) - 0.5) * grip * 3.0;

	return (swirled - away) / square * view.y + shake;
}

void main() {
	vec2 cell = vec2(floor(gl_FragCoord.x), grid.y - 1.0 - floor(gl_FragCoord.y));
	vec2 square = vec2(aspect, 1.0);
	float grain = hash(cell + 0.5);
	vec4 drawn = texelFetch(stage, ivec2(cell), 0);
	vec4 box = texelFetch(boxes, ivec2(cell), 0);
	int tone = int(box.b * 255.0 / ${TONE_STEP}.0 + 0.5);

	float ragged = (grain - 0.5) * 7.0 + (hash(vec2(floor(cell.x / 3.0), 4.0)) - 0.5) * 7.0;
	vec4 region = regions[0];
	vec2 above = vec2(0.0, regionOrigins[0]);
	for (int i = 1; i < regionCount; i++) {
		if (cell.y + ragged < regions[i].x) continue;
		region = regions[i];
		above.y = regionOrigins[i];
	}
	int home = int(region.w + 0.5);

	vec2 fromOrigin = (cell - vec2(0.0, screenTop) - origin) * square;
	float front = wipe * 1.3 - length(fromOrigin) / length(view * square) - grain * 0.14;
	bool hasArrived = front > 0.0;
	vec2 patch_ = floor(cell / vec2(26.0, 9.0));
	int id = forced >= 0 ? forced : home;
	if (hash(patch_) < jumble) id = int(hash(patch_ + floor(time * 1.5)) * ${backdrops.length}.0);
	if (!hasArrived) id = previous;

	float dropped = fall > 0.0 ? max(fall - hash(vec2(cell.x, 2.0)) * 0.7, 0.0) : 0.0;
	vec2 at = floor(cell - vec2(0.0, dropped * dropped * view.y * 1.7) + 0.5);
	bool hasFallen = at.y < screenTop && fall > 0.0;

	vec2 local = at - above;
	vec2 middle = view * 0.5;
	vec2 p = (local - middle) * square / view.y;
	vec2 m = (pointer - above - middle) * square / view.y;
	eddyTop = screenTop - above.y;
	vec2 painted = backdrop(id, local, p, m, view, time);

	vec3 shown = reveal(home, floor(local + pulled(cell, square) + 0.5), region.z, grain);
	shown.xy += above;
	bool isOnStage = all(greaterThanEqual(shown.xy, vec2(0.0))) && all(lessThan(shown.xy, grid));
	ivec2 source = isOnStage ? ivec2(shown.xy) : ivec2(cell);
	float word = isOnStage ? texelFetch(stage, source, 0).r * shown.z : 0.0;
	bool isTaken = texelFetch(missing, source, 0).r > 0.5;
	bool inLetter = (hasArrived ? word : box.r) > 0.40 + grain * 0.12 && !hasFallen && !isTaken;

	float calm = mix(0.30, 1.0, smoothstep(6.0, -6.0, cell.y - region.y));
	if (tone == LEAD) calm = 0.62;
	if (tone == PAPER) calm = 0.30;

	bool isBlank = hasFallen || ((tone == SCREEN || tone == PAGE) && !inLetter);
	float level = inLetter ? 0.70 + 0.30 * fract(painted.x + grain * 0.6) : isBlank ? 0.0 : painted.x * ${BACKDROP_SHARE};
	float spark = wipe < 1.0 ? smoothstep(0.07, 0.0, abs(front)) : 0.0;
	level = max(level, spark * (0.5 + 0.5 * grain));
	float brightness = inLetter ? 1.0 : max(calm, spark) * 0.8;
	float accent = inLetter ? 0.0 : max(painted.y * calm, spark * step(0.6, grain));

	bool isQuiet = drawn.g > 0.3;
	uint mode = RAMP;
	float glyph = isQuiet ? 0.0 : clamp(level, 0.0, 1.0) * ${RAMP_LENGTH - 1}.0;
	uint detail = uint(clamp(accent, 0.0, 1.0) * 255.0 + 0.5);
	uint strength = uint(brightness * 255.0 + 0.5);

	float frame = floor(box.g * 255.0 + 0.5);
	if (frame > 0.0) {
		mode = FRAME;
		glyph = frame;
		detail = 255u;
		strength = 204u;
	}

	uvec4 sketch = texelFetch(scenes, ivec2(cell), 0);
	bool isSketched = sketch.g > 0u && !inLetter && spark == 0.0;
	if (isSketched) {
		mode = SCENE;
		glyph = float(sketch.r);
		detail = sketch.b | (sketch.a << 8);
		strength = sketch.g;
	}

	bool isCode = isSketched && sketch.a > 0u;
	bool isFlipped = isSketched && (sketch.b & 2u) != 0u;
	bool isPale = (tone == PAGE || tone == LEAD || tone == PAPER) && !isCode;
	uint look = mode;
	if (isPale != isFlipped) look |= INVERSE;
	else if (tone == SCREEN) look |= DARK;
	if (inLetter) look |= LETTER;

	character = uvec4(uint(glyph + 0.5) | (look << 8), detail, uint(id), strength);
}`;
