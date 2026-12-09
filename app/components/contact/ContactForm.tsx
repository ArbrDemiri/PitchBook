"use client";

import FormField from "./form/FormField";   
import SelectField from "./form/SelectField";
import SubmitButton from "./form/SubmitButton";
import FormStatusMessage from "./form/FormStatusMessage";       
import { useContactForm } from "./form/useContactForm";

export type ContactFormProps = {
  title?: string;
  description?: string;
  endpoint?: string;
  subjects?: string[];
  submitText?: string;
  successMessage?: string;
  errorMessage?: string;
};

const defaultSubjects = [
  "Booking question",
  "List my field on PitchBook",
  "Technical support",
  "Other",
];

export default function ContactForm({
  title = "Send Us A Message",
  description = "Fill in the form and we'll reply within one working day.",
  endpoint = "/api/contact",
  subjects = defaultSubjects,
  submitText = "Send Message",
  successMessage = "Thanks! Your message was sent. We'll be in touch soon.",
  errorMessage = "Something went wrong. Please try again in a moment.",
}: ContactFormProps) {
  const { status, handleSubmit } = useContactForm(endpoint);

  return (
    <div className="border border-white/10 bg-white/[0.03] p-6 sm:p-10">
      <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      <p className="mt-3 leading-7 text-gray-300">{description}</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField
            id="name"
            label="Full name"
            autoComplete="name"
            placeholder="John Doe"
          />
          <FormField
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <FormField
            id="phone"
            label="Phone"
            type="tel"
            autoComplete="tel"
            placeholder="+389 70 000 000"
            required={false}
          />
          <SelectField
            id="subject"
            label="Subject"
            options={subjects}
            placeholder="Choose a topic"
          />
        </div>

        <FormField
          id="message"
          label="Message"
          multiline
          rows={6}
          placeholder="Tell us how we can help..."
        />

        <div className="flex flex-wrap items-center gap-5">
          <SubmitButton text={submitText} isLoading={status === "sending"} />
          <FormStatusMessage
            status={status}
            successMessage={successMessage}
            errorMessage={errorMessage}
          />
        </div>
      </form>
    </div>
  );
}