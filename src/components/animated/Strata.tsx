"use client";

import { type RefObject, useEffect, useImperativeHandle, useRef } from "react";

export type StrataHandle = {
	/** Send a shockwave through the ground from the `origin` element */
	strike: () => void;
};

type Props = {
	ref?: RefObject<StrataHandle | null>;
	/** The layers start under this element... */
	top: RefObject<HTMLElement | null>;
	/** ...and reach the solid bottom colour above this one */
	bottom: RefObject<HTMLElement | null>;
	origin: RefObject<HTMLElement | null>;
};

type Rgb = [number, number, number];

// 8×8 Bayer matrix: the order in which pixels flip from one layer's colour to the next
const BAYER = [
	0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28,
	52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7,
	39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map((step) => (step + 0.5) / 64);

const FRAME_MS = 30;
const WAVE_SECONDS = 1.7;

const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => v + (b[i] - v) * t) as Rgb;

// Tokens are written as "28 65% 48%". Converted by hand rather than read back from a canvas:
// Firefox's fingerprinting protection returns altered pixels there.
function hslToRgb(token: string): Rgb {
	const [hue, saturation, lightness] = token.trim().split(/\s+/).map(Number.parseFloat);
	const l = lightness / 100;
	const chroma = (saturation / 100) * Math.min(l, 1 - l);
	const channel = (offset: number) => {
		const k = (offset + hue / 30) % 12;
		return Math.round(255 * (l - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
	};
	return [channel(0), channel(8), channel(4)];
}

// Five layers from the theme's paper, through ember, to its ink
function readPalette(el: HTMLElement): Rgb[] {
	const styles = getComputedStyle(el);
	const read = (token: string) => hslToRgb(styles.getPropertyValue(token));
	const paper = read("--background");
	const ember = read("--ember");
	const ink = read("--foreground");
	return [paper, mix(paper, ember, 0.45), ember, mix(ember, ink, 0.55), ink];
}

// Dithered pixel ground behind the hero. Fills its positioned parent.
export function Strata({ ref, top, bottom, origin }: Props) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const waves = useRef<number[]>([]);

	useImperativeHandle(ref, () => ({
		strike: () => waves.current.push(performance.now() / 1000),
	}));

	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;

		const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
		let palette = readPalette(canvas);
		let image = ctx.createImageData(1, 1);
		let startY = 0;
		let endY = 1;
		let originX = 0;
		let originY = 0;

		const draw = (seconds: number) => {
			const { width, height, data } = image;
			for (let x = 0; x < width; x++) {
				const drift =
					Math.sin(x * 0.045 + seconds * 0.35) * 3 +
					Math.sin(x * 0.11 - seconds * 0.22) * 1.6 +
					Math.sin(x * 0.017 + 1) * 4;
				for (let y = 0; y < height; y++) {
					let depth = (y + drift - startY) / (endY - startY);
					for (const start of waves.current) {
						const age = seconds - start;
						const distance = Math.hypot(x - originX, (y - originY) * 1.6);
						const crest = 1 - Math.abs(distance - age * 105) / 13;
						if (crest > 0) depth -= crest * (1 - age / WAVE_SECONDS) * 0.36;
					}
					const level = Math.min(4, Math.max(0, depth * 4));
					let layer = Math.floor(level);
					// Dither only the middle 40% of each step, so the layers keep solid bodies
					const blend = (level - layer - 0.3) / 0.4;
					if (layer < 4 && blend > BAYER[(y & 7) * 8 + (x & 7)]) layer++;
					const [r, g, b] = palette[layer];
					const i = (y * width + x) * 4;
					data[i] = r;
					data[i + 1] = g;
					data[i + 2] = b;
					data[i + 3] = 255;
				}
			}
			ctx.putImageData(image, 0, 0);
		};
		const redraw = () => draw(still ? 0 : performance.now() / 1000);

		const measure = () => {
			const box = canvas.getBoundingClientRect();
			if (!box.width || !top.current || !bottom.current || !origin.current) return;
			const pixel = box.width < 600 ? 4 : 6;
			canvas.width = Math.ceil(box.width / pixel);
			canvas.height = Math.ceil(box.height / pixel);
			image = ctx.createImageData(canvas.width, canvas.height);
			startY = (top.current.getBoundingClientRect().bottom - box.top) / pixel + 3;
			endY = (bottom.current.getBoundingClientRect().top - box.top) / pixel - 3;
			const from = origin.current.getBoundingClientRect();
			originX = (from.left + from.width / 2 - box.left) / pixel;
			originY = (from.top + from.height * 0.72 - box.top) / pixel;
			redraw();
		};

		const resize = new ResizeObserver(measure);
		resize.observe(canvas);
		document.fonts.ready.then(measure);

		// next-themes flips a class on <html>
		const theme = new MutationObserver(() => {
			palette = readPalette(canvas);
			redraw();
		});
		theme.observe(document.documentElement, { attributeFilter: ["class"] });

		let frame = 0;
		let last = 0;
		const loop = (now: number) => {
			frame = requestAnimationFrame(loop);
			if (now - last < FRAME_MS) return;
			last = now;
			waves.current = waves.current.filter((start) => now / 1000 - start < WAVE_SECONDS);
			draw(now / 1000);
		};
		const visible = new IntersectionObserver(([entry]) => {
			cancelAnimationFrame(frame);
			if (entry.isIntersecting && !still) frame = requestAnimationFrame(loop);
		});
		visible.observe(canvas);

		return () => {
			cancelAnimationFrame(frame);
			resize.disconnect();
			theme.disconnect();
			visible.disconnect();
		};
	}, [top, bottom, origin]);

	return (
		<canvas ref={canvasRef} className="absolute inset-0 size-full [image-rendering:pixelated]" />
	);
}
