"use client";

import { type RefObject, useEffect, useImperativeHandle, useRef } from "react";
import { LOGO_MARK } from "@/components/icons/logoMark";

export type RivetStackHandle = { rivet: () => void };

type Props = {
	ref?: RefObject<RivetStackHandle | null>;
	/** Called when the rivet heads land */
	onHit?: () => void;
	className?: string;
};

type Point = [number, number];

/* ─── geometry: an isometric plate, in the units of the SVG's viewBox ─── */
const SIZE = 270;
const THICK = 26;
const COS = 0.866;
const CENTER_X = 300;
const FLOOR_Y = 330;
const OPEN_GAP = 50;
const OPEN_HEAD = 46;

const project = (x: number, y: number, z = 0): Point => [
	CENTER_X + (x - y) * COS,
	FLOOR_Y + (x + y) * 0.5 - z,
];
// Fixed precision, so the server and every browser print the same markup
const join = (points: Point[]) =>
	points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");

function roundedSquare(inset: number, radius: number): Point[] {
	const near = inset + radius;
	const far = SIZE - inset - radius;
	const corners: Point[] = [
		[far, far],
		[near, far],
		[near, near],
		[far, near],
	];
	return corners.flatMap(([cx, cy], corner) =>
		Array.from({ length: 11 }, (_, i): Point => {
			const angle = ((corner + i / 10) * Math.PI) / 2;
			return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
		})
	);
}

// The visible wall: the front edge between the plate's rightmost and leftmost points, extruded down
function wallPath(outline: Point[]) {
	const top = outline.map(([x, y]) => project(x, y, THICK));
	const xs = top.map(([x]) => x);
	const left = xs.indexOf(Math.min(...xs));
	const front: Point[] = [];
	for (let i = xs.indexOf(Math.max(...xs)); ; i = (i + 1) % top.length) {
		front.push(top[i]);
		if (i === left) break;
	}
	const base = front.map(([x, y]): Point => [x, y + THICK]).reverse();
	return `M${join([...front, ...base])}Z`;
}

const OUTLINE = roundedSquare(0, 26);
const WALL = wallPath(OUTLINE);
const TOP = `M${join(OUTLINE.map(([x, y]) => project(x, y, THICK)))}Z`;
const GROOVE = `M${join(roundedSquare(9, 19).map(([x, y]) => project(x, y, THICK)))}Z`;
const [PLANE_X, PLANE_Y] = project(0, 0, THICK);
const PLANE = `matrix(${COS} 0.5 ${-COS} 0.5 ${PLANE_X.toFixed(1)} ${PLANE_Y.toFixed(1)})`;
const [LABEL_X, LABEL_Y] = project(34, SIZE, THICK / 2);
const LABEL = `matrix(${COS} 0.5 0 1 ${LABEL_X.toFixed(1)} ${(LABEL_Y + 4.5).toFixed(1)})`;

const CORNERS: Point[] = [
	[30, 30],
	[SIZE - 30, 30],
	[30, SIZE - 30],
	[SIZE - 30, SIZE - 30],
];
const RIVETS = CORNERS.map(([x, y]) => project(x, y));

// A pin standing on its hole: straight sides, and a rounded foot where it enters the plate
const PIN = 7;
const pinPath = (x: number, top: number, bottom: number) =>
	`M${(x - PIN).toFixed(1)} ${top.toFixed(1)}V${bottom.toFixed(1)}a${PIN} ${PIN * 0.577} 0 0 0 ${PIN * 2} 0V${top.toFixed(1)}z`;

/* ─── the four plates, bottom first ─── */
const range = (count: number) => Array.from({ length: count }, (_, i) => i);

