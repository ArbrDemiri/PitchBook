import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export type FooterLink = {
  name: string;
  href: string;
};

type FooterNavigationProps = {
  title?: string;
  links?: FooterLink[];
};

const defaultLinks: FooterLink[] = [
  { name: "Home", href: "/" },
  { name: "Fields", href: "/fushat" },
  { name: "About Us", href: "/rreth-nesh" },
  { name: "Contact", href: "/kontakt" },
];

export default function FooterNavigation({
  title = "Quick Links",
  links = defaultLinks,
}: FooterNavigationProps) {
  return (
    <div>
      <h3 className="mb-6 text-sm font-bold uppercase tracking-widest text-[#B7D894]">
        {title}
      </h3>

      <ul className="space-y-4">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="group inline-flex items-center gap-2 text-sm text-gray-300 transition-colors hover:text-[#B7D894]"
            >
              <span>{link.name}</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}