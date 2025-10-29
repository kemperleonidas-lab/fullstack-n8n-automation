import { Badge } from "@/components/ui/badge";

interface FlagPillProps {
  flag: string;
}

const flagLabels: Record<string, string> = {
  email_suspicious: "Disposable Email",
  domain_new: "New Domain",
  ai_text_detected: "AI Generated",
  duplicate_submission: "Duplicate",
  invalid_company: "Invalid Company",
  temp_email: "Temporary Email",
};

export function FlagPill({ flag }: FlagPillProps) {
  const label = flagLabels[flag] || flag.replace(/_/g, " ");

  return (
    <Badge variant="secondary" className="bg-danger/10 text-danger border-danger/20 font-normal">
      {label}
    </Badge>
  );
}
