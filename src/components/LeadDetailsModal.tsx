import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertTriangle, XCircle, Mail, Globe, Bot, Building2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface Lead {
  id: string;
  lead_email: string;
  lead_name: string | null;
  lead_company: string | null;
  confidence_score: number;
  is_likely_fake: boolean;
  detection_flags: any;
  analyzed_at: string;
  user_id: string;
  lead_message?: string | null;
  email_score: number | null;
  domain_age_score: number | null;
  ai_detection_score: number | null;
  business_verification_score: number | null;
  detailed_explanation?: string | null;
}

interface LeadDetailsModalProps {
  lead: Lead | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ValidationItem {
  name: string;
  score: number;
  icon: any;
  details: string;
}

export function LeadDetailsModal({ lead, open, onOpenChange }: LeadDetailsModalProps) {
  if (!lead) return null;

  const confidenceScore = lead.confidence_score;

  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-emerald-500";
    if (score >= 40) return "text-amber-500";
    return "text-rose-500";
  };

  const getScoreBadgeClass = (score: number) => {
    if (score >= 70) return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
    if (score >= 40) return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    return "bg-rose-500/10 text-rose-500 border-rose-500/20";
  };

  const getScoreIcon = (score: number) => {
    if (score >= 70) return CheckCircle;
    if (score >= 40) return AlertTriangle;
    return XCircle;
  };

  // Generate validation breakdown based on actual database scores
  const generateValidationBreakdown = (): ValidationItem[] => {
    const emailScore = lead.email_score ?? 0;
    const domainScore = lead.domain_age_score ?? 0;
    const aiScore = lead.ai_detection_score ?? 0;
    const businessScore = lead.business_verification_score ?? 0;

    const getEmailDetails = (score: number) => {
      // Check if detailed_explanation contains specific text
      if (lead.detailed_explanation?.includes("Email verification shows some concerns: risky or unverifiable")) {
        return "Valid email format but not 100% verifiable (Corporate servers block verification)";
      }
      if (score >= 70) return "Valid email format and trusted domain";
      if (score >= 40) return "Email domain requires verification";
      return "Disposable or suspicious email domain detected";
    };

    const getDomainDetails = (score: number) => {
      if (score >= 70) return "Established domain with good reputation";
      if (score >= 40) return "Domain registered within the last year";
      return "Domain registered recently (less than 6 months)";
    };

    const getAiDetails = (score: number) => {
      if (score >= 70) return "Message appears to be human-written";
      if (score >= 40) return "Message shows some automated patterns";
      if (score < 35) return "Message shows strong AI-generated text patterns";
      return "Message shows AI-generated text patterns";
    };

    const getBusinessDetails = (score: number) => {
      if (score >= 70) return "Company details match business records";
      if (score >= 40) return "Company information partially verified";
      return "Company information could not be verified";
    };

    return [
      {
        name: "Email Validation",
        score: emailScore,
        icon: Mail,
        details: getEmailDetails(emailScore),
      },
      {
        name: "Domain Age",
        score: domainScore,
        icon: Globe,
        details: getDomainDetails(domainScore),
      },
      {
        name: "AI Detection",
        score: aiScore,
        icon: Bot,
        details: getAiDetails(aiScore),
      },
      {
        name: "Business Verification",
        score: businessScore,
        icon: Building2,
        details: getBusinessDetails(businessScore),
      },
    ];
  };

  const validationItems = generateValidationBreakdown();
  const ScoreIcon = getScoreIcon(confidenceScore);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Lead Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Overall Score */}
          <div className="text-center p-6 bg-muted/30 rounded-lg border">
            <div className="flex items-center justify-center gap-3 mb-2">
              <ScoreIcon className={`h-8 w-8 ${getScoreColor(confidenceScore)}`} />
              <span className={`text-5xl font-bold ${getScoreColor(confidenceScore)}`}>
                {confidenceScore}
              </span>
            </div>
            <p className="text-muted-foreground">Overall Confidence Score</p>
            <Badge variant="outline" className={`mt-2 ${getScoreBadgeClass(confidenceScore)}`}>
              {confidenceScore >= 70 ? "Valid" : confidenceScore >= 40 ? "Suspicious" : "High Risk"}
            </Badge>
          </div>

          {/* Lead Info */}
          <div className="grid gap-2 p-4 bg-muted/20 rounded-lg">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Email:</span>
              <span className="font-medium">{lead.lead_email}</span>
            </div>
            {lead.lead_name && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Name:</span>
                <span className="font-medium">{lead.lead_name}</span>
              </div>
            )}
            {lead.lead_company && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Company:</span>
                <span className="font-medium">{lead.lead_company}</span>
              </div>
            )}
          </div>

          {/* Validation Breakdown */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Validation Breakdown</h3>
            {validationItems.map((item) => {
              const ItemIcon = item.icon;
              return (
                <div key={item.name} className="space-y-2 p-4 border rounded-lg hover:bg-muted/20 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <ItemIcon className={`h-5 w-5 ${getScoreColor(item.score)}`} />
                      <div>
                        <p className="font-semibold text-white">{item.name}</p>
                        <p className="text-sm text-gray-400">{item.details}</p>
                      </div>
                    </div>
                    <span className={`text-2xl font-bold ${getScoreColor(item.score)}`}>
                      {item.score}
                    </span>
                  </div>
                  <Progress value={item.score} className="h-2" />
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
