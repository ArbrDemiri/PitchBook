
import HeroSection from "../app/components/home/HeroSection";
import SearchSection from "../app/components/home/SearchSection";
import FeaturedFieldsSection from "../app/components/home/FeaturedFieldsSection";
import MobileNavbar from "./components/layout/MobileNavbar";
import DesktopNavbar from "./components/layout/DesktopNavbar";
import Footer from "./components/layout/footer";
import { fields } from "../lib/data/fields";

export default function HomePage() {
  return (
    <main>
      <MobileNavbar />
      <DesktopNavbar />

      <HeroSection
        badge="YOUR NEXT MATCH STARTS HERE"
        title="MORE FOOTBALL."
        highlight="LESS WAITING."
        description="Discover the best football pitches and sports halls. Book your slot quickly, easily, and without creating an account."
        buttonText="Explore the fields"
        buttonLink="/fushat"
      />

      <SearchSection
        cities={[
          "Shkup",
          "Tetovë",
          "Gostivar",
          "Ohër",
        ]}
        fieldTypes={[
          "Indoor",
          "Outdoor",
        ]}
      />

      <FeaturedFieldsSection fields={fields} />

      <Footer />
    </main>
  );
}
