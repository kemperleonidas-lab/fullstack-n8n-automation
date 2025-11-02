import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle } from "lucide-react";
import { toast } from "sonner";

// TODO: Replace with actual Stripe price IDs once products are created
const STRIPE_PRICES = {
  starter: "price_starter_placeholder", // $29/mo
  pro: "price_pro_placeholder",         // $99/mo
  premium: "price_premium_placeholder", // $249/mo
};

interface Customer {
  id: string;
  company_name: string;
  plan_tier: string;
  monthly_limit: number;
}

const plans = [
  {
    name: "Starter",
    price: "$29",
    limit: 500,
    popular: false,
    features: [
      "500 leads/month",
      "Form integration",
      "Email validation",
      "Domain age verification",
      "AI text detection",
      "Dashboard access",
      "7-day lead history",
      "Email support"
    ],
  },
  {
    name: "Pro",
    price: "$99",
    limit: 2500,
    popular: true,
    features: [
      "Everything in Starter, plus:",
      "2,500 leads/month",
      "Webhook alerts",
      "API access",
      "Business-domain matching",
      "Form time tracking",
      "Detailed AI reasoning",
      "Export to CSV",
      "30-day lead history",
      "Priority support"
    ],
  },
  {
    name: "Premium",
    price: "$249",
    limit: 10000,
    popular: false,
    features: [
      "Everything in Pro, plus:",
      "10,000 leads/month",
      "Custom confidence thresholds",
      "Automated actions",
      "90-day lead history",
      "3 team members",
      "White-label reports",
      "Monthly consultation call"
    ],
  },
];

export default function Billing() {
  const { user } = useAuth();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [leadsThisMonth, setLeadsThisMonth] = useState(0);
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

      const { count } = await supabase
        .from("analyzed_leads")
        .select("*", { count: "exact", head: true })
        .eq("customer_id", customerData.id)
        .gte("analyzed_at", firstOfMonth.toISOString());

      setLeadsThisMonth(count || 0);
    } catch (error) {
      console.error("Error fetching customer data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (planName: string, priceId: string) => {

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { priceId },
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error("Error creating checkout:", error);
      toast.error("Failed to start checkout process");
    }
  };

  const handleManageSubscription = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const { data, error } = await supabase.functions.invoke('customer-portal', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error("Error opening customer portal:", error);
      toast.error("Failed to open subscription management");
    }
  };

  if (loading || !customer) {
    return <div>Loading...</div>;
  }

  const usagePercentage = (leadsThisMonth / customer.monthly_limit) * 100;
  const overageLeads = Math.max(0, leadsThisMonth - customer.monthly_limit);
  const overageCharge = overageLeads * 0.05;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Billing</h1>
        <p className="text-muted-foreground mt-1">Manage your subscription and payment methods</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Current Plan</CardTitle>
            <CardDescription>Your active subscription</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-primary">
                  {customer.plan_tier.charAt(0).toUpperCase() + customer.plan_tier.slice(1)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {customer.monthly_limit} leads per month
                </p>
              </div>
              <Badge variant="outline" className="bg-success/10 text-success">
                Active
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Usage this month</span>
                <span className="font-medium">
                  {leadsThisMonth} / {customer.monthly_limit}
                </span>
              </div>
              <Progress value={usagePercentage} className="h-2" />
            </div>
            {overageLeads > 0 && (
              <div className="rounded-lg bg-warning/10 border border-warning/20 p-3">
                <p className="text-sm font-medium text-warning">Overage charges</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {overageLeads} extra leads × $0.05 = ${overageCharge.toFixed(2)}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Method</CardTitle>
            <CardDescription>Manage your billing information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-16 items-center justify-center rounded border bg-muted">
                <span className="text-xs font-semibold">VISA</span>
              </div>
              <div>
                <p className="text-sm font-medium">•••• 4242</p>
                <p className="text-sm text-muted-foreground">Expires 12/25</p>
              </div>
            </div>
            <Button variant="outline" className="w-full" onClick={handleManageSubscription}>
              Manage Subscription
            </Button>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Available Plans</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => {
            const isCurrentPlan = plan.name.toLowerCase() === customer.plan_tier;
            return (
              <Card key={plan.name} className={isCurrentPlan ? "border-primary" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{plan.name}</CardTitle>
                    <div className="flex gap-2">
                      {plan.popular && (
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                          Most Popular
                        </Badge>
                      )}
                      {isCurrentPlan && (
                        <Badge variant="outline" className="bg-primary/10 text-primary">
                          Current
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-3xl font-bold text-primary">{plan.price}</span>
                    {plan.price !== "Custom" && (
                      <span className="text-muted-foreground">/month</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={isCurrentPlan ? "outline" : "default"}
                    disabled={isCurrentPlan}
                    onClick={() => {
                      const priceId = plan.name === "Starter" ? STRIPE_PRICES.starter :
                                      plan.name === "Pro" ? STRIPE_PRICES.pro :
                                      STRIPE_PRICES.premium;
                      handleUpgrade(plan.name, priceId);
                    }}
                  >
                    {isCurrentPlan ? "Current Plan" : "Upgrade"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
