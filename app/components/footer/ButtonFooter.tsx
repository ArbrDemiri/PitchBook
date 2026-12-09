type ButtonFooterProps = {
  brandName?: string;
  year?: number;
  rightsText?: string;
  tagline?: string;
  emoji?: string;
  className?: string;
};

export default function ButtonFooter({
  brandName = "PitchBook",
  year = new Date().getFullYear(),
  rightsText = "All rights reserved.",
  tagline = "Made for the love of the game.",
  emoji = "⚽",
  className = "",
}: ButtonFooterProps) {
  return (
    <div
      className={`flex flex-col items-center justify-between gap-4 pt-7 text-center sm:flex-row sm:text-left ${className}`}
    >
      <p className="text-xs text-gray-400">
        © {year} {brandName}. {rightsText}
      </p>

      <p className="text-xs font-medium text-gray-400">
        {tagline}
        <span className="ml-1 text-[#B7D894]">{emoji}</span>
      </p>
    </div>
  );
}
