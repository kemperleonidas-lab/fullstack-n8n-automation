import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import { FlagPill } from "@/components/FlagPill";
import { format } from "date-fns";
import { Search, Download } from "lucide-react";

interface Lead {
  id: string;
  lead_email: string;
  lead_name: string | null;
  lead_company: string | null;
  confidence_score: number;
  detection_flags: any;
  analyzed_at: string;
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
      if (confidenceFilter === "high-risk") {
        filtered = filtered.filter((lead) => lead.confidence_score < 30);
      } else if (confidenceFilter === "suspicious") {
        filtered = filtered.filter(
          (lead) => lead.confidence_score >= 30 && lead.confidence_score < 60
        );
      } else if (confidenceFilter === "valid") {
        filtered = filtered.filter((lead) => lead.confidence_score >= 60);
      }
    }

    setFilteredLeads(filtered);
  };

  const exportToCSV = () => {
    const headers = ["Email", "Name", "Company", "Confidence Score", "Date"];
    const rows = filteredLeads.map((lead) => [
      lead.lead_email,
      lead.lead_name || "",
      lead.lead_company || "",
      lead.confidence_score,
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
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">All Leads</h1>
          <p className="text-muted-foreground mt-1">
            View and filter all analyzed leads
          </p>
        </div>
        <Button onClick={exportToCSV} variant="outline" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by email or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={confidenceFilter} onValueChange={setConfidenceFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by confidence" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Leads</SelectItem>
                <SelectItem value="valid">Valid (60%+)</SelectItem>
                <SelectItem value="suspicious">Suspicious (30-60%)</SelectItem>
                <SelectItem value="high-risk">High Risk (&lt;30%)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Confidence Score</TableHead>
                <TableHead>Flags</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell className="font-medium">{lead.lead_email}</TableCell>
                  <TableCell>{lead.lead_name || "-"}</TableCell>
                  <TableCell>{lead.lead_company || "-"}</TableCell>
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
                  <TableCell>
                    {format(new Date(lead.analyzed_at), "MMM dd, yyyy")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredLeads.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No leads found matching your filters.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
