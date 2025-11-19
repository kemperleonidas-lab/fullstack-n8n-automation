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
  webhook_url: string | null;
  webhook_alerts_enabled: boolean;
}

export default function Settings() {
  const { user } = useAuth();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [leadsThisMonth, setLeadsThisMonth] = useState(0);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookAlertsEnabled, setWebhookAlertsEnabled] = useState(false);
  const [saving, setSaving] = useState(false);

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
      setWebhookUrl(customerData.webhook_url || "");
      setWebhookAlertsEnabled(customerData.webhook_alerts_enabled || false);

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
    const webhookUrl = `https://n8n-latest-nayl.onrender.com/webhook/33489027-1b7d-444f-9582-a9773debd807/${user?.id}/lead-validation`;
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    toast.success("Webhook URL copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const validateWebhookUrl = (url: string): boolean => {
    if (!url) return false;
    
    try {
      const parsed = new URL(url);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const testWebhook = async () => {
    if (!validateWebhookUrl(webhookUrl)) {
      toast.error("Please enter a valid HTTPS webhook URL");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: "✅ Test Alert from SLF",
          blocks: [
            {
              type: "section",
              text: {
                type: "mrkdwn",
                text: "*✅ Webhook Connected Successfully!*\n\nThis is a test alert from your lead validation system. You'll receive notifications here when leads need your attention."
              }
            }
          ]
        }),
      });

      if (response.ok) {
        toast.success("Test alert sent! Check your webhook destination.");
      } else {
        toast.error("Failed to send test alert. Please check your webhook URL.");
      }
    } catch (error) {
      console.error("Error testing webhook:", error);
      toast.error("Could not connect to webhook. Please verify the URL is correct.");
    } finally {
      setSaving(false);
    }
  };

  const saveWebhookSettings = async () => {
    if (webhookAlertsEnabled && !validateWebhookUrl(webhookUrl)) {
      toast.error("Please enter a valid HTTPS webhook URL");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("customers")
        .update({
          webhook_url: webhookAlertsEnabled ? webhookUrl : null,
          webhook_alerts_enabled: webhookAlertsEnabled,
        })
        .eq("user_id", user?.id);

      if (error) throw error;

      toast.success("Webhook settings saved successfully");
      await fetchCustomerData();
    } catch (error) {
      console.error("Error saving webhook settings:", error);
      toast.error("Failed to save webhook settings");
    } finally {
      setSaving(false);
    }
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
                value={`https://n8n-latest-nayl.onrender.com/webhook/33489027-1b7d-444f-9582-a9773debd807/${user?.id}/lead-validation`}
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
              <Label className="text-gray-300">Usage This Month</Label>
              <span className="text-sm font-medium text-white">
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

      {customer.plan_tier === "pro" ? (
        <Card>
          <CardHeader>
            <CardTitle>Webhook Alerts (Pro Feature Only)</CardTitle>
            <CardDescription>
              Send <span className="text-primary font-medium">real-time</span> alerts{" "}
              <span className="text-primary font-medium">when</span> leads need your attention
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Enable Webhook Alerts</Label>
              </div>
              <Switch
                checked={webhookAlertsEnabled}
                onCheckedChange={setWebhookAlertsEnabled}
              />
            </div>
            
            <div className="space-y-2">
              <Label>Webhook URL</Label>
              <Input
                type="url"
                placeholder="https://hooks.slack.com/services/..."
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                disabled={!webhookAlertsEnabled}
                className={webhookAlertsEnabled && webhookUrl && !validateWebhookUrl(webhookUrl) ? "border-destructive" : ""}
              />
              <div className="flex items-start gap-2 text-sm text-muted-foreground bg-muted/50 p-3 rounded-md">
                <span className="text-primary">ℹ️</span>
                <p>
                  We'll send POST requests <span className="text-primary font-medium">to</span> this URL{" "}
                  <span className="text-primary font-medium">when</span> leads{" "}
                  <span className="text-primary font-medium">match</span> your alert criteria. Compatible{" "}
                  <span className="text-primary font-medium">with</span> Slack, Discord, Microsoft Teams, Zapier, Make,{" "}
                  <span className="text-primary font-medium">and any</span> webhook receiver.
                </p>
              </div>
              {webhookAlertsEnabled && webhookUrl && !validateWebhookUrl(webhookUrl) && (
                <p className="text-sm text-destructive">
                  Webhook URL must start with https://
                </p>
              )}
            </div>

            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={testWebhook} 
                disabled={!webhookAlertsEnabled || saving || !webhookUrl}
              >
                Test Webhook
              </Button>
              <Button 
                onClick={saveWebhookSettings} 
                disabled={saving || (webhookAlertsEnabled && !validateWebhookUrl(webhookUrl))}
              >
                {saving ? "Saving..." : "Save Settings"}
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Webhook Alerts (Pro Feature) 🔒</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Get real-time alerts when suspicious leads need your attention.
            </p>
            <Button className="w-full sm:w-auto">Upgrade to Pro</Button>
            <div className="space-y-2 pt-4 border-t">
              <p className="font-medium">Available on Pro plan:</p>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>✓ Real-time Slack/Discord alerts</li>
                <li>✓ Instant notification on suspicious leads</li>
                <li>✓ Never miss a lead that needs review</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
