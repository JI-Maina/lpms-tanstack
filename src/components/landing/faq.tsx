import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "#/components/ui/accordion";
import { faqs } from "./constants";

export default function Faq() {
	return (
		<section id="faq" className="scroll-mt-20 border-t border-border py-20">
			<div className="mx-auto w-full max-w-[1120px] px-6">
				<h2 className="mb-2 text-center text-4xl font-bold tracking-tight text-foreground md:text-[2.6rem]">
					Frequently Asked <span className="text-primary">Questions</span>
				</h2>
				<p className="mx-auto mb-10 max-w-xl text-center text-lg text-muted-foreground">
					Everything you need to know about LPMS and the Beta program.
				</p>

				<Accordion
					type="single"
					collapsible
					className="mx-auto max-w-2xl gap-3"
				>
					{faqs.map((faq) => (
						<AccordionItem
							key={faq.question}
							value={faq.question}
							className="overflow-hidden rounded-xl border border-border bg-card not-last:border-b-0"
						>
							<AccordionTrigger className="px-5 py-4 text-base font-semibold text-foreground hover:no-underline">
								{faq.question}
							</AccordionTrigger>
							<AccordionContent className="border-t border-border px-5 py-4 text-muted-foreground">
								{faq.answer}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</div>
		</section>
	);
}
