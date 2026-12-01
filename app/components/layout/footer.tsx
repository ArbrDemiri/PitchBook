'use client";'
import { Goal } from "lucide-react";
import Link from "next/link";
import Button from "../ui/Button";

const links = [
  { name: "Home", href: "/" },
  { name: "Fields", href: "/fushat" },
  { name: "About Us", href: "/rreth-nesh" },
  { name: "Contact", href: "/kontakt" },
];

export default function Footer() {
  return (
    <footer className="bg-[#202734] text-white">
      <div className="mx-auto max-w-7xl px-6 py-10">

        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">

          <Link href="/" className="flex items-center gap-3">
            <Goal className="text-[#B7D894]" size={30} />
            <span className="text-xl font-black">
              PITCH<span className="text-[#B7D894]">BOOK.</span>
            </span>
          </Link>

          <nav className="flex flex-wrap gap-6">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm text-gray-400 transition hover:text-[#B7D894]"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <Button text="Book a Field" href="/fushat" />

        </div>

        

      </div>
    </footer>
  );
}
