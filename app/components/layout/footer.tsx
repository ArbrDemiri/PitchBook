
import { cacheLife } from "next/cache";

import Link from "next/link";
import { Goal } from "lucide-react";

import {
  FaInstagram,
  FaFacebookF,
  FaXTwitter,
} from "react-icons/fa6";
import FooterNavigation from "../footer/FooterNavigation";
import ContactFooter from "../footer/ContactFooter";
import ButtonFooter from "../footer/ButtonFooter";


const socialLinks = [
  {
    name: "Instagram",
    href: "https://instagram.com",
    icon: FaInstagram,
  },
  {
    name: "Facebook",
    href: "https://facebook.com",
    icon: FaFacebookF,
  },
  {
    name: "X",
    href: "https://x.com",
    icon: FaXTwitter,
  },
];

export default async function Footer() {
  "use cache";
  cacheLife("hours");

  return (
    <footer className="bg-gradient-to-r from-[#202734] via-[#293D40] to-[#295540]">

      <div className="mx-auto max-w-7xl px-5 pt-16 pb-8 sm:px-8 lg:px-10">

        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">

          {/* Logo & Description */}
          <div className="lg:col-span-2">

            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center bg-[#B7D894] transition-transform hover:scale-105">
                <Goal className="h-7 w-7 text-[#202734]" />
              </div>

              <span className="text-2xl font-extrabold tracking-tight text-white">
                Pitch<span className="text-[#B7D894]">Book</span>
              </span>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-7 text-gray-300">
              Your game, your field, your time.
              Discover and book the best football facilities
              with just a few clicks.
            </p>

            {/* Social Links */}
            <div className="mt-7 flex items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;

                return (
                  <Link
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="flex h-10 w-10 items-center justify-center border border-white/15 text-white transition-all hover:border-[#B7D894] hover:bg-[#B7D894] hover:text-[#202734]"
                  >
                    <Icon className="h-4 w-4" />
                  </Link>
                );
              })}
            </div>
          </div>

   
          <FooterNavigation />
          <ContactFooter />
         <ButtonFooter />
              </div>
      </div>
    </footer>
  );
}
