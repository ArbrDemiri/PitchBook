
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type ButtonProps = {
  text: string;
  href?: string;
  type?: "button" | "submit";
};

export default function Button({
  text,
  href,
  type = "button",
}: ButtonProps) {
  const className =
    "inline-flex items-center justify-center gap-3 bg-[#B7D894] px-7 py-4 font-bold text-[#202734] transition hover:bg-[#E0F8C7]";

  if (href) {
    return (
      <Link href={href} className={className}>
        {text}
        <ArrowRight size={19} />
      </Link>
    );
  }

  return (
    <button type={type} className={className}>
      {text}
      <ArrowRight size={19} />
    </button>
  );
}
