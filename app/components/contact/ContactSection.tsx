import ContactInfoCards, { type ContactInfoCardsProps } from "./ContactInfoCards";
import ContactForm, { type ContactFormProps } from "./ContactForm";
import SocialLinks, { type SocialLink } from "../footer/FooterSocial";

type ContactSectionProps = {
  info?: ContactInfoCardsProps;
  form?: ContactFormProps;
  showSocials?: boolean;
  socialTitle?: string;
  socialLinks?: SocialLink[];
};

export default function ContactSection({
  info,
  form,
  showSocials = true,
  socialTitle = "Follow us",
  socialLinks,
}: ContactSectionProps) {
  return (
    <section className="border-t border-white/10 bg-[#202734]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-5 lg:gap-16">
          <div className="lg:col-span-2">
            <ContactInfoCards {...info} />

            {showSocials && (
              <div className="mt-10 border-t border-white/10 pt-8">
                <p className="text-sm font-medium text-gray-400">
                  {socialTitle}
                </p>
                <SocialLinks links={socialLinks} className="mt-4" />
              </div>
            )}
          </div>

          <div className="lg:col-span-3">
            <ContactForm {...form} />
          </div>
        </div>
      </div>
    </section>
  );
}