import { Clock, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { openingHours } from "../booking/schedule";

export type ContactInfo = {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
};

export type ContactInfoCardsProps = {
  title?: string;
  description?: string;
  items?: ContactInfo[];
};

const defaultItems: ContactInfo[] = [
  {
    icon: Mail,
    label: "Email",
    value: "info@pitchbook.mk",
    href: "mailto:info@pitchbook.mk",
  },
  {
    icon: Phone,
    label: "Phone",
    value: "+389 70 000 000",
    href: "tel:+38970000000",
  },
  { icon: MapPin, label: "Location", value: "North Macedonia" },
  { icon: Clock, label: "Working Hours", value: `Every day, ${openingHours}` },
];

export default function ContactInfoCards({
  title = "Get In Touch",
  description = "Prefer to talk directly? Reach us through any of these channels.",
  items = defaultItems,
}: ContactInfoCardsProps) {
  return (
    <div>
      <h2 className="text-sm font-bold uppercase tracking-widest text-[#B7D894]">
        {title}
      </h2>
      <p className="mt-4 leading-7 text-gray-300">{description}</p>

      <div className="mt-8 space-y-4">
        {items.map(({ icon: Icon, label, value, href }) => {
          const content = (
            <>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#B7D894]/40 text-[#B7D894] transition group-hover:bg-[#B7D894] group-hover:text-[#202734]">
                <Icon className="h-5 w-5" />
              </span>

              <span className="min-w-0">
                <span className="block text-xs font-medium text-gray-400">
                  {label}
                </span>
                <span className="block break-words font-semibold text-white">
                  {value}
                </span>
              </span>
            </>
          );

          const base =
            "group flex items-center gap-4 border border-white/10 bg-white/[0.03] p-5 transition";

          return href ? (
            <a
              key={label}
              href={href}
              className={`${base} hover:border-[#B7D894]`}
            >
              {content}
            </a>
          ) : (
            <div key={label} className={base}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
