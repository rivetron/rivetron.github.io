import Image from "next/image";
import { DATA } from "@/data/data";

export function Brand() {
	return (
		<a href="#top" className="group flex items-center gap-2.5 justify-self-start">
			<Image
				src="/logo.svg"
				alt=""
				width={36}
				height={36}
				className="size-9 transition-transform duration-500 ease-out-expo group-hover:-rotate-6"
			/>
			<span className="font-display text-[1.45rem] leading-none font-extrabold tracking-[-0.07em]">
				{DATA.name}
			</span>
		</a>
	);
}
