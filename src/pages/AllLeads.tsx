import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FlagPill } from "@/components/FlagPill";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { format } from "date-fns";
import { Search, Download } from "lucide-react";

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
  email_score: number | null;
  domain_age_score: number | null;
  ai_detection_score: number | null;
  business_verification_score: number | null;
  detailed_explanation?: string | null;
}

export default function AllLeads() {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [confidenceFilter, setConfidenceFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchLeads();
    }
  }, [user]);

  useEffect(() => {
    filterLeads();
  }, [searchQuery, confidenceFilter, leads]);

  const fetchLeads = async () => {
    try {
      const { data, error } = await supabase
        .from("analyzed_leads")
        .select("*")
        .order("analyzed_at", { ascending: false });

      if (error) throw error;

      setLeads(data || []);
    } catch (error) {
      console.error("Error fetching leads:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterLeads = () => {
    let filtered = [...leads];

    if (searchQuery) {
      filtered = filtered.filter(
        (lead) =>
          lead.lead_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          lead.lead_company?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (confidenceFilter !== "all") {
      if (confidenceFilter === "high") {
        filtered = filtered.filter((lead) => lead.confidence_score >= 70);
      } else if (confidenceFilter === "medium") {
        filtered = filtered.filter((lead) => lead.confidence_score >= 40 && lead.confidence_score < 70);
      } else if (confidenceFilter === "low") {
        filtered = filtered.filter((lead) => lead.confidence_score < 40);
      }
    }

    setFilteredLeads(filtered);
  };

  const exportToCSV = () => {
    const headers = ["Email", "Name", "Company", "Confidence Score", "Likely Fake", "Date"];
    const rows = filteredLeads.map((lead) => [
      lead.lead_email,
      lead.lead_name || "",
      lead.lead_company || "",
      lead.confidence_score,
      lead.is_likely_fake ? "Yes" : "No",
      format(new Date(lead.analyzed_at), "yyyy-MM-dd HH:mm:ss"),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96"><p className="text-lg text-muted-foreground">Loading...</p></div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-bold text-foreground mb-3 tracking-tight">All Leads</h1>
          <p className="text-lg text-muted-foreground">
            View and filter all analyzed leads
          </p>
        </div>
        <Button onClick={exportToCSV} className="bg-white text-black hover:bg-white/90 px-6 py-5 text-base font-medium gap-2">
          <Download className="h-5 w-5" />
          Export CSV
        </Button>
      </div>

      <Card className="bg-card-elevated border-white/10">
        <CardHeader>
          <CardTitle className="text-2xl font-bold mb-6">Filters</CardTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by email or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 text-base"
              />
            </div>
            <Select value={confidenceFilter} onValueChange={setConfidenceFilter}>
              <SelectTrigger className="w-full md:w-56 h-12">
                <SelectValue placeholder="Filter by confidence" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Leads</SelectItem>
                <SelectItem value="high">High Confidence (70+)</SelectItem>
                <SelectItem value="medium">Medium Confidence (40-69)</SelectItem>
                <SelectItem value="low">Low Confidence (&lt;40)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-white/10 overflow-hidden">
            <Table>
              <TableHeader className="bg-background-elevated">
                <TableRow className="hover:bg-background-elevated">
                  <TableHead className="font-semibold">Email</TableHead>
                  <TableHead className="font-semibold">Name</TableHead>
                  <TableHead className="font-semibold">Company</TableHead>
                  <TableHead className="font-semibold">Confidence</TableHead>
                  <TableHead className="font-semibold">Flags</TableHead>
                  <TableHead className="font-semibold">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLeads.map((lead, index) => (
                  <TableRow 
                    key={lead.id}
                    className={index % 2 === 0 ? "bg-background-elevated/30" : ""}
                  >
                    <TableCell className="font-medium font-mono text-sm">{lead.lead_email}</TableCell>
                    <TableCell>{lead.lead_name || "—"}</TableCell>
                    <TableCell>{lead.lead_company || "—"}</TableCell>
                    <TableCell>
                      <ConfidenceBadge score={lead.confidence_score} />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(lead.detection_flags || {})
                          .filter(([_, value]) => value)
                          .map(([key]) => (
                            <FlagPill key={key} flag={key} />
                          ))}
                        {Object.values(lead.detection_flags || {}).every((v) => !v) && (
                          <span className="text-muted-foreground text-sm">None</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(lead.analyzed_at), "MMM dd, yyyy")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {filteredLeads.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-lg">No leads found matching your filters.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
