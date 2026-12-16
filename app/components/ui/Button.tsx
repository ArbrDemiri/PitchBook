
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";

type ButtonProps = {
  text: string;
  href?: string;
  icon?: "calendar" | "arrow";
  type?: "button" | "submit";
};

export default function Button({
  text,
  href,
  type = "button",
  icon = "arrow",
}: ButtonProps) {
  const className =
    "inline-flex items-center justify-center gap-3 bg-[#B7D894] px-7 py-4 font-bold text-[#202734] transition hover:bg-[#E0F8C7]";

  const content = (
    <>
      {icon === "calendar" && <CalendarDays size={20} />}
      {text}
      <ArrowRight size={19} />
    </>
  );

  return href ? (
    <Link href={href} className={className}>{content}</Link>
  ) : (
    <button type={type} className={className}>{content}</button>
  );
}
