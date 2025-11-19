import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PRICING, STARTER_FEATURES, PRO_FEATURES, getPrice, type PlanTier, type StarterLeadLimit, type ProLeadLimit } from "@/lib/pricing";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";

// Stripe Price IDs for each plan and lead limit
const STRIPE_PRICES = {
  starter: {
    500: "price_1SV7xMCNJwhfuSV8b5nVtJap",
    1000: "price_1SV89vCNJwhfuSV8mfw498if",
    2000: "price_1SV8A7CNJwhfuSV8eU4a9WAa",
    3000: "price_1SV8A9CNJwhfuSV8jHKsdAYt",
    4000: "price_1SV8AACNJwhfuSV862ZyFY4S",
    5000: "price_1SV8AACNJwhfuSV8FPsTrsHU",
  },
  pro: {
    2000: "price_1SV7xcCNJwhfuSV8vwoDYVLa",
    3000: "price_1SV8ACCNJwhfuSV8IZfck6fk",
    4000: "price_1SV8ACCNJwhfuSV8bRnBOmQs",
    5000: "price_1SV8ADCNJwhfuSV830crTt77",
  },
} as const;

interface Customer {
  id: string;
  company_name: string;
  plan_tier: string;
  monthly_limit: number;
  selected_lead_limit?: number;
  current_price?: number;
}

