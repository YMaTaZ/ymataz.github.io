import { useCallback, useEffect, useState } from "react";
import { CHAMBER_WORKS } from "@/data/architectural";
import { HeroScrollCanvas } from "@/components/arch/HeroScrollCanvas";
import { GlslGalleryStage } from "@/components/arch/GlslGalleryStage";
import { OpticalCraft } from "@/components/arch/OpticalCraft";
import { ArchiveFinale } from "@/components/arch/ArchiveFinale";
import { SensoryChamberModal } from "@/components/arch/SensoryChamberModal";
import { useSmoothScroll } from "@/components/arch/SmoothScrollProvider";

declare global {
  interface Window {
    __ARCH_STAGE__?: {
      openChamber: (slug: string) => void;
      closeChamber: () => void;
    };
  }
}

export function HomePage() {
  const { scrollTo } = useSmoothScroll();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const handleOpenChamber = useCallback((slug: string) => {
    const matched = CHAMBER_WORKS.find((w) => w.slug === slug);
    setActiveSlug(matched ? matched.slug : CHAMBER_WORKS[0].slug);
  }, []);

  const handleCloseChamber = useCallback(() => {
    setActiveSlug(null);
  }, []);

  useEffect(() => {
    window.__ARCH_STAGE__ = {
      openChamber: handleOpenChamber,
      closeChamber: handleCloseChamber,
    };
    return () => {
      delete window.__ARCH_STAGE__;
    };
  }, [handleOpenChamber, handleCloseChamber]);

  return (
    <div className="bg-[#0E0D0C]">
      <HeroScrollCanvas onExplore={() => scrollTo("#works", { offset: 0 })} />

      <GlslGalleryStage onOpenChamber={handleOpenChamber} />

      <OpticalCraft />

      <ArchiveFinale onOpenChamber={handleOpenChamber} />

      <SensoryChamberModal
        activeSlug={activeSlug}
        onSelectSlug={handleOpenChamber}
        onClose={handleCloseChamber}
      />
    </div>
  );
}
