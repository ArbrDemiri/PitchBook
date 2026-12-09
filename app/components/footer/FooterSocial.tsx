import Link from "next/link";
import type { IconType } from "react-icons";
import { FaInstagram, FaFacebookF, FaXTwitter } from "react-icons/fa6";

export type SocialLink = {
  name: string;
  href: string;
  icon: IconType;
};

type SocialLinksProps = {
  links?: SocialLink[];
  className?: string;
};

const defaultSocialLinks: SocialLink[] = [
  { name: "Instagram", href: "https://instagram.com", icon: FaInstagram },
  { name: "Facebook", href: "https://facebook.com", icon: FaFacebookF },
  { name: "X", href: "https://x.com", icon: FaXTwitter },
];

export default function SocialLinks({
  links = defaultSocialLinks,
  className = "mt-7",
}: SocialLinksProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {links.map(({ name, href, icon: Icon }) => (
        <Link
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={name}
          className="flex h-10 w-10 items-center justify-center border border-white/15 text-white transition-all hover:border-[#B7D894] hover:bg-[#B7D894] hover:text-[#202734]"
        >
          <Icon className="h-4 w-4" />
        </Link>
      ))}
    </div>
  );
}