import { GitHubIcon } from "@/components/icons/Icons";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { Brand } from "@/containers/Brand";
import { DATA } from "@/data/data";

// The brand and two controls sit on the page and scroll away with it
export function Header() {
	return (
		<header className="absolute inset-x-0 top-0 z-30">
			<div className="page flex items-center justify-between py-5">
				<Brand />
				<div className="flex items-center gap-2">
					<ThemeToggle />
					<a
						href={DATA.github}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="GitHub"
						className="circle size-10!"
					>
						<GitHubIcon aria-hidden="true" className="size-4" />
					</a>
				</div>
			</div>
		</header>
	);
}
