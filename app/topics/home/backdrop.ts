import type { Backdrop } from "../backdrop.ts";

export const backdrop: Backdrop = {
	ramp: " .:-~=+*oa#@",
	glsl: `
		vec2 q = (p + eddy(cell)) * 1.5;
		float first = noise(q + vec2(-flowTime * 0.10, flowTime * 0.04));
		float bend = mix(3.4, 1.3, dial);
		vec2 warp = vec2(noise(q * 1.4 + first * bend + flowTime * 0.09), noise(q * 1.4 - first * bend - flowTime * 0.07));
		float stream = noise(q * vec2(0.8, 1.5) + warp * bend - vec2(flowTime * 0.16, 0.0));
		float ridge = 1.0 - abs(stream * 2.0 - 1.0) * 2.6;
		float rush = clamp(length(eddy(cell)) * 1.6, 0.0, 0.5);
		return vec2(max(smoothstep(0.42, 0.86, stream), ridge * 0.72) + rush, 0.0);
	`,
	reveal: `
		return vec3(cell, step(grain, progress));
	`,
};
