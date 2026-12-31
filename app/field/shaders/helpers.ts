import { RAMP_LENGTH } from "../atlas.ts";

export const BACKDROP_SHARE = 0.8;

const GLYPH_STEPS = ((RAMP_LENGTH - 1) * BACKDROP_SHARE).toFixed(1);

export const LOOKS = `const uint RAMP = 0u;
const uint FRAME = 1u;
const uint SCENE = 2u;
const uint INVERSE = 4u;
const uint DARK = 8u;
const uint LETTER = 16u;`;

export const HASH = `float hash(vec2 at) {
	vec3 mixed = fract(vec3(at.xyx) * 0.1031);
	mixed += dot(mixed, mixed.yzx + 33.33);
	return fract((mixed.x + mixed.y) * mixed.z);
}`;

export const BACKDROP_HELPERS = `float lattice(vec2 at) {
	vec2 corner = floor(at);
	vec2 inside = fract(at);
	vec2 eased = inside * inside * (3.0 - 2.0 * inside);
	float top = mix(hash(corner), hash(corner + vec2(1.0, 0.0)), eased.x);
	float bottom = mix(hash(corner + vec2(0.0, 1.0)), hash(corner + 1.0), eased.x);
	return mix(top, bottom, eased.y);
}

float noise(vec2 at) {
	float total = 0.0;
	float weight = 0.54;
	for (int octave = 0; octave < 4; octave++) {
		total += lattice(at) * weight;
		at = mat2(1.6, 1.2, -1.2, 1.6) * at + 7.3;
		weight *= 0.5;
	}
	return total;
}

vec2 ink(float glyph, float glow) {
	return vec2(glyph / ${GLYPH_STEPS}, glow);
}

float segment(vec2 at, vec2 from, vec2 to) {
	vec2 whole = to - from;
	float along = clamp(dot(at - from, whole) / max(dot(whole, whole), 0.00001), 0.0, 1.0);
	return length(at - from - whole * along);
}

float eddyTop = 0.0;

vec2 eddyAt(ivec2 corner) {
	return texelFetch(eddies, corner, 0).rg;
}

vec2 eddy(vec2 cell) {
	vec2 size = vec2(textureSize(eddies, 0));
	vec2 spot = clamp((cell - vec2(0.0, eddyTop)) / view, 0.0, 0.999) * (size - 1.0);
	ivec2 corner = ivec2(spot);
	vec2 share = fract(spot);
	vec2 top = mix(eddyAt(corner), eddyAt(corner + ivec2(1, 0)), share.x);
	vec2 bottom = mix(eddyAt(corner + ivec2(0, 1)), eddyAt(corner + ivec2(1, 1)), share.x);
	return mix(top, bottom, share.y);
}`;