const LAYERS = [
	{
		name: "Open source",
		left: "#2a170e",
		right: "#4a2d1e",
		top: "#5b3a28",
		mark: "#d9b08c",
		text: "#ffe9d2",
		// Covered by the plate above
		face: null,
	},
	{
		name: "Developer tools",
		left: "#8a4a17",
		right: "#b5631f",
		top: "#ca752b",
		mark: "#341e13",
		text: "#ffe9d2",
		// Circuit traces
		face: range(7).map((i) => {
			const x = 62 + i * 22;
			const end = SIZE - 48 - i * 4;
			return (
				<g key={x}>
					<path
						d={`M${x} 24V${70 + i * 13}H${SIZE - 24}M${x} ${SIZE - 24}V${end + 8}`}
						fill="none"
						stroke="#341e13"
						strokeOpacity={0.55}
						strokeWidth={2}
					/>
					<rect x={x - 4} y={end} width={8} height={8} fill="#341e13" />
				</g>
			);
		}),
	},
	{
		name: "Documentation",
		left: "#b9a98f",
		right: "#d5c8b1",
		top: "#e9dfcd",
		mark: "#341e13",
		text: "#341e13",
		// Lines of text with a ruler down the margin
		face: range(13).map((i) => (
			<g key={i} fill="#341e13">
				<rect x={56} y={30 + i * 17} width={[158, 120, 146, 80][i % 4]} height={4} opacity={0.45} />
				<rect x={26} y={52 + i * 13} width={i % 5 ? 6 : 11} height={1.6} opacity={0.6} />
			</g>
		)),
	},
	{
		name: "Community",
		left: "#24130b",
		right: "#3c2417",
		top: "#4a2c1c",
		mark: "#e8a260",
		text: "#ffe9d2",
		face: <path d={LOGO_MARK} transform="translate(35 35)" fill="#ca752b" />,
	},
];

// A domed rivet head on its flange, seen from the plates' angle, with its seat at 0,0
function RivetHead() {
	return (
		<>
			<path data-part="neck" d="M-7 6v15a7 4 0 0 0 14 0V6z" fill="url(#stack-neck)" />
			<path d="M-20 -4v4a20 11.5 0 0 0 40 0v-4z" fill="url(#stack-flange)" />
			<ellipse cy={-4} rx={20} ry={11.5} fill="url(#stack-rim)" />
			<ellipse cy={-4} rx={19.5} ry={11} fill="none" stroke="#ffd9ae" strokeOpacity={0.45} />
			<ellipse cy={-4} rx={17} ry={9.8} fill="#4a2409" opacity={0.55} />
			<path d="M-16 -5a16 9.2 0 0 0 32 0a16 14 0 0 0 -32 0z" fill="url(#stack-dome)" />
			<ellipse
				cx={-5.5}
				cy={-12}
				rx={5}
				ry={2.8}
				transform="rotate(-24 -5.5 -12)"
				fill="url(#stack-shine)"
			/>
		</>
	);
}

