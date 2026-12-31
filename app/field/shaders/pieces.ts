export const pieceVertexShader = `#version 300 es
layout(location = 0) in vec4 piece;
layout(location = 1) in vec2 motion;

uniform vec2 size;
uniform vec2 cellSize;
uniform float ratio;

flat out vec2 corner;
flat out float turned;

void main() {
	vec2 at = piece.xy * ratio / size * 2.0 - 1.0;
	gl_Position = vec4(at.x, -at.y, 0.0, 1.0);
	gl_PointSize = length(cellSize) * motion.y;
	corner = piece.zw * cellSize;
	turned = motion.x;
}`;

export const pieceShader = `#version 300 es
precision highp float;

uniform sampler2D atlas;
uniform vec2 cellSize;

flat in vec2 corner;
flat in float turned;

out vec4 colour;

void main() {
	vec2 from = (gl_PointCoord - 0.5) * length(cellSize);
	mat2 turn = mat2(cos(turned), sin(turned), -sin(turned), cos(turned));
	vec2 inside = turn * from + cellSize * 0.5;
	bool isOutside = any(lessThan(inside, vec2(0.0))) || any(greaterThanEqual(inside, cellSize));
	if (isOutside) discard;

	colour = vec4(1.0, 1.0, 1.0, texelFetch(atlas, ivec2(corner + inside), 0).r);
}`;
