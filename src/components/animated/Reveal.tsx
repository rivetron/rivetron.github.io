"use client";

import { useEffect } from "react";

// Reveals [data-reveal] blocks as they scroll in. The html.js class (set inline in the
// layout) gates the hidden state, so the page reads fine without JavaScript.
export function Reveal() {
	useEffect(() => {
		const els = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])")];
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			for (const el of els) el.dataset.in = "";
			return;
		}
		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					(entry.target as HTMLElement).dataset.in = "";
					io.unobserve(entry.target);
				}
			},
			{ rootMargin: "0px 0px -8% 0px" }
		);
		for (const el of els) io.observe(el);
		return () => io.disconnect();
	}, []);

	return null;
}
