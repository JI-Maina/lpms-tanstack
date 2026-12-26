import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "#/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from "#/components/ui/sheet";
import { cn } from "#/lib/utils";
import { navigation } from "./constants";
import SigninButton from "./signin-button";

type HeaderProps = {
	links?: { name: string; href: string }[];
	ctaHref?: string;
	ctaLabel?: string;
	activeHref?: string;
};

export default function Header({
	links = navigation,
	ctaHref = "#beta",
	ctaLabel = "Apply Now →",
	activeHref,
}: HeaderProps) {
	const [mobileNav, setMobileNav] = useState(false);
	const [scrolled, setScrolled] = useState(false);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 30);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	return (
		<header
			className={cn(
				"sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-md transition-shadow",
				scrolled && "bg-background/95 shadow-lg shadow-black/40",
			)}
		>
			<div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-4 px-6 py-3.5">
				<Link
					to="/"
					className="text-[1.7rem] font-extrabold tracking-tight text-foreground"
				>
					LP<span className="text-primary">MS</span>
				</Link>

				<Sheet open={mobileNav} onOpenChange={setMobileNav}>
					<SheetTrigger asChild>
						<Button
							variant="ghost"
							size="icon"
							className="md:hidden"
							aria-label="Open menu"
						>
							<Menu className="size-6" />
						</Button>
					</SheetTrigger>
					<SheetContent side="left" className="landing dark bg-card">
						<SheetHeader>
							<SheetTitle>
								LP<span className="text-primary">MS</span>
							</SheetTitle>
						</SheetHeader>
						<nav className="flex flex-1 flex-col items-center justify-center gap-6 px-4">
							{links.map((item) => (
								<a
									key={item.name}
									href={item.href}
									onClick={() => setMobileNav(false)}
									className="text-xl font-medium text-foreground hover:text-primary"
								>
									{item.name}
								</a>
							))}
							<Button
								asChild
								className="rounded-full shadow-[0_0_20px_rgba(39,174,96,0.25)]"
							>
								<a href={ctaHref} onClick={() => setMobileNav(false)}>
									{ctaLabel}
								</a>
							</Button>
							<SigninButton />
						</nav>
					</SheetContent>
				</Sheet>

				<nav className="hidden items-center gap-8 md:flex">
					<ul className="flex items-center gap-8">
						{links.map((item) => (
							<li key={item.name}>
								<a
									href={item.href}
									className={cn(
										"relative text-[0.95rem] font-medium text-muted-foreground transition-colors hover:text-foreground",
										"after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:bg-primary after:transition-all hover:after:w-full",
										activeHref === item.href && "text-foreground",
									)}
								>
									{item.name}
								</a>
							</li>
						))}
					</ul>

					<Button
						asChild
						variant="outline"
						size="sm"
						className="rounded-full border-2 border-primary px-5 font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
					>
						<a href={ctaHref}>{ctaLabel}</a>
					</Button>

					<SigninButton />
				</nav>
			</div>
		</header>
	);
}
