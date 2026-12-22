"use client";

import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/icons/Arrow";
import { GitHubIcon } from "@/components/icons/Icons";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Brand } from "@/containers/Brand";
import { DATA } from "@/data/data";

const LINKS = [
	{ href: "#contribute", label: "Contribute" },
	{ href: "#projects", label: "Projects" },
];

// Tucks away while scrolling down, comes back on the way up
export function Nav() {
	const [scrolled, setScrolled] = useState(false);
	const [hidden, setHidden] = useState(false);
	const last = useRef(0);

	useEffect(() => {
		const onScroll = () => {
			const y = window.scrollY;
			setScrolled(y > 8);
			if (y > 160 && y > last.current + 2) setHidden(true);
			else if (y < last.current - 2) setHidden(false);
			last.current = y;
		};
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	return (
		<header
			className={`fixed inset-x-0 top-0 z-30 border-b transition-[translate,background-color,border-color] duration-500 ease-out-expo focus-within:translate-y-0 ${
				hidden ? "-translate-y-[110%]" : ""
			} ${
				scrolled
					? "border-border/70 bg-background/80 backdrop-blur-xl"
					: "border-transparent bg-transparent"
			}`}
		>
			<nav
				aria-label="Main"
				className="page grid grid-cols-[1fr_auto] items-center gap-3 py-3.5 md:grid-cols-[1fr_auto_1fr]"
			>
				<Brand />

				<ul className="hidden items-center gap-0.5 rounded-full border border-border bg-card/70 p-1 backdrop-blur md:flex">
					{LINKS.map((link) => (
						<li key={link.href}>
							<a
								href={link.href}
								className="block rounded-full px-3.5 py-2 text-[0.8125rem] text-muted-foreground transition-colors duration-300 hover:text-foreground"
							>
								{link.label}
							</a>
						</li>
					))}
				</ul>

				<div className="flex items-center gap-2 justify-self-end">
					<ThemeToggle />
					<a
						href={DATA.github}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="GitHub"
						className="circle size-10! md:hidden"
					>
						<GitHubIcon aria-hidden="true" className="size-4" />
					</a>
					<a
						href={DATA.github}
						target="_blank"
						rel="noopener noreferrer"
						className="pill hidden md:inline-flex"
					>
						GitHub
						<span className="disc">
							<Arrow />
						</span>
					</a>
				</div>
			</nav>
		</header>
	);
}
