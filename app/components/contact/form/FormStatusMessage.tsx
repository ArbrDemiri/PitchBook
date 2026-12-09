import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { FormStatus } from "./useContactForm";

type FormStatusMessageProps = {
  status: FormStatus;
  successMessage: string;
  errorMessage: string;
};

export default function FormStatusMessage({
  status,
  successMessage,
  errorMessage,
}: FormStatusMessageProps) {
  if (status === "success") {
    return (
      <p
        role="status"
        className="inline-flex items-center gap-2 text-sm text-[#B7D894]"
      >
        <CheckCircle2 className="h-5 w-5 shrink-0" />
        {successMessage}
      </p>
    );
  }

  if (status === "error") {
    return (
      <p
        role="alert"
        className="inline-flex items-center gap-2 text-sm text-red-300"
      >
        <AlertCircle className="h-5 w-5 shrink-0" />
        {errorMessage}
      </p>
    );
  }

  return null;
}