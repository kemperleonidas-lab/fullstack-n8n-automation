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
  Target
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
      { name: "Disposable Email", count: 0 },
      { name: "New Domain", count: 0 },
      { name: "AI Content", count: 0 },
      { name: "Failed Validation", count: 0 },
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
          } else if (flag.toLowerCase().includes("validation") || flag.toLowerCase().includes("invalid")) {
            indicators[3].count++;
          }
        });
      }
    });

    return indicators.filter(i => i.count > 0).sort((a, b) => b.count - a.count);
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
          <h1 className="text-3xl font-bold text-foreground mb-1">Dashboard</h1>
          <p className="text-muted-foreground">Monitor your lead validation performance</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Leads"
          value={stats.total}
          icon={Target}
          variant="primary"
          subtitle={`${stats.highQualityPercent}% high quality`}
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
          trend={{
            value: Math.abs(stats.weeklyChange.blocked),
            isPositive: stats.weeklyChange.blocked <= 0,
            label: "this week"
          }}
        />
      </div>

      {/* Lead Trends Over Time */}
      <LeadTrendsChart />

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Confidence Distribution - Donut Chart */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-xl">Confidence Score Distribution</CardTitle>
            <p className="text-sm text-muted-foreground">Quality breakdown of your leads</p>
          </CardHeader>
          <CardContent>
            {stats.total === 0 ? (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No leads yet</p>
                </div>
              </div>
            ) : (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getConfidenceDistribution()}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {getConfidenceDistribution().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36}
                      formatter={(value, entry: any) => (
                        <span className="text-sm text-foreground">{value}: {entry.payload.value}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Risk Indicators - Horizontal Bar Chart */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-xl">Top Risk Indicators</CardTitle>
            <p className="text-sm text-muted-foreground">What's triggering blocks and reviews</p>
          </CardHeader>
          <CardContent>
            {getRiskIndicators().length === 0 ? (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No risk indicators detected</p>
                </div>
              </div>
            ) : (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getRiskIndicators()} layout="vertical">
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                    <YAxis 
                      type="category" 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))"
                      width={120}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar 
                      dataKey="count" 
                      fill="hsl(var(--danger))"
                      radius={[0, 8, 8, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Leads Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl">Recent Leads</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">Your latest analyzed submissions</p>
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
