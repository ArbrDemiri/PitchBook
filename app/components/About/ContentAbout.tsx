import Button from "../ui/Button";

export interface ContentAboutProps {
  badge?: string;
  titleHighlight?: string;
}

export default function ContentAbout({
  badge = "About PitchBook",
  titleHighlight = "The Game",
}: ContentAboutProps) {
  return (
    <div>
      <div className="mb-7 inline-flex items-center gap-3 border border-[#B7D894]/20 bg-[#202734] px-5 py-2.5">
        <span className="h-0.5 w-8 bg-[#B7D894]" />
        <span className="text-sm font-semibold text-white">{badge}</span>
      </div>

      <h1 className="text-5xl font-black leading-[1.05] tracking-tight text-white sm:text-7xl">
        We Bring
        <span className="block text-[#B7D894]">{titleHighlight}</span>
        Closer To You.
      </h1>

      <p className="mt-8 max-w-7xl leading-8 text-gray-300 sm:text-lg">
        PitchBook is a modern sports booking platform designed to connect
        players with the best football facilities. Our mission is to make
        booking simple, fast, and reliable.
      </p>

      <div className="mt-9 flex">
        <Button text="Explore Fields" href="/fushat" icon="calendar" />
      </div>
    </div>
  );
}
