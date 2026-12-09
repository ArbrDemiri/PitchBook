import type { Metadata } from "next";
import ContactHero from "../components/contact/ContactHero";

import ContactSection from "../components/contact/ContactSection";
export const metadata: Metadata = {
  title: "Contact | PitchBook",
  description:
    "Get in touch with PitchBook for field bookings, partnerships or support.",
};

export default function ContactPage() {
  return (
    <main>
      <ContactHero />
      <ContactSection />
      
    </main>
  );
}