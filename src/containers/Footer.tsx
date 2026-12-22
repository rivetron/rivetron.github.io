import { Headline } from "@/components/animated/Headline";
import { Arrow } from "@/components/icons/Arrow";
import { Brand } from "@/containers/Brand";
import { DATA } from "@/data/data";

// The closing band: inverted ground, one big line, the next step, then the brand
export function Footer() {
	return (
		<footer className="inv bg-background text-foreground">
			<div className="page pt-[clamp(4rem,10vw,8rem)]">
				<div className="kicker label">
					<span>Next step</span>
					<span>Open source</span>
				</div>

				<Headline
					text="Every great project starts with *a single layer.*"
					className="mt-[clamp(1rem,3vw,2.75rem)] text-[clamp(2.75rem,8.5vw,7.5rem)]"
				/>

				<div className="mt-[clamp(2rem,5vw,4rem)] grid items-end gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
					<div data-reveal>
						<p className="max-w-[48ch] text-muted-foreground">
							No gatekeeping, no barriers — just meaningful open-source contributions.
						</p>
						<a href={DATA.github} target="_blank" rel="noopener noreferrer" className="pill mt-7">
							View on GitHub
							<span className="disc">
								<Arrow />
							</span>
						</a>
					</div>
					<a href="#top" aria-label="Back to top" className="circle lg" data-reveal>
						<Arrow direction="up" />
					</a>
				</div>

				<div className="mt-[clamp(3.5rem,8vw,6rem)] flex flex-wrap items-center justify-between gap-6 border-t border-border py-8">
					<Brand />
					<p className="label">
						© {new Date().getFullYear()} Rivetron · {DATA.subtitle}
					</p>
				</div>
			</div>
		</footer>
	);
}
