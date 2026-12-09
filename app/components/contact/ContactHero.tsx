import Navbar from "../layout/Navbar";
type ConntactHeroProps = {
    showNavbar?: boolean;
    badge?: string;
    titleStart?: string;
    titleHighlight?: string;
    titleEnd?: string;
    description?: string;
}

export default function ContactHero({
    showNavbar = true,
    badge = "Contact PitchBook",
    titleStart = "Got A Question?",
    titleHighlight = "Let's Talk",
    titleEnd = "About The Game.",
    description = "Want to book a field, list your own facility or need help with a reservation? Send us a message and we'll get back to you as soon as possible.",
}: ConntactHeroProps) {
    return (
        <>
            {showNavbar && <Navbar />}
            <section className="overflow-hodden  bg-gradient-to-r from-[#202734] via-[#293D40] to-[#295540]">
                <div className="mx-auto  max-w-7xl px-5 py-6 sm:px-20 sm:py-20  lg:py-24 lg:px-10">
                    <div className="max-w-3xl">
                        <div className="mb-7 inline-flex items-center gap-3  border border-[#B7D894]/20 bg-[#202734] px-5 py-3">
                            <span className="h-1 w-8 bg-[#B7D894]" />
                            <span className="text-sm font-semibold text-white">{badge}</span>
                        </div>
                        <h1 className="text-5xl font-black sm:text-7xl">
                            {titleStart}
                            <span className="block text-[#B7D894]">{titleHighlight}</span>
                            {titleEnd}
                        </h1>
                        <p className="mt-8 text-grey-300 sm:text-lg">
                            {description}
                        </p>
                    </div>
                </div>
            </section>
        </>
    )
}