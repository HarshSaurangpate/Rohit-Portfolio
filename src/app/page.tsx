import { Suspense } from "react";
import { connection } from "next/server";
import { getPublicPortfolioData } from "@/lib/portfolio-data";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { SelectedWorks } from "@/components/SelectedWorks";
import { AboutSection } from "@/components/AboutSection";
import { ServicesSection } from "@/components/ServicesSection";
import { ToolkitSection } from "@/components/ToolkitSection";
import { ProcessSection } from "@/components/ProcessSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";

async function PortfolioContent() {
  await connection();
  const { profile, projects, totalPublished } = await getPublicPortfolioData();

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <HeroSection profile={profile} />
        <SelectedWorks
          initialProjects={projects}
          totalPublished={totalPublished}
        />
        <AboutSection profile={profile} />
        <ServicesSection services={profile.services} />
        <ToolkitSection tools={profile.softwareTools} />
        <ProcessSection />
        <ContactSection profile={profile} />
      </main>
      <Footer profile={profile} />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-midnight font-mono text-xs uppercase tracking-[0.2em] text-ice-blue">
          ROHIT® — Loading Studio...
        </div>
      }
    >
      <PortfolioContent />
    </Suspense>
  );
}
