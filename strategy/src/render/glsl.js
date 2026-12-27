// Общие куски шейдеров: свет, шум, тени, туман, разбор номеров провинций.
export const VC = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler2DArray;
uniform vec3 uSun, uSunC, uSky, uGnd, uFogC, uCam; uniform float uTime, uZoom, uSnow, uWind; uniform vec2 uMap;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
`;
export const COMMON = VC + /* glsl */`
uniform sampler2D tShadow; uniform mat4 uShadowM; uniform float uShadowOn; uniform sampler2D tWN;
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
float cloudSh(vec2 p){ float c = smoothstep(.52, .78, fbm(p * .011 + vec2(uTime * .0045, uTime * .0016))); return 1. - c * .3 * smoothstep(40., 160., uZoom) * (1. - smoothstep(420., 800., uZoom)); }
float shadowAt(vec3 w, float bias){ if (uShadowOn < .01) return 1.; vec4 s = uShadowM * vec4(w, 1.); vec3 c = s.xyz * .5 + .5; if (any(lessThan(c, vec3(.002))) || any(greaterThan(c, vec3(.998)))) return 1.; float r = 0.; vec2 px = 1. / vec2(textureSize(tShadow, 0)); float a = h12(gl_FragCoord.xy) * 6.283; mat2 R = mat2(cos(a), -sin(a), sin(a), cos(a)); for (int i = 0; i < 6; i++) { float f = float(i); vec2 o = R * vec2(cos(f * 2.4), sin(f * 2.4)) * sqrt((f + .5) / 6.) * 1.9; r += step(c.z - bias, texture(tShadow, c.xy + o * px).r); } vec2 e = smoothstep(vec2(.5), vec2(.42), abs(c.xy - .5)); return mix(1., mix(.0, 1., r / 6.), uShadowOn * e.x * e.y); }
vec3 light(vec3 alb, vec3 n, float sh, float ao){ float d = max(dot(n, uSun), 0.); vec3 amb = mix(uGnd, uSky, n.y * .5 + .5) * ao; return alb * (uSunC * d * sh + amb); }
vec3 fogged(vec3 c, vec3 w){ float d = distance(w, uCam); float f = 1. - exp(-pow(max(d - uZoom * 1.25, 0.) / (uZoom * 3.2 + 60.), 1.6)); vec2 e = min(w.xz, uMap - w.xz); float ed = smoothstep(26., -6., min(e.x, e.y) + (vnoise(w.xz * .09) - .5) * 16.); return mix(c, uFogC, clamp(max(f * .85, ed), 0., 1.)); }
`;
export const IDS = /* glsl */`
uniform sampler2D tId, tLut; uniform float uIdK;
void dec(vec4 t, out int a, out int b, out float d){ ivec4 v = ivec4(t * 255. + .5); a = v.r | (v.b & 3) << 8; b = v.g | (v.b >> 2 & 3) << 8; d = float(v.a) / 32. / uIdK; }
vec4 lut(int id, int row){ return texelFetch(tLut, ivec2(id, row), 0); }
// по четырём отсчётам восстанавливает гладкое расстояние со знаком: >0 — внутри pa, <0 — уже в pb
void provAt(vec2 uv, out int pa, out int pb, out float sd){ ivec2 sz = textureSize(tId, 0); vec2 p = uv * vec2(sz) - .5, f = fract(p); ivec2 i = ivec2(floor(p)), m = sz - 1; int a[4]; int b[4]; float d[4]; for (int k = 0; k < 4; k++) dec(texelFetch(tId, clamp(i + ivec2(k & 1, k >> 1), ivec2(0), m), 0), a[k], b[k], d[k]); int r = (f.x > .5 ? 1 : 0) + (f.y > .5 ? 2 : 0); pa = a[r]; pb = b[r]; if (pb == 0) for (int k = 0; k < 4; k++) if (a[k] != pa) pb = a[k]; float s[4]; for (int k = 0; k < 4; k++) s[k] = a[k] == pa ? d[k] : -d[k]; sd = mix(mix(s[0], s[1], f.x), mix(s[2], s[3], f.x), f.y) * uIdK; }
`;
