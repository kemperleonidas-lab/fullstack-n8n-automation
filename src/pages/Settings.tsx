import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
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
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  const usagePercentage = (leadsThisMonth / customer.monthly_limit) * 100;
  const getProgressColor = () => {
    if (usagePercentage > 95) return "bg-rose-500";
    if (usagePercentage > 80) return "bg-amber-500";
    return "bg-blue-600";
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Settings</h1>
          <p className="text-gray-600">Manage your account and webhook configuration</p>
        </div>

        {/* Webhook Configuration */}
        <Card className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-transparent">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-600" />
              <CardTitle className="text-2xl text-gray-900">Webhook Configuration</CardTitle>
            </div>
            <CardDescription className="text-gray-600">
              Receive lead data directly in your systems via webhook
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">Your Webhook URL</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <code className="block p-3 bg-gray-900 rounded-lg border border-gray-700 text-sm font-mono break-all text-gray-100">
                    https://n8n-latest-nayl.onrender.com/webhook/33489027-1b7d-444f-9582-a9773debd807/{user?.id}/lead-validation
                  </code>
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={copyWebhookUrl}
                  className="flex-shrink-0 border-gray-200 hover:bg-gray-50 hover:border-blue-600"
                >
                  {copied ? <CheckCircle className="h-4 w-4 text-blue-600" /> : <Copy className="h-4 w-4 text-gray-600" />}
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                Send lead data to this URL. Include fields: name, surname, email, company, message
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">Webhook Secret</Label>
              <code className="block p-3 bg-gray-900 rounded-lg border border-gray-700 text-sm font-mono break-all text-gray-100">
                {customer.webhook_secret}
              </code>
              <p className="text-xs text-gray-500">
                Use this secret to verify webhook authenticity (optional)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Account Information */}
        <Card className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-transparent">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-600" />
              <CardTitle className="text-2xl text-gray-900">Account Information</CardTitle>
            </div>
            <CardDescription className="text-gray-600">Your subscription details and usage</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="text-sm text-gray-500">Company Name</Label>
                <p className="text-lg font-medium text-gray-900 mt-1">{customer.company_name}</p>
              </div>
              <div>
                <Label className="text-sm text-gray-500">Current Plan</Label>
                <div className="flex items-center gap-2 mt-1">
                  <Badge 
                    variant={customer.plan_tier === "free" ? "secondary" : "default"} 
                    className={cn(
                      "text-sm",
                      customer.plan_tier !== "free" && "bg-blue-600 text-white hover:bg-blue-700"
                    )}
                  >
                    {customer.plan_tier.charAt(0).toUpperCase() + customer.plan_tier.slice(1)}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-sm font-medium text-gray-700">Usage This Month</Label>
                <span className="text-sm font-semibold text-gray-900">
                  {leadsThisMonth} / {customer.monthly_limit} leads
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div 
                  className={cn("h-full rounded-full transition-all duration-300", getProgressColor())}
                  style={{ width: `${Math.min(usagePercentage, 100)}%` }}
                />
              </div>
              {usagePercentage > 80 && (
                <p className="text-xs text-amber-600">
                  You're approaching your monthly limit. Consider upgrading your plan.
                </p>
              )}
              {leadsThisMonth >= customer.monthly_limit && (
                <p className="text-xs text-rose-600">
                  You've reached your monthly limit. Upgrade your plan to verify more leads.
                </p>
              )}
            </div>
          </CardContent>
        </Card>


        {/* Webhook Alerts */}
        {customer.plan_tier === "free" ? (
          <Card className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-transparent">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-600" />
                  <CardTitle className="text-2xl text-gray-900">Webhook Alerts</CardTitle>
                </div>
                <Badge className="bg-blue-600 text-white hover:bg-blue-700">Pro Feature</Badge>
              </div>
              <CardDescription className="text-gray-600">
                Get real-time Slack or Discord notifications when suspicious leads are detected
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-gray-700">
                  Upgrade to Pro to receive instant alerts about high-risk leads directly in your team's communication channels.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-white border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-transparent">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-blue-600" />
                <CardTitle className="text-2xl text-gray-900">Webhook Alerts</CardTitle>
              </div>
              <CardDescription className="text-gray-600">
                Get real-time notifications when suspicious leads are detected
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label className="text-sm font-medium text-gray-700">Enable Webhook Alerts</Label>
                  <p className="text-xs text-gray-500">
                    Receive notifications for high-risk leads
                  </p>
                </div>
                <Switch
                  checked={webhookAlertsEnabled}
                  onCheckedChange={setWebhookAlertsEnabled}
                />
              </div>

              {webhookAlertsEnabled && (
                <div className="space-y-4 animate-in fade-in-50">
                  <div className="space-y-2">
                    <Label htmlFor="webhook-url" className="text-sm font-medium text-gray-700">
                      Slack/Discord Webhook URL
                    </Label>
                    <Input
                      id="webhook-url"
                      type="url"
                      placeholder="https://hooks.slack.com/services/..."
                      value={webhookUrl}
                      onChange={(e) => setWebhookUrl(e.target.value)}
                      className="font-mono text-sm border-gray-200 focus:ring-2 focus:ring-blue-200 focus:border-blue-600"
                    />
                    <p className="text-xs text-gray-500">
                      Enter your Slack or Discord webhook URL to receive alerts
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={testWebhook}
                      variant="outline"
                      disabled={saving || !validateWebhookUrl(webhookUrl)}
                      className="border-gray-200 hover:bg-gray-50 hover:border-blue-600 hover:text-blue-600"
                    >
                      Test Webhook
                    </Button>
                    <Button
                      onClick={saveWebhookSettings}
                      disabled={saving}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      {saving ? "Saving..." : "Save Settings"}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