export default function Billing() {
  const { user } = useAuth();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [leadsThisMonth, setLeadsThisMonth] = useState(0);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [starterLeadLimit, setStarterLeadLimit] = useState<StarterLeadLimit>(500);
  const [proLeadLimit, setProLeadLimit] = useState<ProLeadLimit>(2000);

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
        .eq("user_id", user?.id)
        .gte("analyzed_at", firstOfMonth.toISOString());

      setLeadsThisMonth(count || 0);
    } catch (error) {
      console.error("Error fetching customer data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (planName: string, leadLimit: number) => {
    const upgradeKey = `${planName}-${leadLimit}`;
    setUpgrading(upgradeKey);
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      // Get the correct price ID based on plan and lead limit
      const priceId = planName === "starter" 
        ? STRIPE_PRICES.starter[leadLimit as keyof typeof STRIPE_PRICES.starter]
        : STRIPE_PRICES.pro[leadLimit as keyof typeof STRIPE_PRICES.pro];

      if (!priceId) {
        toast.error("Invalid plan configuration");
        return;
      }

      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { priceId },
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, '_blank');
        toast.success("Opening checkout...");
      }
    } catch (error) {
      console.error("Error creating checkout:", error);
      toast.error("Failed to start checkout process");
    } finally {
      setUpgrading(null);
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
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/80 p-8">
        <div className="max-w-7xl mx-auto">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const usagePercentage = (leadsThisMonth / customer.monthly_limit) * 100;
  const currentPlanName = customer.plan_tier.toLowerCase() as PlanTier;
  const isStarter = currentPlanName === 'starter';
  const isPro = currentPlanName === 'pro';

  // Get next billing date (approximate - 30 days from now)
  const nextBillingDate = new Date();
  nextBillingDate.setDate(nextBillingDate.getDate() + 30);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/80 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Current Plan Section */}
        <Card className="border-border/50 backdrop-blur" style={{ backgroundColor: '#141414' }}>
          <CardHeader>
            <CardTitle className="text-2xl">Current Plan</CardTitle>
            <CardDescription>Manage your subscription and billing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="text-xl font-semibold capitalize">{customer.plan_tier} Plan</h3>
                  <Badge variant="secondary">Current</Badge>
                </div>
                <p className="text-muted-foreground">
                  {customer.monthly_limit.toLocaleString()} leads/month
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold">${customer.current_price || 0}</div>
                <p className="text-sm text-muted-foreground">per month</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Next billing: {nextBillingDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Usage this month</span>
                <span className="font-medium">
                  {leadsThisMonth.toLocaleString()} / {customer.monthly_limit.toLocaleString()} leads
                </span>
              </div>
              <Progress value={usagePercentage} className="h-2" />
            </div>

            <div className="flex gap-3 pt-4 border-t border-border/50">
              <Button
                onClick={handleManageSubscription}
                variant="outline"
                className="w-full"
              >
                Manage Subscription
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Available Plans Section */}
        <div>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-2">Available Plans</h2>
            <p className="text-muted-foreground">Choose the plan that fits your needs</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Starter Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card 
                className={`relative border-border/50 backdrop-blur transition-all ${
                  isStarter ? 'ring-2 ring-primary' : ''
                }`}
                style={{ backgroundColor: '#141414', borderRadius: '16px' }}
              >
                {isStarter && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary">Your Plan</Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-6">
                  <CardTitle className="text-2xl mb-2">Starter</CardTitle>
                  <CardDescription>Perfect for small businesses</CardDescription>
                  
                  <motion.div 
                    key={starterLeadLimit}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-2 pt-4"
                  >
                    <div className="text-5xl font-bold">${getPrice('starter', starterLeadLimit)}</div>
                    <p className="text-muted-foreground text-sm">per month</p>
                  </motion.div>

                  <div className="pt-4">
                    <Select
                      value={starterLeadLimit.toString()}
                      onValueChange={(value) => setStarterLeadLimit(parseInt(value) as StarterLeadLimit)}
                    >
                      <SelectTrigger className="w-full bg-background/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(PRICING.starter).map(([leads, price]) => (
                          <SelectItem key={leads} value={leads}>
                            {parseInt(leads).toLocaleString()} leads/month - ${price}/mo
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="border-t border-border/50 pt-6">
                    <ul className="space-y-3">
                      {STARTER_FEATURES.map((feature, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <Check className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    onClick={() => handleUpgrade('starter', starterLeadLimit)}
                    disabled={isStarter || upgrading === `starter-${starterLeadLimit}`}
                    className="w-full"
                    variant="outline"
                  >
                    {upgrading === `starter-${starterLeadLimit}` ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Opening checkout...
                      </>
                    ) : isStarter ? (
                      'Current Plan'
                    ) : (
                      'Get Started →'
                    )}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Pro Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="md:scale-105"
            >
              <Card 
                className={`relative backdrop-blur transition-all ${
                  isPro ? 'ring-2 ring-primary' : 'border-primary/50'
                }`}
                style={{ 
                  backgroundColor: '#141414', 
                  borderRadius: '16px',
                  boxShadow: '0 0 40px rgba(168, 85, 247, 0.15)'
                }}
              >
                <div className="absolute -top-3 right-6">
                  <Badge className="bg-primary">⭐ Popular</Badge>
                </div>

                {isPro && (
                  <div className="absolute -top-3 left-6">
                    <Badge className="bg-accent">Your Plan</Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-6">
                  <CardTitle className="text-2xl mb-2">Pro</CardTitle>
                  <CardDescription>For growing teams</CardDescription>
                  
                  <motion.div 
                    key={proLeadLimit}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-2 pt-4"
                  >
                    <div className="text-5xl font-bold">${getPrice('pro', proLeadLimit)}</div>
                    <p className="text-muted-foreground text-sm">per month</p>
                  </motion.div>

                  <div className="pt-4">
                    <Select
                      value={proLeadLimit.toString()}
                      onValueChange={(value) => setProLeadLimit(parseInt(value) as ProLeadLimit)}
                    >
                      <SelectTrigger className="w-full bg-background/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(PRICING.pro).map(([leads, price]) => (
                          <SelectItem key={leads} value={leads}>
                            {parseInt(leads).toLocaleString()} leads/month - ${price}/mo
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="border-t border-border/50 pt-6">
                    <ul className="space-y-3">
                      {PRO_FEATURES.map((feature, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <Check className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    onClick={() => handleUpgrade('pro', proLeadLimit)}
                    disabled={isPro || upgrading === `pro-${proLeadLimit}`}
                    className="w-full"
                  >
                    {upgrading === `pro-${proLeadLimit}` ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Opening checkout...
                      </>
                    ) : isPro ? (
                      'Current Plan'
                    ) : (
                      'Get Started →'
                    )}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
