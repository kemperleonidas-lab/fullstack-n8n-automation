import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Eye,
  BarChart3,
  ArrowRight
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
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { LeadDetailsModal } from "@/components/LeadDetailsModal";
import { useNavigate } from "react-router-dom";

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

    // Calculate weekly changes (last 7 days vs previous 7 days)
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
      { name: "High Quality (80-100)", value: highQuality, color: "hsl(142 71% 45%)" },
      { name: "Suspicious (50-79)", value: suspicious, color: "hsl(28 90% 44%)" },
      { name: "High Risk (0-49)", value: highRisk, color: "hsl(0 72% 51%)" },
    ];
  };

  const getRiskIndicators = () => {
    const indicators = [
      { name: "Disposable Email", count: 0 },
      { name: "New Domain (<30 days)", count: 0 },
      { name: "AI-Generated Content", count: 0 },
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

    return indicators.filter(i => i.count > 0);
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
          <Badge className="bg-success/10 text-success border-success/20">
            <CheckCircle className="h-3 w-3 mr-1" />
            PASS
          </Badge>
        );
      case "REVIEW":
        return (
          <Badge className="bg-warning/10 text-warning border-warning/20">
            <AlertTriangle className="h-3 w-3 mr-1" />
            REVIEW
          </Badge>
        );
      case "BLOCK":
        return (
          <Badge className="bg-danger/10 text-danger border-danger/20">
            <XCircle className="h-3 w-3 mr-1" />
            BLOCK
          </Badge>
        );
      default:
        return <Badge variant="outline">UNKNOWN</Badge>;
    }
  };

  const getConfidenceBadge = (score: number) => {
    let colorClass = "";
    if (score >= 80) colorClass = "text-success";
    else if (score >= 50) colorClass = "text-warning";
    else colorClass = "text-danger";

    return (
      <div className={`font-mono font-semibold ${colorClass}`}>
        {score}/100
      </div>
    );
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-10 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const confidenceData = getConfidenceDistribution();
  const riskData = getRiskIndicators();
  const recentLeads = leads.slice(0, 10);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 animate-fade-in">
      {/* Hero Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Leads Card */}
        <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Leads
            </CardTitle>
            <BarChart3 className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-foreground">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-2 flex items-center">
              <TrendingUp className={`h-3 w-3 mr-1 ${stats.weeklyChange.total >= 0 ? 'text-success' : 'text-danger'}`} />
              {stats.weeklyChange.total >= 0 ? '+' : ''}{stats.weeklyChange.total} this week
            </p>
          </CardContent>
        </Card>

        {/* High Quality Card */}
        <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border-l-4 border-l-success">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              High Quality Leads
            </CardTitle>
            <CheckCircle className="h-5 w-5 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-success">
              {stats.highQuality} <span className="text-xl">({stats.highQualityPercent}%)</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-muted-foreground flex items-center">
                <TrendingUp className={`h-3 w-3 mr-1 ${stats.weeklyChange.highQuality >= 0 ? 'text-success' : 'text-danger'}`} />
                {stats.weeklyChange.highQuality >= 0 ? '+' : ''}{stats.weeklyChange.highQuality} this week
              </p>
              <Badge className="bg-success text-success-foreground">PASS</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Suspicious Card */}
        <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border-l-4 border-l-warning">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Suspicious Leads
            </CardTitle>
            <AlertTriangle className="h-5 w-5 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-warning">
              {stats.suspicious} <span className="text-xl">({stats.suspiciousPercent}%)</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-muted-foreground flex items-center">
                <TrendingUp className={`h-3 w-3 mr-1 ${stats.weeklyChange.suspicious >= 0 ? 'text-warning' : 'text-success'}`} />
                {stats.weeklyChange.suspicious >= 0 ? '+' : ''}{stats.weeklyChange.suspicious} this week
              </p>
              <Badge className="bg-warning text-warning-foreground">REVIEW</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Blocked Card */}
        <Card className="shadow-lg hover:shadow-xl transition-all duration-300 border-l-4 border-l-danger">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Blocked Leads
            </CardTitle>
            <XCircle className="h-5 w-5 text-danger" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-danger">
              {stats.blocked} <span className="text-xl">({stats.blockedPercent}%)</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-muted-foreground flex items-center">
                <TrendingUp className={`h-3 w-3 mr-1 ${stats.weeklyChange.blocked >= 0 ? 'text-danger' : 'text-success'}`} />
                {stats.weeklyChange.blocked >= 0 ? '+' : ''}{stats.weeklyChange.blocked} this week
              </p>
              <Badge className="bg-danger text-danger-foreground">BLOCKED</Badge>
            </div>
            <p className="text-xs text-success mt-1">~${stats.blocked * 50} saved</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Confidence Score Distribution - Donut Chart */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-foreground">
              Confidence Score Distribution
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              How your leads are distributed by quality
            </p>
          </CardHeader>
          <CardContent>
            {stats.total === 0 ? (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No leads yet. Connect your form to start tracking!</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col lg:flex-row items-center gap-8">
                <div className="flex-1 w-full">
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={confidenceData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        animationBegin={0}
                        animationDuration={800}
                      >
                        {confidenceData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="text-center -mt-44 pointer-events-none">
                    <div className="text-3xl font-bold text-foreground">{stats.total}</div>
                    <div className="text-sm text-muted-foreground">Total Leads</div>
                  </div>
                </div>
                <div className="space-y-4 flex-1">
                  {confidenceData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm font-medium text-foreground">
                          {item.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-foreground">
                          {item.value} leads
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {stats.total > 0 ? Math.round((item.value / stats.total) * 100) : 0}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Risk Indicators - Horizontal Bar Chart */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-foreground">
              Top Risk Indicators
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              What's triggering blocks and reviews
            </p>
          </CardHeader>
          <CardContent>
            {riskData.length === 0 ? (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <CheckCircle className="h-12 w-12 mx-auto mb-3 text-success opacity-50" />
                  <p>No risk indicators detected!</p>
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={riskData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={150} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="hsl(0 72% 51%)"
                    radius={[0, 8, 8, 0]}
                    animationBegin={0}
                    animationDuration={800}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Leads Table */}
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl font-semibold text-foreground">
              Recent Leads
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Last 10 submissions
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/all-leads")}
            className="gap-2"
          >
            View All
            <ArrowRight className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {recentLeads.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No leads yet. Connect your form to start tracking!</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Verdict</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentLeads.map((lead) => (
                    <TableRow
                      key={lead.id}
                      className="hover:bg-muted/50 transition-colors"
                    >
                      <TableCell className="font-mono text-sm">
                        {maskEmail(lead.lead_email)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {lead.lead_company || "-"}
                      </TableCell>
                      <TableCell>
                        {getConfidenceBadge(lead.confidence_score)}
                      </TableCell>
                      <TableCell>{getActionBadge(lead.action)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(lead.analyzed_at), {
                          addSuffix: true,
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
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

      {selectedLead && (
        <LeadDetailsModal
          lead={selectedLead}
          open={modalOpen}
          onOpenChange={setModalOpen}
        />
      )}
    </div>
  );
}
