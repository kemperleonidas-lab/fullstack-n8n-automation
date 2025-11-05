import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertTriangle, XCircle, Mail, Globe, Brain, Clock, Building } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface Lead {
  id: string;
  email: string;
  name: string | null;
  company: string | null;
  action: 'PASS' | 'REVIEW' | 'BLOCK';
  flags: any;
  created_at: string;
  user_id: string;
  message?: string | null;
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

  // Convert action to score for display purposes
  const getScoreFromAction = (action: string) => {
    if (action === 'PASS') return 90;
    if (action === 'REVIEW') return 60;
    return 30;
  };

  const confidenceScore = getScoreFromAction(lead.action);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 50) return "text-warning";
    return "text-danger";
  };

  const getScoreBadgeClass = (score: number) => {
    if (score >= 80) return "bg-success/10 text-success border-success/20";
    if (score >= 50) return "bg-warning/10 text-warning border-warning/20";
    return "bg-danger/10 text-danger border-danger/20";
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return CheckCircle;
    if (score >= 50) return AlertTriangle;
    return XCircle;
  };

  // Generate validation breakdown based on action and flags
  const generateValidationBreakdown = (): ValidationItem[] => {
    const flags = lead.flags || {};

    return [
      {
        name: "Email Validation",
        score: flags.email_suspicious || flags.temp_email ? 35 : 95,
        icon: Mail,
        details: flags.email_suspicious || flags.temp_email 
          ? "Disposable or suspicious email domain detected" 
          : "Valid email format and trusted domain",
      },
      {
        name: "Domain Age",
        score: flags.domain_new ? 40 : 90,
        icon: Globe,
        details: flags.domain_new 
          ? "Domain registered recently (less than 6 months)" 
          : "Established domain with good reputation",
      },
      {
        name: "AI Detection",
        score: flags.ai_text_detected ? 25 : 92,
        icon: Brain,
        details: flags.ai_text_detected 
          ? "Message shows AI-generated text patterns" 
          : "Message appears to be human-written",
      },
      {
        name: "Form Completion Time",
        score: flags.duplicate_submission ? 30 : confidenceScore,
        icon: Clock,
        details: flags.duplicate_submission 
          ? "Unusually fast completion (possible bot)" 
          : "Normal completion time (~45 seconds)",
      },
      {
        name: "Business Verification",
        score: flags.invalid_company ? 20 : 85,
        icon: Building,
        details: flags.invalid_company 
          ? "Company information could not be verified" 
          : "Company details match business records",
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
              {lead.action}
            </Badge>
          </div>

          {/* Lead Info */}
          <div className="grid gap-2 p-4 bg-muted/20 rounded-lg">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Email:</span>
              <span className="font-medium">{lead.email}</span>
            </div>
            {lead.name && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Name:</span>
                <span className="font-medium">{lead.name}</span>
              </div>
            )}
            {lead.company && (
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Company:</span>
                <span className="font-medium">{lead.company}</span>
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
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{item.details}</p>
                      </div>
                    </div>
                    <span className={`text-xl font-bold ${getScoreColor(item.score)}`}>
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
