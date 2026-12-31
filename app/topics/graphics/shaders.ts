export const CORNERS = `#version 300 es
layout(location = 0) in vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

export const SCENE = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float time;
uniform float blend;
uniform float aspect;
uniform mat3 turn;
uniform vec3 deep;
uniform vec3 ink;
uniform vec3 accent;
out vec4 colour;

vec2 shapes(vec3 at) {
	vec3 ring = turn * (at - vec3(0.0, 0.25, 0.0));
	float donut = length(vec2(length(ring.xy) - 1.0, ring.z)) - 0.42;
	vec3 ball = at - vec3(cos(time * 0.8) * 1.85, 0.25 + sin(time * 1.1) * 0.7, sin(time * 0.8) * 1.2);
	float sphere = length(ball) - 0.48;
	float width = 0.02 + blend * 0.9;
	float share = clamp(0.5 + 0.5 * (sphere - donut) / width, 0.0, 1.0);
	return vec2(mix(sphere, donut, share) - width * share * (1.0 - share), share);
}

float world(vec3 at) { return min(shapes(at).x, at.y + 1.35); }

vec4 shade(vec2 pixel) {
	vec2 p = (pixel / size - 0.5) * vec2(aspect, 1.0) * 2.0;
	vec3 origin = vec3(0.0, 0.62, -4.5);
	vec3 ray = normalize(vec3(p.x, p.y - 0.2, 2.35));
	float far = 0.0;
	for (int i = 0; i < 90; i++) {
		float gap = world(origin + ray * far);
		if (gap < 0.0015 * far || far > 16.0) break;
		far += gap;
	}
	if (far > 16.0) return vec4(deep, 0.0);

	vec3 at = origin + ray * far;
	vec2 e = vec2(0.002, 0.0);
	vec3 normal = normalize(vec3(world(at + e.xyy) - world(at - e.xyy), world(at + e.yxy) - world(at - e.yxy), world(at + e.yyx) - world(at - e.yyx)));
	vec3 light = normalize(vec3(-0.55, 0.9, -0.65));
	float lit = max(dot(normal, light), 0.0);

	float shadow = 1.0;
	float reach = 0.03;
	for (int i = 0; i < 34; i++) {
		float gap = world(at + normal * 0.01 + light * reach);
		shadow = min(shadow, 11.0 * gap / reach);
		reach += clamp(gap, 0.03, 0.25);
		if (shadow < 0.01 || reach > 5.0) break;
	}
	lit *= clamp(shadow, 0.0, 1.0);

	bool isFloor = at.y + 1.35 < shapes(at).x;
	float shine = isFloor ? 0.0 : pow(max(dot(reflect(ray, normal), light), 0.0), 34.0);
	float edge = isFloor ? 0.0 : pow(1.0 - max(dot(-ray, normal), 0.0), 3.0);
	float fade = exp(-max(far - 5.0, 0.0) * 0.32);
	vec3 base = isFloor ? mix(deep, ink, 0.30) : mix(accent, ink, shapes(at).y);
	vec3 tone = base * (0.20 + 0.85 * lit) + shine * 0.75 + edge * ink * 0.28;
	return vec4(mix(deep, tone, isFloor ? fade : 1.0), isFloor ? lit * 0.35 * fade : 0.12 + lit * 0.88);
}

void main() {
	colour = vec4(shade(gl_FragCoord.xy).rgb, 1.0);
}`;
