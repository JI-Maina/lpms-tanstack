import { createFileRoute } from "@tanstack/react-router";
import Beta from "#/components/landing/beta";
import Contact from "#/components/landing/contact";
import Faq from "#/components/landing/faq";
import Features from "#/components/landing/features";
import Footer from "#/components/landing/footer";
import Header from "#/components/landing/header";
import Hero from "#/components/landing/hero";

export const Route = createFileRoute("/")({
	component: Home,
});

function Home() {
	return (
		<div className="landing dark min-h-screen scroll-smooth bg-[#0b0b0b] text-foreground">
			<main>
				<Header />
				<Hero />
				<Features />
				<Beta />
				<Faq />
				<Contact />
				<Footer />
			</main>
		</div>
	);
}
