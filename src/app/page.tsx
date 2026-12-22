import { Headline } from "@/components/animated/Headline";
import { MechanicalKeys } from "@/components/animated/MechanicalKeys";
import { Arrow } from "@/components/icons/Arrow";
import { BookIcon, CodeIcon, GlobeIcon, ToolsIcon } from "@/components/icons/Icons";
import { DATA } from "@/data/data";

const ROLES = [
	{
		badge: "Open Source",
		title: "Contributors",
		desc: "Join our community of developers building impactful tools. Contribute code, documentation, or ideas to projects that enhance productivity worldwide.",
	},
	{
		badge: "Leadership",
		title: "Maintainers",
		desc: "Take ownership of projects and help guide their development. Lead initiatives, mentor contributors, and shape the future of our ecosystem.",
	},
	{
		badge: "Community",
		title: "Community Builders",
		desc: "Help grow our community by creating content, organizing events, and connecting developers. Share knowledge across our ecosystem.",
	},
	{
		badge: "Documentation",
		title: "Technical Writers",
		desc: "Craft comprehensive guides and documentation that help developers understand and use our tools. Make complex concepts accessible to everyone.",
	},
];

const FEATURES = [
	{
		Icon: CodeIcon,
		title: "Open Source",
		desc: "Fully transparent, open, and community-auditable by default",
	},
	{
		Icon: ToolsIcon,
		title: "Developer Tools",
		desc: "Utilities built to eliminate friction in every workflow",
	},
	{
		Icon: GlobeIcon,
		title: "Community Driven",
		desc: "Every contributor shapes the direction of the project",
	},
	{
		Icon: BookIcon,
		title: "Documentation",
		desc: "Guides that make complex ideas accessible to everyone",
	},
];

const TICKER = [
	"100% Open Source",
	"Community Driven",
	"Developer First",
	"Zero Barriers",
	"Build Deeper",
	"Impact Stronger",
];

const STATS = [
	{ value: "100%", label: "Open Source" },
	{ value: "∞", label: "Layers Deep" },
	{ value: "0", label: "Barriers" },
];

const RIVETS = ["top-4 left-4", "top-4 right-4", "bottom-4 left-4", "bottom-4 right-4"];

function SectionHead({ kicker, aside, title }: { kicker: string; aside: string; title: string }) {
	return (
		<>
			<div data-reveal className="kicker label">
				<span>{kicker}</span>
				<span>{aside}</span>
			</div>
			<Headline
				text={title}
				className="mt-[clamp(1rem,2.8vw,2.25rem)] text-[clamp(2.5rem,7vw,6rem)]"
			/>
		</>
	);
}

export default function Home() {
	return (
		<>
			{/* ── Hero: the line, then the keypad on a riveted plate ── */}
			<section className="page pt-[clamp(7rem,12vw,10rem)]">
				<p className="label text-center">{DATA.subtitle} · Riveted together</p>
				<Headline
					as="h1"
					text="Build deeper. *Impact stronger.*"
					immediate
					className="mx-auto mt-[clamp(1.25rem,3.5vw,2.75rem)] max-w-[13ch] text-center text-[clamp(3rem,11vw,10rem)]"
				/>
				<p className="lead mx-auto mt-[clamp(1.5rem,3.5vw,2.5rem)] max-w-[30em] text-center text-muted-foreground">
					Rivetron crafts open-source tools and systems built to hold — every layer riveted into
					place for developers and businesses.
				</p>
				<div className="mt-9 flex flex-wrap justify-center gap-3">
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

				<div className="fig mt-[clamp(2.5rem,6vw,4.5rem)] px-6 py-[clamp(3rem,6vw,5rem)]">
					{RIVETS.map((position) => (
						<span key={position} aria-hidden="true" className={`rivet ${position}`} />
					))}
					<MechanicalKeys />
				</div>

				<dl data-reveal className="mt-3 grid grid-cols-3 gap-3">
					{STATS.map((stat) => (
						<div
							key={stat.label}
							className="flex flex-col-reverse justify-end gap-2 rounded-card bg-card p-4 sm:p-6"
						>
							<dt className="label">{stat.label}</dt>
							<dd className="display text-[clamp(1.75rem,6vw,5rem)]">{stat.value}</dd>
						</div>
					))}
				</dl>
			</section>

			<div className="ticker mt-[clamp(3rem,7vw,6rem)]">
				{[false, true].map((copy) => (
					<ul key={String(copy)} aria-hidden={copy || undefined}>
						{TICKER.map((item) => (
							<li key={item}>{item}</li>
						))}
					</ul>
				))}
			</div>

			{/* ── Roles ── */}
			<section id="contribute" className="page scroll-mt-16 py-[clamp(4rem,9vw,8rem)]">
				<SectionHead kicker="01 / Community" aside="Four ways in" title="Join the *movement.*" />
				<ul data-reveal className="mt-[clamp(1.75rem,4vw,2.75rem)] border-t border-border">
					{ROLES.map((role) => (
						<li key={role.title}>
							<a
								href={DATA.github}
								target="_blank"
								rel="noopener noreferrer"
								className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-[clamp(1rem,3vw,2.5rem)] gap-y-3 border-b border-border py-[clamp(1.25rem,2.6vw,2rem)] lg:grid-cols-[8rem_minmax(0,1fr)_minmax(0,1.1fr)_auto]"
							>
								<span className="label col-span-2 lg:col-span-1">{role.badge}</span>
								<h3 className="font-display text-[clamp(1.6rem,3.2vw,2.5rem)] leading-none font-extrabold tracking-[-0.06em] transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5">
									{role.title}
								</h3>
								<p className="col-span-2 row-start-3 max-w-[58ch] text-sm leading-relaxed text-muted-foreground lg:col-span-1 lg:row-start-auto">
									{role.desc}
								</p>
								<span className="circle follow">
									<Arrow />
								</span>
							</a>
						</li>
					))}
				</ul>
			</section>

			{/* ── What we build ── */}
			<section id="projects" className="page scroll-mt-16 pb-[clamp(4rem,9vw,8rem)]">
				<SectionHead
					kicker="02 / What we build"
					aside="Tools · systems"
					title="Technology with depth, *one layer at a time.*"
				/>
				<div className="mt-[clamp(1.75rem,4vw,2.75rem)] grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
					<div data-reveal className="fig">
						<p className="label border-b border-border px-5 py-3">rivetron.sh</p>
						<pre className="overflow-x-auto p-5 font-mono text-sm leading-7">
							<code>{"while {\n    build()\n}\ncreate(layers)\n$ "}</code>
							<span aria-hidden="true" className="caret" />
						</pre>
					</div>
					<ul data-reveal className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
						{FEATURES.map(({ Icon, title, desc }) => (
							<li key={title} className="border-t border-foreground pt-4">
								<Icon aria-hidden="true" className="size-5" />
								<h3 className="mt-4 font-display text-[1.4rem] font-extrabold tracking-[-0.04em]">
									{title}
								</h3>
								<p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{desc}</p>
							</li>
						))}
					</ul>
				</div>
				<a
					href={DATA.repositories}
					target="_blank"
					rel="noopener noreferrer"
					className="pill mt-10"
				>
					Browse repositories
					<span className="disc">
						<Arrow />
					</span>
				</a>
			</section>
		</>
	);
}
