import { Loader2, Send } from "lucide-react";

type SubmitButtonProps = {
  text: string;
  loadingText?: string;
  isLoading?: boolean;
};

export default function SubmitButton({
  text,
  loadingText = "Sending...",
  isLoading = false,
}: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="inline-flex items-center gap-3 bg-[#B7D894] px-7 py-4 font-bold text-[#202734] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isLoading ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <Send className="h-5 w-5" />
      )}
      {isLoading ? loadingText : text}
    </button>
  );
}