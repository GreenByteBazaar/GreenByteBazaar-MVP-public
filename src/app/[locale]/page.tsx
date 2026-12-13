import FAQ from "~/components/sections/faq";
import Features from "~/components/sections/features";
import Hero from "~/components/sections/hero";
import OpenSource from "~/components/sections/open-source";
import Testimonials from "~/components/sections/testimonials";

export default async function Home() {
  return (
    <>
      <Hero />
      <Features />
      <Testimonials />
      <FAQ />
      <OpenSource />
    </>
  );
}
