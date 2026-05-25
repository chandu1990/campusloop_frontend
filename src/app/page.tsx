import { Navbar } from "@/components/layout/Navbar";
import { Hero, Features, SuccessStories, EventShowcase, Footer } from "@/components/landing/LandingSections";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <Hero />
      <Features />
      <SuccessStories />
      <EventShowcase />
      <Footer />
    </>
  );
}
