import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, type LucideIcon } from "lucide-react";

export type ContactItem = {
  icon: LucideIcon;
  text: string;
};

type ContactFooterProps = {
  title?: string;
  items?: ContactItem[];
  linkText?: string;
  linkHref?: string;
};

const defaultItems: ContactItem[] = [
  { icon: Mail, text: "Contact us through our website" },
  { icon: MapPin, text: "North Macedonia" },
];

export default function ContactFooter({
  title = "Get In Touch",
  items = defaultItems,
  linkText = "Contact Us",
  linkHref = "/kontakt",
}: ContactFooterProps) {
  return (
    <div>
      <h3 className="mb-6 text-sm font-bold uppercase tracking-widest text-[#B7D894]">
        {title}
      </h3>

      <div className="space-y-5">
        {items.map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-start gap-3">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#B7D894]" />
            <span className="text-sm text-gray-300">{text}</span>
          </div>
        ))}

        <Link
          href={linkHref}
          className="group inline-flex items-center gap-2 pt-2 text-sm font-bold text-[#B7D894] transition hover:text-white"
        >
          {linkText}
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
