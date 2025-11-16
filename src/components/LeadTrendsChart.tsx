import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import { ArrowUp, ArrowDown, Minus, Lock, TrendingUp, AlertTriangle, XCircle, Target } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

type GraphType = "all" | "high_quality" | "suspicious" | "blocked";
type TimeFrame = "7" | "30" | "90" | "all";

interface DailyData {
  date: string;
  count: number;
  all: number;
  high_quality: number;
  suspicious: number;
  blocked: number;
}

interface MetricData {
  count: number;
  change: number;
  isPositive: boolean;
}

interface MetricsMap {
  all: MetricData;
  high_quality: MetricData;
  suspicious: MetricData;
  blocked: MetricData;
}

const graphColors = {
  all: "#8b5cf6",
  high_quality: "#10b981",
  suspicious: "#f59e0b",
  blocked: "#ef4444",
};

const graphLabels = {
  all: "All Leads",
  high_quality: "High Quality",
  suspicious: "Suspicious",
  blocked: "Blocked",
};

export function LeadTrendsChart() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [graphType, setGraphType] = useState<GraphType>("all");
  const [timeFrame, setTimeFrame] = useState<TimeFrame>("7");
  const [chartData, setChartData] = useState<DailyData[]>([]);
  const [metrics, setMetrics] = useState<MetricsMap>({
    all: { count: 0, change: 0, isPositive: true },
    high_quality: { count: 0, change: 0, isPositive: true },
    suspicious: { count: 0, change: 0, isPositive: true },
    blocked: { count: 0, change: 0, isPositive: true },
  });
  const [planTier, setPlanTier] = useState<string>("starter");
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  useEffect(() => {
    if (user) {
      fetchPlanTier();
      fetchLeadsData();
    }
  }, [user, timeFrame]);

  const fetchPlanTier = async () => {
    try {
      const { data, error } = await supabase
        .from("customers")
        .select("plan_tier")
        .eq("user_id", user?.id)
        .single();

      if (error) throw error;
      setPlanTier(data?.plan_tier || "starter");
    } catch (error) {
      console.error("Error fetching plan tier:", error);
    }
  };

  const fetchLeadsData = async () => {
    try {
      const days = timeFrame === "all" ? 365 : parseInt(timeFrame);
      const startDate = subDays(new Date(), days);
      const previousStartDate = subDays(startDate, days);

      // Fetch current period data
      const { data: currentData, error: currentError } = await supabase
        .from("analyzed_leads")
        .select("analyzed_at, action")
        .eq("user_id", user?.id)
        .gte("analyzed_at", startDate.toISOString())
        .order("analyzed_at", { ascending: true });

      if (currentError) throw currentError;

      // Fetch previous period data for comparison
      const { data: previousData, error: previousError } = await supabase
        .from("analyzed_leads")
        .select("analyzed_at, action")
        .eq("user_id", user?.id)
        .gte("analyzed_at", previousStartDate.toISOString())
        .lt("analyzed_at", startDate.toISOString());

      if (previousError) throw previousError;

      // Process data into daily counts
      const dailyMap = new Map<string, DailyData>();
      
      // Initialize all dates in range
      for (let i = 0; i < days; i++) {
        const date = subDays(new Date(), i);
        const dateKey = format(date, "MMM dd");
        dailyMap.set(dateKey, {
          date: dateKey,
          count: 0,
          all: 0,
          high_quality: 0,
          suspicious: 0,
          blocked: 0,
        });
      }

      // Fill in actual data
      currentData?.forEach((lead) => {
        const dateKey = format(new Date(lead.analyzed_at), "MMM dd");
        const entry = dailyMap.get(dateKey);
        if (entry) {
          entry.all++;
          if (lead.action === "PASS") entry.high_quality++;
          else if (lead.action === "REVIEW") entry.suspicious++;
          else if (lead.action === "BLOCK") entry.blocked++;
          entry.count = entry.all;
        }
      });

      const sortedData = Array.from(dailyMap.values()).reverse();
      setChartData(sortedData);

      // Calculate metrics and changes
      const currentMetrics = {
        all: currentData?.length || 0,
        high_quality: currentData?.filter((l) => l.action === "PASS").length || 0,
        suspicious: currentData?.filter((l) => l.action === "REVIEW").length || 0,
        blocked: currentData?.filter((l) => l.action === "BLOCK").length || 0,
      };

      const previousMetrics = {
        all: previousData?.length || 0,
        high_quality: previousData?.filter((l) => l.action === "PASS").length || 0,
        suspicious: previousData?.filter((l) => l.action === "REVIEW").length || 0,
        blocked: previousData?.filter((l) => l.action === "BLOCK").length || 0,
      };

      const calculateChange = (current: number, previous: number) => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return Math.round(((current - previous) / previous) * 100);
      };

      setMetrics({
        all: {
          count: currentMetrics.all,
          change: calculateChange(currentMetrics.all, previousMetrics.all),
          isPositive: currentMetrics.all >= previousMetrics.all,
        },
        high_quality: {
          count: currentMetrics.high_quality,
          change: calculateChange(currentMetrics.high_quality, previousMetrics.high_quality),
          isPositive: currentMetrics.high_quality >= previousMetrics.high_quality,
        },
        suspicious: {
          count: currentMetrics.suspicious,
          change: calculateChange(currentMetrics.suspicious, previousMetrics.suspicious),
          isPositive: currentMetrics.suspicious <= previousMetrics.suspicious,
        },
        blocked: {
          count: currentMetrics.blocked,
          change: calculateChange(currentMetrics.blocked, previousMetrics.blocked),
          isPositive: currentMetrics.blocked <= previousMetrics.blocked,
        },
      });
    } catch (error) {
      console.error("Error fetching leads data:", error);
    }
  };

  const handleTimeFrameChange = (value: TimeFrame) => {
    if ((value === "90" || value === "all") && planTier === "starter") {
      setShowUpgradeModal(true);
      return;
    }
    setTimeFrame(value);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#1a1a1a] border border-border-hover rounded-lg p-3 shadow-xl">
          <p className="text-sm text-muted-foreground mb-1">{data.date}</p>
          <p className="text-lg font-bold" style={{ color: graphColors[graphType] }}>
            {graphType === "all" ? data.all : data[graphType]} leads
          </p>
        </div>
      );
    }
    return null;
  };

  const MetricRow = ({ 
    type, 
    icon: Icon, 
    label, 
    data 
  }: { 
    type: GraphType; 
    icon: any; 
    label: string; 
    data: MetricData;
  }) => {
    const isSelected = graphType === type;
    const TrendIcon = data.change === 0 ? Minus : data.isPositive ? ArrowUp : ArrowDown;
    const trendColor = data.change === 0 ? "text-muted-foreground" : data.isPositive ? "text-success" : "text-danger";

    return (
      <div 
        className={`py-3 px-3 -mx-3 rounded-lg transition-all cursor-pointer ${
          isSelected ? "bg-white/5 border-l-2 border-primary" : "hover:bg-white/[0.02]"
        }`}
        onClick={() => setGraphType(type)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4" style={{ color: graphColors[type] }} />
            <span className={`text-sm ${isSelected ? "font-semibold" : "font-medium"}`}>
              {label}
            </span>
          </div>
          <div className="text-right">
            <p className={`text-lg font-bold ${isSelected ? "text-foreground" : ""}`}>
              {data.count}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 mt-1 ml-6">
          <TrendIcon className={`h-3 w-3 ${trendColor}`} />
          <span className={`text-xs ${trendColor}`}>
            {Math.abs(data.change)}%
          </span>
          <span className="text-xs text-muted-foreground">this period</span>
        </div>
      </div>
    );
  };

  return (
    <>
      <Card style={{ backgroundColor: "#141414" }} className="border-white/10">
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <div>
              <CardTitle className="text-xl text-white">Lead Trends Over Time</CardTitle>
              <p className="text-sm text-gray-400 mt-1">Track lead quality patterns and trends</p>
            </div>
          </div>

          <div className="flex gap-3 flex-wrap">
            <Select value={graphType} onValueChange={(v) => setGraphType(v as GraphType)}>
              <SelectTrigger className="w-[160px] bg-[#1f1f1f] border-white/10 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#1f1f1f] border-white/10">
                <SelectItem value="all">All Leads</SelectItem>
                <SelectItem value="high_quality">High Quality</SelectItem>
                <SelectItem value="suspicious">Suspicious</SelectItem>
                <SelectItem value="blocked">Blocked</SelectItem>
              </SelectContent>
            </Select>

            <Select value={timeFrame} onValueChange={handleTimeFrameChange}>
              <SelectTrigger className="w-[160px] bg-[#1f1f1f] border-white/10 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#1f1f1f] border-white/10">
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90" disabled={planTier === "starter"}>
                  <div className="flex items-center gap-2">
                    Last 90 days
                    {planTier === "starter" && <Lock className="h-3 w-3" />}
                  </div>
                </SelectItem>
                <SelectItem value="all" disabled={planTier === "starter"}>
                  <div className="flex items-center gap-2">
                    All time
                    {planTier === "starter" && <Lock className="h-3 w-3" />}
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
            {/* Chart */}
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={graphColors[graphType]} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={graphColors[graphType]} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" />
                  <XAxis
                    dataKey="date"
                    stroke="#6b7280"
                    tick={{ fill: "#9ca3af", fontSize: 12 }}
                    tickLine={{ stroke: "#4b5563" }}
                  />
                  <YAxis
                    stroke="#6b7280"
                    tick={{ fill: "#9ca3af", fontSize: 12 }}
                    tickLine={{ stroke: "#4b5563" }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey={graphType === "all" ? "all" : graphType}
                    stroke={graphColors[graphType]}
                    strokeWidth={2}
                    fill="url(#colorGradient)"
                    animationDuration={500}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Stats Summary */}
            <div className="bg-white/[0.03] rounded-lg p-4 border border-white/5">
              <h3 className="text-sm font-semibold text-white mb-4">Metrics Summary</h3>
              <div className="space-y-1">
                <MetricRow
                  type="all"
                  icon={Target}
                  label="All Leads"
                  data={metrics.all}
                />
                <MetricRow
                  type="high_quality"
                  icon={TrendingUp}
                  label="High Quality"
                  data={metrics.high_quality}
                />
                <MetricRow
                  type="suspicious"
                  icon={AlertTriangle}
                  label="Suspicious"
                  data={metrics.suspicious}
                />
                <MetricRow
                  type="blocked"
                  icon={XCircle}
                  label="Blocked"
                  data={metrics.blocked}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Modal */}
      <Dialog open={showUpgradeModal} onOpenChange={setShowUpgradeModal}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              Pro Feature
            </DialogTitle>
            <DialogDescription>
              View historical data beyond 30 days with the Pro plan
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUpgradeModal(false)}>
              Cancel
            </Button>
            <Button onClick={() => navigate("/app/billing")}>
              Upgrade to Pro
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