// Four plates that slide on their rivets: they float apart, and a click slams them together
export function RivetStack({ ref, onHit, className = "" }: Props) {
	const svgRef = useRef<SVGSVGElement>(null);
	const rivet = useRef(() => {});
	const hit = useRef(onHit);

	useEffect(() => {
		hit.current = onHit;
	}, [onHit]);

	useImperativeHandle(ref, () => ({ rivet: () => rivet.current() }));

	useEffect(() => {
		const svg = svgRef.current;
		if (!svg) return;
		const all = (part: string) => [...svg.querySelectorAll<SVGElement>(`[data-part="${part}"]`)];
		const plates = all("plate");
		const shanks = all("shank");
		const heads = all("head");
		const necks = all("neck");
		const casts = all("cast");
		const rings = all("ring");
		const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

		let open = true;
		let gap = OPEN_GAP;
		let gapSpeed = 0;
		let head = OPEN_HEAD;
		let headSpeed = 0;
		let landed = Number.NEGATIVE_INFINITY;
		let hovered = -1;
		const lift = [0, 0, 0, 0];

		const draw = (now: number) => {
			const z = plates.map((_, i) => i * (THICK + gap) + lift[i]);
			const seat = z[3] + THICK;
			plates.forEach((plate, i) => {
				plate.setAttribute("transform", `translate(0 ${-z[i]})`);
			});
			shanks.forEach((shank, i) => {
				const layer = Math.floor(i / 4);
				const from = z[layer] + THICK;
				const to = layer < 3 ? z[layer + 1] : from + head;
				const [x, y] = RIVETS[i % 4];
				shank.setAttribute("d", pinPath(x, y - Math.max(from, to), y - from));
			});
			heads.forEach((cap, i) => {
				const [x, y] = RIVETS[i];
				cap.setAttribute("transform", `translate(${x.toFixed(1)} ${(y - seat - head).toFixed(2)})`);
			});
			// The head's shadow tightens and darkens on the plate as it comes down
			const raised = Math.min(1, head / OPEN_HEAD);
			for (const neck of necks) neck.setAttribute("opacity", raised.toFixed(2));
			casts.forEach((cast, i) => {
				const [x, y] = RIVETS[i];
				cast.setAttribute("cx", (x + 3 + raised * 9).toFixed(1));
				cast.setAttribute("cy", (y - THICK + 2 + raised * 5).toFixed(1));
				cast.setAttribute("opacity", (0.95 - raised * 0.5).toFixed(2));
			});
			const age = (now - landed) / 550;
			rings.forEach((ring, i) => {
				const radius = 16 + Math.min(age, 1) * 46;
				ring.setAttribute("opacity", String(Math.max(0, 1 - age)));
				if (age > 1) return;
				ring.setAttribute("cy", String(RIVETS[i][1] - seat));
				ring.setAttribute("rx", String(radius));
				ring.setAttribute("ry", String(radius * 0.577));
			});
		};

		let reopen: ReturnType<typeof setTimeout>;
		rivet.current = () => {
			if (still) {
				open = !open;
				gap = open ? OPEN_GAP : 0;
				head = open ? OPEN_HEAD : 0;
				draw(performance.now());
				return;
			}
			open = false;
			clearTimeout(reopen);
			reopen = setTimeout(() => {
				open = true;
			}, 1500);
		};

		// Damped springs: loose on the way up, stiff on the way down
		const step = (now: number, dt: number) => {
			gapSpeed +=
				(((open ? OPEN_GAP : 0) - gap) * (open ? 70 : 420) - gapSpeed * (open ? 11 : 30)) * dt;
			gap = Math.max(0, gap + gapSpeed * dt);
			headSpeed +=
				(((open ? OPEN_HEAD : 0) - head) * (open ? 60 : 520) - headSpeed * (open ? 10 : 30)) * dt;
			head += headSpeed * dt;
			if (head <= 0) {
				if (headSpeed < -60) {
					landed = now;
					hit.current?.();
				}
				head = 0;
				headSpeed = 0;
			}
			for (let i = 0; i < lift.length; i++) {
				const target = open ? Math.sin(now / 1100 + i * 0.8) * 2.2 + (hovered === i ? 9 : 0) : 0;
				lift[i] += (target - lift[i]) * Math.min(1, dt * 9);
			}
		};

		let frame = 0;
		let last = 0;
		const loop = (now: number) => {
			frame = requestAnimationFrame(loop);
			step(now, Math.min(0.032, (now - last) / 1000));
			last = now;
			draw(now);
		};

		const onOver = (event: PointerEvent) => {
			const plate = (event.target as Element).closest<SVGElement>('[data-part="plate"]');
			hovered = plate ? plates.indexOf(plate) : -1;
		};
		const onLeave = () => {
			hovered = -1;
		};
		svg.addEventListener("pointerover", onOver);
		svg.addEventListener("pointerleave", onLeave);

		draw(performance.now());
		let intro: ReturnType<typeof setTimeout>;
		const visible = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(frame);
			if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop);
		});
		visible.observe(svg);
		if (!still) intro = setTimeout(() => rivet.current(), 1600);

		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(reopen);
			clearTimeout(intro);
			visible.disconnect();
			svg.removeEventListener("pointerover", onOver);
			svg.removeEventListener("pointerleave", onLeave);
		};
	}, []);

	return (
		<button
			type="button"
			aria-label="Rivet the layers together"
			onClick={() => rivet.current()}
			className={className}
		>
			<svg ref={svgRef} viewBox="0 0 600 640" aria-hidden="true" className="block h-auto w-full">
				<defs>
					{LAYERS.map((layer, i) => (
						<linearGradient key={layer.name} id={`stack-wall-${i}`}>
							<stop offset="0.44" stopColor={layer.left} />
							<stop offset="0.56" stopColor={layer.right} />
						</linearGradient>
					))}
					<radialGradient id="stack-dome" cx="0.36" cy="0.3" r="0.72">
						<stop offset="0" stopColor="#ffd3a1" />
						<stop offset="0.22" stopColor="#f0a45c" />
						<stop offset="0.55" stopColor="#ca752b" />
						<stop offset="0.85" stopColor="#8a4a17" />
						<stop offset="1" stopColor="#6a3510" />
					</radialGradient>
					<linearGradient id="stack-flange">
						<stop offset="0" stopColor="#6a3510" />
						<stop offset="0.3" stopColor="#c9742b" />
						<stop offset="0.6" stopColor="#8a4a17" />
						<stop offset="1" stopColor="#4a2409" />
					</linearGradient>
					<linearGradient id="stack-rim" x2="1" y2="0.6">
						<stop offset="0" stopColor="#f2ad69" />
						<stop offset="0.5" stopColor="#ca752b" />
						<stop offset="1" stopColor="#8a4a17" />
					</linearGradient>
					<radialGradient id="stack-shine">
						<stop offset="0" stopColor="#fff" stopOpacity="0.9" />
						<stop offset="0.5" stopColor="#fff3e2" stopOpacity="0.5" />
						<stop offset="1" stopColor="#fff3e2" stopOpacity="0" />
					</radialGradient>
					<linearGradient id="stack-shank">
						<stop offset="0" stopColor="#5f300f" />
						<stop offset="0.28" stopColor="#f0ac6c" />
						<stop offset="0.55" stopColor="#ca752b" />
						<stop offset="1" stopColor="#5f300f" />
					</linearGradient>
					<linearGradient id="stack-neck" x2="0" y2="1">
						<stop offset="0" stopColor="#2a1206" stopOpacity="0.75" />
						<stop offset="1" stopColor="#2a1206" stopOpacity="0" />
					</linearGradient>
					<radialGradient id="stack-cast">
						<stop offset="0" stopColor="#120803" stopOpacity="0.8" />
						<stop offset="0.55" stopColor="#120803" stopOpacity="0.5" />
						<stop offset="1" stopColor="#120803" stopOpacity="0" />
					</radialGradient>{" "}
					<radialGradient id="stack-shadow">
						<stop offset="0" stopColor="#1a0d06" stopOpacity="0.34" />
						<stop offset="0.6" stopColor="#1a0d06" stopOpacity="0.2" />
						<stop offset="1" stopColor="#1a0d06" stopOpacity="0" />
					</radialGradient>
				</defs>
				<ellipse cx={CENTER_X} cy={480} rx={275} ry={150} fill="url(#stack-shadow)" />

				{/* Bottom up, each plate followed by the shanks standing on it, so nearer parts cover */}
				{LAYERS.map((layer, i) => {
					const z = i * (THICK + OPEN_GAP);
					const rise = i < 3 ? OPEN_GAP : OPEN_HEAD;
					return (
						<g key={layer.name}>
							<g data-part="plate" transform={`translate(0 ${-z})`}>
								<path d={WALL} fill={`url(#stack-wall-${i})`} />
								<path
									d={TOP}
									fill={layer.top}
									stroke="#fff"
									strokeOpacity={0.25}
									strokeWidth={1.2}
								/>
								<path d={GROOVE} fill="none" stroke={layer.mark} strokeOpacity={0.35} />
								<g transform={PLANE}>
									{layer.face}
									{CORNERS.map(([x, y]) => (
										<g key={`${x}-${y}`}>
											<circle cx={x} cy={y} r={12} fill={layer.left} />
											<circle
												cx={x}
												cy={y}
												r={12}
												fill="none"
												stroke={layer.mark}
												strokeOpacity={0.6}
											/>
											<circle cx={x} cy={y} r={8.5} fill="#140a05" />
										</g>
									))}
								</g>
								{i === 3 &&
									RIVETS.map(([x, y]) => (
										<ellipse
											key={`${x}-${y}`}
											data-part="cast"
											cx={(x + 12).toFixed(1)}
											cy={y - THICK + 7}
											rx={25}
											ry={14.4}
											fill="url(#stack-cast)"
											opacity={0.45}
										/>
									))}
								<text
									transform={LABEL}
									fill={layer.text}
									className="font-pixel text-[13px] tracking-[0.06em] uppercase"
								>
									{`0${i + 1} ${layer.name}`}
								</text>
							</g>
							{RIVETS.map(([x, y]) => (
								<path
									key={`${x}-${y}`}
									data-part="shank"
									d={pinPath(x, y - z - THICK - rise, y - z - THICK)}
									fill="url(#stack-shank)"
								/>
							))}
						</g>
					);
				})}
				{RIVETS.map(([x, y]) => (
					<g
						key={`${x}-${y}`}
						data-part="head"
						transform={`translate(${x.toFixed(1)} ${y - (3 * (THICK + OPEN_GAP) + THICK + OPEN_HEAD)})`}
					>
						<RivetHead />
					</g>
				))}
				{RIVETS.map(([x, y]) => (
					<ellipse
						key={`${x}-${y}`}
						data-part="ring"
						cx={x.toFixed(1)}
						cy={y}
						fill="none"
						stroke="#ca752b"
						strokeWidth={2}
						opacity={0}
					/>
				))}
			</svg>
		</button>
	);
}
