import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, AlertTriangle, CheckCircle, XCircle, Search, Download, Eye } from "lucide-react";
import { FlagPill } from "@/components/FlagPill";
import { format } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { LeadDetailsModal } from "@/components/LeadDetailsModal";

interface Lead {
  id: string;
  lead_email: string;
  lead_name: string | null;
  lead_company: string | null;
  confidence_score: number;
  detection_flags: any;
  analyzed_at: string;
}

export default function Overview() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    highQuality: 0,
    highQualityPercent: 0,
    suspicious: 0,
    suspiciousPercent: 0,
    blocked: 0,
    blockedPercent: 0,
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [qualityFilter, setQualityFilter] = useState("all");
  const [dateRange, setDateRange] = useState("30");

  useEffect(() => {
    if (user) {
      fetchLeads();
      subscribeToLeads();
    }
  }, [user]);

  useEffect(() => {
    applyFilters();
  }, [leads, searchQuery, qualityFilter, dateRange]);

  const fetchLeads = async () => {
    try {
      const { data: customerData } = await supabase
        .from("customers")
        .select("id")
        .eq("user_id", user?.id)
        .single();

      if (!customerData) return;

      const { data, error } = await supabase
        .from("analyzed_leads")
        .select("*")
        .eq("customer_id", customerData.id)
        .order("analyzed_at", { ascending: false });

      if (error) throw error;

      setLeads(data || []);
      calculateStats(data || []);
      generateChartData(data || []);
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
    const highQuality = data.filter((lead) => lead.confidence_score >= 80).length;
    const suspicious = data.filter((lead) => lead.confidence_score >= 50 && lead.confidence_score < 80).length;
    const blocked = data.filter((lead) => lead.confidence_score < 50).length;

    setStats({
      total,
      highQuality,
      highQualityPercent: total > 0 ? Math.round((highQuality / total) * 100) : 0,
      suspicious,
      suspiciousPercent: total > 0 ? Math.round((suspicious / total) * 100) : 0,
      blocked,
      blockedPercent: total > 0 ? Math.round((blocked / total) * 100) : 0,
    });
  };

  const applyFilters = () => {
    let filtered = [...leads];

    // Date range filter
    const daysAgo = parseInt(dateRange);
    if (daysAgo > 0) {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysAgo);
      filtered = filtered.filter((lead) => new Date(lead.analyzed_at) >= cutoffDate);
    }

    // Quality filter
    if (qualityFilter !== "all") {
      if (qualityFilter === "high") {
        filtered = filtered.filter((lead) => lead.confidence_score >= 80);
      } else if (qualityFilter === "suspicious") {
        filtered = filtered.filter((lead) => lead.confidence_score >= 50 && lead.confidence_score < 80);
      } else if (qualityFilter === "blocked") {
        filtered = filtered.filter((lead) => lead.confidence_score < 50);
      }
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (lead) =>
          lead.lead_email.toLowerCase().includes(query) ||
          (lead.lead_company && lead.lead_company.toLowerCase().includes(query)) ||
          (lead.lead_name && lead.lead_name.toLowerCase().includes(query))
      );
    }

    setFilteredLeads(filtered);
  };

  const handleViewDetails = (lead: Lead) => {
    setSelectedLead(lead);
    setModalOpen(true);
  };

  const handleExportCSV = () => {
    const headers = ["Email", "Name", "Company", "Score", "Date"];
    const rows = filteredLeads.map((lead) => [
      lead.lead_email,
      lead.lead_name || "-",
      lead.lead_company || "-",
      lead.confidence_score,
      format(new Date(lead.analyzed_at), "MMM dd, yyyy"),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-export-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) {
      return (
        <Badge variant="outline" className="bg-success/10 text-success border-success/20">
          {score}
        </Badge>
      );
    }
    if (score >= 50) {
      return (
        <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
          {score}
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="bg-danger/10 text-danger border-danger/20">
        {score}
      </Badge>
    );
  };

  const generateChartData = (data: Lead[]) => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (29 - i));
      return date.toISOString().split("T")[0];
    });

    const chartData = last30Days.map((date) => {
      const dayLeads = data.filter(
        (lead) => lead.analyzed_at.split("T")[0] === date
      );

      return {
        date: format(new Date(date), "MMM dd"),
        valid: dayLeads.filter((l) => l.confidence_score >= 60).length,
        suspicious: dayLeads.filter((l) => l.confidence_score >= 30 && l.confidence_score < 60).length,
        fake: dayLeads.filter((l) => l.confidence_score < 30).length,
        total: dayLeads.length,
      };
    });

    setChartData(chartData);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Overview</h1>
        <p className="text-muted-foreground mt-1">Monitor your lead validation performance</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Leads"
          value={stats.total}
          icon={TrendingUp}
          variant="default"
        />
        <StatCard
          title="High Quality Leads"
          value={`${stats.highQuality} (${stats.highQualityPercent}%)`}
          icon={CheckCircle}
          variant="success"
        />
        <StatCard
          title="Suspicious Leads"
          value={`${stats.suspicious} (${stats.suspiciousPercent}%)`}
          icon={AlertTriangle}
          variant="warning"
        />
        <StatCard
          title="Blocked Leads"
          value={`${stats.blocked} (${stats.blockedPercent}%)`}
          icon={XCircle}
          variant="danger"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lead Quality Over Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="date" className="text-muted-foreground" />
              <YAxis className="text-muted-foreground" />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="valid" stroke="hsl(var(--success))" name="Valid Leads" strokeWidth={2} />
              <Line type="monotone" dataKey="suspicious" stroke="hsl(var(--warning))" name="Suspicious" strokeWidth={2} />
              <Line type="monotone" dataKey="fake" stroke="hsl(var(--danger))" name="High Risk" strokeWidth={2} />
              <Line type="monotone" dataKey="total" stroke="hsl(var(--muted-foreground))" name="Total" strokeWidth={2} strokeDasharray="5 5" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Leads</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by email or company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={qualityFilter} onValueChange={setQualityFilter}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter by quality" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Leads</SelectItem>
                  <SelectItem value="high">High Quality</SelectItem>
                  <SelectItem value="suspicious">Suspicious</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                  <SelectItem value="0">All time</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleExportCSV} variant="outline" className="w-full md:w-auto">
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>

            {/* Table */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Flags</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLeads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      No leads found matching your filters
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLeads.slice(0, 10).map((lead) => (
                    <TableRow 
                      key={lead.id} 
                      className="cursor-pointer hover:bg-muted/50"
                      onClick={() => handleViewDetails(lead)}
                    >
                      <TableCell className="font-medium">{lead.lead_email}</TableCell>
                      <TableCell>{lead.lead_company || "-"}</TableCell>
                      <TableCell>{getScoreBadge(lead.confidence_score)}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(lead.detection_flags || {})
                            .filter(([_, value]) => value)
                            .map(([key]) => (
                              <FlagPill key={key} flag={key} />
                            ))}
                        </div>
                      </TableCell>
                      <TableCell>{format(new Date(lead.analyzed_at), "MMM dd, yyyy")}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewDetails(lead);
                          }}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <LeadDetailsModal
        lead={selectedLead}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </div>
  );
}
