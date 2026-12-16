import Image from "next/image";
import ContentAbout, { type ContentAboutProps } from "./ContentAbout";
import Navbar from "../layout/Navbar";

type AboutHeroProps = {
  imageSrc?: string;
  imageAlt?: string;
  showNavbar?: boolean;
  content?: ContentAboutProps;
};

export default function AboutHero({
  imageSrc = "/about/about-hero.jpg",
  imageAlt = "Football stadium",
  showNavbar = true,
  content,
}: AboutHeroProps) {
  return (
    <>
      {showNavbar && <Navbar />}

      <section className="overflow-hidden bg-gradient-to-r from-[#202734] via-[#293D40] to-[#295540]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <ContentAbout {...content} />
            <div className="relative h-[280px] w-full border border-white/10 sm:h-[380px] lg:h-[450px]">
              <Image
                src={imageSrc}
                alt={imageAlt}
                fill
                preload
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
