import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/StatCard";
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Eye,
  BarChart3,
  ArrowRight,
  Target,
  Mail,
  Globe,
  Bot
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";
import { LeadDetailsModal } from "@/components/LeadDetailsModal";
import { LeadTrendsChart } from "@/components/LeadTrendsChart";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface Lead {
  id: string;
  lead_email: string;
  lead_name: string | null;
  lead_company: string | null;
  confidence_score: number;
  action: string | null;
  analyzed_at: string;
  flags: any;
  is_likely_fake: boolean;
  detection_flags: any;
  user_id: string;
  lead_message?: string | null;
  email_score: number | null;
  domain_age_score: number | null;
  ai_detection_score: number | null;
  business_verification_score: number | null;
  detailed_explanation?: string | null;
}

interface Stats {
  total: number;
  highQuality: number;
  highQualityPercent: number;
  suspicious: number;
  suspiciousPercent: number;
  blocked: number;
  blockedPercent: number;
  weeklyChange: {
    total: number;
    highQuality: number;
    suspicious: number;
    blocked: number;
  };
}

export default function Overview() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    highQuality: 0,
    highQualityPercent: 0,
    suspicious: 0,
    suspiciousPercent: 0,
    blocked: 0,
    blockedPercent: 0,
    weeklyChange: { total: 0, highQuality: 0, suspicious: 0, blocked: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchLeads();
      subscribeToLeads();
    }
  }, [user]);

  const fetchLeads = async () => {
    try {
      const { data, error } = await supabase
        .from("analyzed_leads")
        .select("*")
        .order("analyzed_at", { ascending: false });

      if (error) throw error;

      setLeads(data || []);
      calculateStats(data || []);
    } catch (error) {
      console.error("Error fetching leads:", error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToLeads = () => {
    const channel = supabase
      .channel("analyzed_leads_changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "analyzed_leads",
        },
        () => {
          fetchLeads();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const calculateStats = (data: Lead[]) => {
    const total = data.length;
    const highQuality = data.filter((lead) => lead.action === "PASS").length;
    const suspicious = data.filter((lead) => lead.action === "REVIEW").length;
    const blocked = data.filter((lead) => lead.action === "BLOCK").length;

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const thisWeekLeads = data.filter(lead => new Date(lead.analyzed_at) >= weekAgo);
    const lastWeekLeads = data.filter(lead => {
      const date = new Date(lead.analyzed_at);
      return date >= twoWeeksAgo && date < weekAgo;
    });

    const weeklyChange = {
      total: thisWeekLeads.length - lastWeekLeads.length,
      highQuality: thisWeekLeads.filter(l => l.action === "PASS").length - lastWeekLeads.filter(l => l.action === "PASS").length,
      suspicious: thisWeekLeads.filter(l => l.action === "REVIEW").length - lastWeekLeads.filter(l => l.action === "REVIEW").length,
      blocked: thisWeekLeads.filter(l => l.action === "BLOCK").length - lastWeekLeads.filter(l => l.action === "BLOCK").length,
    };

    setStats({
      total,
      highQuality,
      highQualityPercent: total > 0 ? Math.round((highQuality / total) * 100) : 0,
      suspicious,
      suspiciousPercent: total > 0 ? Math.round((suspicious / total) * 100) : 0,
      blocked,
      blockedPercent: total > 0 ? Math.round((blocked / total) * 100) : 0,
      weeklyChange,
    });
  };

  const getConfidenceDistribution = () => {
    const highQuality = leads.filter(l => l.confidence_score >= 80).length;
    const suspicious = leads.filter(l => l.confidence_score >= 50 && l.confidence_score < 80).length;
    const highRisk = leads.filter(l => l.confidence_score < 50).length;

    return [
      { name: "High Quality", value: highQuality, fill: "hsl(160 84% 39%)" },
      { name: "Suspicious", value: suspicious, fill: "hsl(38 92% 50%)" },
      { name: "High Risk", value: highRisk, fill: "hsl(0 84% 60%)" },
    ];
  };

  const getRiskIndicators = () => {
    const indicators = [
      { name: "Disposable Email", count: 0, type: "warning" as const, icon: Mail },
      { name: "New Domain", count: 0, type: "warning" as const, icon: Globe },
      { name: "AI-Generated Text", count: 0, type: "warning" as const, icon: Bot },
      { name: "Suspicious Patterns", count: 0, type: "critical" as const, icon: AlertTriangle },
    ];

    leads.forEach(lead => {
      if (lead.flags && Array.isArray(lead.flags)) {
        lead.flags.forEach((flag: string) => {
          if (flag.toLowerCase().includes("email") || flag.toLowerCase().includes("disposable")) {
            indicators[0].count++;
          } else if (flag.toLowerCase().includes("domain") || flag.toLowerCase().includes("new")) {
            indicators[1].count++;
          } else if (flag.toLowerCase().includes("ai") || flag.toLowerCase().includes("generated")) {
            indicators[2].count++;
          } else if (flag.toLowerCase().includes("validation") || flag.toLowerCase().includes("invalid") || flag.toLowerCase().includes("suspicious")) {
            indicators[3].count++;
          }
        });
      }
    });

    return indicators;
  };

  const maskEmail = (email: string) => {
    const [local, domain] = email.split("@");
    if (!local || !domain) return email;
    return `${local.substring(0, 3)}***@${domain}`;
  };

  const getActionBadge = (action: string | null) => {
    switch (action) {
      case "PASS":
        return (
          <Badge variant="success" className="gap-1">
            <CheckCircle className="h-3 w-3" />
            PASS
          </Badge>
        );
      case "REVIEW":
        return (
          <Badge variant="warning" className="gap-1">
            <AlertTriangle className="h-3 w-3" />
            REVIEW
          </Badge>
        );
      case "BLOCK":
        return (
          <Badge variant="danger" className="gap-1">
            <XCircle className="h-3 w-3" />
            BLOCK
          </Badge>
        );
      default:
        return <Badge variant="outline">UNKNOWN</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border border-border-hover rounded-lg p-3 shadow-xl">
          <p className="text-sm font-medium text-foreground">{payload[0].name}</p>
          <p className="text-lg font-bold text-primary">{payload[0].value}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-bold text-foreground mb-3 tracking-tight">Dashboard</h1>
          <p className="text-lg text-muted-foreground">Monitor your lead validation performance</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Leads"
          value={stats.total}
          icon={Target}
          variant="primary"
          subtitle={`${stats.highQualityPercent}% high quality`}
          percentage={stats.highQualityPercent}
          trend={{
            value: Math.abs(stats.weeklyChange.total),
            isPositive: stats.weeklyChange.total >= 0,
            label: "this week"
          }}
        />
        
        <StatCard
          title="High Quality"
          value={`${stats.highQuality} (${stats.highQualityPercent}%)`}
          icon={CheckCircle}
          variant="success"
          subtitle="Passed validation"
          percentage={stats.highQualityPercent}
          trend={{
            value: Math.abs(stats.weeklyChange.highQuality),
            isPositive: stats.weeklyChange.highQuality >= 0,
            label: "this week"
          }}
        />

        <StatCard
          title="Suspicious"
          value={`${stats.suspicious} (${stats.suspiciousPercent}%)`}
          icon={AlertTriangle}
          variant="warning"
          subtitle="Needs review"
          percentage={stats.suspiciousPercent}
          trend={{
            value: Math.abs(stats.weeklyChange.suspicious),
            isPositive: stats.weeklyChange.suspicious <= 0,
            label: "this week"
          }}
        />

        <StatCard
          title="Blocked"
          value={`${stats.blocked} (${stats.blockedPercent}%)`}
          icon={XCircle}
          variant="danger"
          subtitle={`~$${stats.blocked * 50} saved`}
          percentage={stats.blockedPercent}
          trend={{
            value: Math.abs(stats.weeklyChange.blocked),
            isPositive: stats.weeklyChange.blocked <= 0,
            label: "this week"
          }}
        />
      </div>

      {/* Lead Trends Over Time */}
      <LeadTrendsChart />

      {/* Risk Indicators - Horizontal Mini Cards */}
      <div>
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white">Top Risk Indicators</h2>
          <p className="text-sm text-gray-400">What's triggering blocks and reviews</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {getRiskIndicators().map((indicator) => {
            const Icon = indicator.icon;
            const maxCount = Math.max(...getRiskIndicators().map(i => i.count), 1);
            const progressPercent = (indicator.count / maxCount) * 100;
            
            return (
              <Card 
                key={indicator.name}
                className="bg-black border border-gray-800 hover:bg-gray-900 hover:border-gray-700 transition-colors"
              >
                <CardContent className="p-4">
                  <div className="flex flex-col gap-3">
                    <Icon className={cn(
                      "h-5 w-5",
                      indicator.type === "warning" ? "text-amber-500" : "text-rose-500"
                    )} />
                    <div>
                      <p className="text-xs text-gray-400 mb-1">{indicator.name}</p>
                      <p className="text-3xl font-bold text-white">{indicator.count}</p>
                    </div>
                    <div className="h-1 rounded-full bg-gray-800 overflow-hidden">
                      <div 
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          indicator.type === "warning" ? "bg-amber-500" : "bg-rose-500"
                        )}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent Leads Table */}
      <Card className="bg-card-elevated border-white/10">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">Recent Leads</CardTitle>
            <p className="text-base text-muted-foreground mt-1">Latest submissions analyzed</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/app/leads")}
            className="gap-2"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {leads.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No leads found</p>
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader className="bg-background-elevated">
                  <TableRow className="hover:bg-background-elevated">
                    <TableHead className="font-semibold">Email</TableHead>
                    <TableHead className="font-semibold">Company</TableHead>
                    <TableHead className="font-semibold">Confidence</TableHead>
                    <TableHead className="font-semibold">Verdict</TableHead>
                    <TableHead className="font-semibold">Time</TableHead>
                    <TableHead className="font-semibold text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads.slice(0, 10).map((lead, index) => (
                    <TableRow
                      key={lead.id}
                      className={cn(
                        "hover:bg-background-hover transition-colors cursor-pointer",
                        index % 2 === 0 && "bg-background-elevated/30"
                      )}
                      onClick={() => {
                        setSelectedLead(lead);
                        setModalOpen(true);
                      }}
                    >
                      <TableCell className="font-mono text-sm">{maskEmail(lead.lead_email)}</TableCell>
                      <TableCell>{lead.lead_company || "—"}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="relative w-12 h-12">
                            <svg className="transform -rotate-90 w-12 h-12">
                              <circle
                                cx="24"
                                cy="24"
                                r="20"
                                stroke="hsl(var(--muted))"
                                strokeWidth="4"
                                fill="none"
                              />
                              <circle
                                cx="24"
                                cy="24"
                                r="20"
                                stroke={
                                  lead.confidence_score >= 80
                                    ? "hsl(var(--success))"
                                    : lead.confidence_score >= 50
                                    ? "hsl(var(--warning))"
                                    : "hsl(var(--danger))"
                                }
                                strokeWidth="4"
                                fill="none"
                                strokeDasharray={`${(lead.confidence_score / 100) * 125.6} 125.6`}
                                strokeLinecap="round"
                              />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                              {lead.confidence_score}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{getActionBadge(lead.action)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(lead.analyzed_at), { addSuffix: true })}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLead(lead);
                            setModalOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Lead Details Modal */}
      <LeadDetailsModal
        lead={selectedLead}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </div>
  );
}
