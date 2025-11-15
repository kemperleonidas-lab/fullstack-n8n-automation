import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Copy, CheckCircle } from "lucide-react";
import { toast } from "sonner";

interface Customer {
  id: string;
  company_name: string;
  plan_tier: string;
  webhook_secret: string;
  monthly_limit: number;
}

export default function Settings() {
  const { user } = useAuth();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [leadsThisMonth, setLeadsThisMonth] = useState(0);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchCustomerData();
    }
  }, [user]);

  const fetchCustomerData = async () => {
    try {
      const { data: customerData, error: customerError } = await supabase
        .from("customers")
        .select("*")
        .eq("user_id", user?.id)
        .single();

      if (customerError) throw customerError;

      setCustomer(customerData);

      const now = new Date();
      const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const { count, error: countError } = await supabase
        .from("analyzed_leads")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user?.id)
        .gte("analyzed_at", firstOfMonth.toISOString());

      if (countError) throw countError;

      setLeadsThisMonth(count || 0);
    } catch (error) {
      console.error("Error fetching customer data:", error);
    } finally {
      setLoading(false);
    }
  };

  const copyWebhookUrl = () => {
    const webhookUrl = `https://n8n-latest-nayl.onrender.com/webhook/33489027-1b7d-444f-9582-a9773debd807/${customer?.id}/lead-validation`;
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    toast.success("Webhook URL copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading || !customer) {
    return <div>Loading...</div>;
  }

  const usagePercentage = (leadsThisMonth / customer.monthly_limit) * 100;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and integration settings</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Webhook Configuration</CardTitle>
          <CardDescription>
            Use this URL in your Typeform, Tally, or any form's webhook settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Webhook URL</Label>
            <div className="flex gap-2">
              <Input
                value={`https://n8n-latest-nayl.onrender.com/webhook/33489027-1b7d-444f-9582-a9773debd807/${customer?.id}/lead-validation`}
                readOnly
                className="font-mono text-sm"
              />
              <Button onClick={copyWebhookUrl} variant="outline" size="icon">
                {copied ? <CheckCircle className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Add this webhook to your form tool (Typeform, Tally, etc.) to automatically analyze all submissions.
            </p>
          </div>
          <div className="space-y-2">
            <Label>Webhook Secret</Label>
            <Input
              value={customer.webhook_secret}
              readOnly
              className="font-mono text-sm"
            />
            <p className="text-sm text-muted-foreground">
              Include this secret in your webhook headers for authentication
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Company Name</Label>
              <p className="text-sm text-muted-foreground mt-1">{customer.company_name}</p>
            </div>
            <Badge variant="outline" className="bg-primary/10 text-primary">
              {customer.plan_tier.charAt(0).toUpperCase() + customer.plan_tier.slice(1)}
            </Badge>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Usage This Month</Label>
              <span className="text-sm font-medium">
                {leadsThisMonth} / {customer.monthly_limit} leads
              </span>
            </div>
            <Progress value={usagePercentage} className="h-2" />
            {usagePercentage > 80 && (
              <p className="text-sm text-warning">
                You're approaching your monthly limit. Consider upgrading your plan.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Alert Preferences</CardTitle>
          <CardDescription>Configure notifications for suspicious leads</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Email Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Receive email when a suspicious lead is detected
              </p>
            </div>
            <Switch />
          </div>
          <div className="space-y-2">
            <Label>Alert Threshold</Label>
            <Input type="number" placeholder="30" min="0" max="100" />
            <p className="text-sm text-muted-foreground">
              Get alerted when confidence score is below this percentage
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
