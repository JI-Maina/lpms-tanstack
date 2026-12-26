import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "#/components/ui/accordion";
import { Button } from "#/components/ui/button";
import { betaRoles, betaTerms, privacyTerms } from "./constants";

export default function Beta() {
	return (
		<section id="beta" className="scroll-mt-20 py-20">
			<div className="mx-auto w-full max-w-[1120px] px-6">
				<h2 className="mb-2 text-center text-4xl font-bold tracking-tight text-foreground md:text-[2.6rem]">
					Join the <span className="text-primary">LPMS Beta</span>
				</h2>
				<p className="mx-auto mb-10 max-w-xl text-center text-lg text-muted-foreground">
					Be a founding partner — shape the future of property management in
					Kenya.
				</p>

				<div className="rounded-2xl border border-border bg-card p-8 shadow-xl shadow-black/30 md:p-10">
					<h3 className="mb-3 text-2xl font-bold text-foreground md:text-3xl">
						🚀 About the <span className="text-primary">Beta Program</span>
					</h3>
					<p className="mb-8 max-w-2xl text-muted-foreground">
						We&apos;re looking for 20 dedicated property professionals to test
						LPMS in real‑world operations. Your feedback directly influences the
						product roadmap.
					</p>

					<div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
						{betaRoles.map((role) => (
							<div
								key={role.title}
								className="rounded-xl border border-border bg-background/60 p-5 text-center"
							>
								<span className="mb-2 block text-3xl">{role.icon}</span>
								<h4 className="font-semibold text-foreground">{role.title}</h4>
								<p className="text-sm text-muted-foreground">
									{role.description}
								</p>
							</div>
						))}
					</div>

					<Accordion type="single" collapsible className="mb-8 gap-3">
						<AccordionItem
							value="terms"
							className="overflow-hidden rounded-xl border border-border bg-background/50 not-last:border-b-0"
						>
							<AccordionTrigger className="px-5 py-4 text-base font-semibold text-foreground hover:no-underline">
								{betaTerms.title}
							</AccordionTrigger>
							<AccordionContent className="border-t border-border px-5 py-4">
								<p className="mb-3 font-medium text-foreground">
									{betaTerms.intro}
								</p>
								<ul className="list-disc space-y-2 pl-5 text-muted-foreground">
									{betaTerms.items.map((item) => (
										<li key={item.label}>
											<strong className="text-foreground">{item.label}</strong>{" "}
											{item.text}
										</li>
									))}
								</ul>
								<p className="mt-3 text-sm text-muted-foreground">
									{betaTerms.note}
								</p>
							</AccordionContent>
						</AccordionItem>

						<AccordionItem
							value="privacy"
							className="overflow-hidden rounded-xl border border-border bg-background/50 not-last:border-b-0"
						>
							<AccordionTrigger className="px-5 py-4 text-base font-semibold text-foreground hover:no-underline">
								{privacyTerms.title}
							</AccordionTrigger>
							<AccordionContent className="border-t border-border px-5 py-4">
								<ul className="list-disc space-y-2 pl-5 text-muted-foreground">
									{privacyTerms.items.map((item) => (
										<li key={item.label}>
											<strong className="text-foreground">{item.label}</strong>{" "}
											{item.text}
										</li>
									))}
								</ul>
							</AccordionContent>
						</AccordionItem>
					</Accordion>

					<div className="text-center">
						<Button
							asChild
							size="lg"
							className="rounded-full px-8 text-base font-semibold shadow-[0_0_20px_rgba(39,174,96,0.25)]"
						>
							<a href="#contact">EXPLORE THE BETA PROGRAM →</a>
						</Button>
					</div>
				</div>
			</div>
		</section>
	);
}
