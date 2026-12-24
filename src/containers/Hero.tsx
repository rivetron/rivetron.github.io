"use client";

import { useEffect, useRef } from "react";
import { Headline } from "@/components/animated/Headline";
import { RivetStack, type RivetStackHandle } from "@/components/animated/RivetStack";
import { Strata, type StrataHandle } from "@/components/animated/Strata";
import { Arrow } from "@/components/icons/Arrow";
import { DATA } from "@/data/data";

// "Build deeper" on the surface, "Impact stronger" at the bottom, and the riveted stack standing
// in the ground between them. Driving the rivets shakes the layers.
export function Hero() {
	const section = useRef<HTMLElement>(null);
	const surface = useRef<HTMLSpanElement>(null);
	const depth = useRef<HTMLSpanElement>(null);
	const stackBox = useRef<HTMLDivElement>(null);
	const stack = useRef<RivetStackHandle>(null);
	const strata = useRef<StrataHandle>(null);

	// A pointer shortcut only: the stack itself is the button for keyboards and screen readers
	useEffect(() => {
		const el = section.current;
		if (!el) return;
		const onClick = (event: MouseEvent) => {
			if (!(event.target as Element).closest("a, button")) stack.current?.rivet();
		};
		el.addEventListener("click", onClick);
		return () => el.removeEventListener("click", onClick);
	}, []);

	return (
		// The gradient stands in for the canvas until it draws, and without JavaScript
		<section
			ref={section}
			className="relative cursor-pointer overflow-hidden bg-linear-to-b from-background from-28% via-ember via-40% to-foreground to-52%"
		>
			<Strata ref={strata} top={surface} bottom={depth} origin={stackBox} />

			<div className="page relative pt-[clamp(7rem,12vw,10rem)] pb-[clamp(2rem,4vw,3rem)]">
				<p className="label">{DATA.subtitle} · Riveted together</p>
				<h1 className="mt-5 text-[clamp(3.2rem,11vw,9rem)]">
					<span ref={surface} className="block">
						<Headline as="span" text="Build deeper." immediate className="block" />
					</span>
					<span
						ref={depth}
						className="inv mt-[26rem] block text-[0.8em] [--emphasis:var(--foreground)] md:mt-[clamp(9rem,21vw,17rem)]"
					>
						<Headline as="span" text="*Impact stronger.*" immediate className="block" />
					</span>
				</h1>

				<div className="inv text-foreground">
					<p className="lead mt-5 max-w-[24em] opacity-85 md:max-w-[18em]">
						Rivetron crafts open-source tools and systems built to hold — every layer riveted into
						place for developers and businesses.
					</p>
					<div className="mt-7 flex flex-wrap gap-3">
						<a href="#projects" className="pill">
							Explore projects
							<span className="disc">
								<Arrow direction="down" />
							</span>
						</a>
						<a href="#contribute" className="pill ghost">
							Contribute
							<span className="disc">
								<Arrow direction="down" />
							</span>
						</a>
					</div>
					<p className="label mt-7">Click to drive the rivets</p>
				</div>

				<div
					ref={stackBox}
					className="absolute top-[calc(9.4rem+max(2.9rem,9.9vw))] left-1/2 w-[23.5rem] max-w-full -translate-x-1/2 md:top-auto md:right-[clamp(0rem,2.5vw,2.5rem)] md:bottom-[clamp(2rem,7vw,6rem)] md:left-auto md:w-[clamp(19rem,45vw,36rem)] md:translate-x-0"
				>
					<RivetStack
						ref={stack}
						onHit={() => strata.current?.strike()}
						className="block w-full rounded-card"
					/>
				</div>
			</div>
		</section>
	);
}
