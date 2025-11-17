import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Check } from "lucide-react";
import { PRICING, STARTER_FEATURES, PRO_FEATURES, type PlanTier, type StarterLeadLimit, type ProLeadLimit } from "@/lib/pricing";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface PricingSelectorProps {
  onSubscribe?: (plan: PlanTier, leadLimit: number, price: number) => void;
  className?: string;
}

export function PricingSelector({ onSubscribe, className }: PricingSelectorProps) {
  const [starterLeadLimit, setStarterLeadLimit] = useState<StarterLeadLimit>(500);
  const [proLeadLimit, setProLeadLimit] = useState<ProLeadLimit>(2000);

  const starterPrice = PRICING.starter[starterLeadLimit];
  const proPrice = PRICING.pro[proLeadLimit];

  const starterOptions = Object.keys(PRICING.starter).map(Number) as StarterLeadLimit[];
  const proOptions = Object.keys(PRICING.pro).map(Number) as ProLeadLimit[];

  return (
    <div className={cn("grid md:grid-cols-2 gap-8 max-w-6xl mx-auto", className)}>
      {/* Starter Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="relative h-full flex flex-col">
          <CardHeader>
            <CardTitle className="text-2xl">Starter</CardTitle>
            <CardDescription>Perfect for small businesses</CardDescription>
            
            <div className="pt-4">
              <motion.div
                key={starterPrice}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="flex items-baseline gap-1"
              >
                <span className="text-5xl font-bold">${starterPrice}</span>
                <span className="text-muted-foreground">per month</span>
              </motion.div>
            </div>

            <div className="pt-6 space-y-3">
              <label className="text-sm text-muted-foreground">Select lead volume:</label>
              <Select
                value={starterLeadLimit.toString()}
                onValueChange={(value) => setStarterLeadLimit(Number(value) as StarterLeadLimit)}
              >
                <SelectTrigger className="bg-background/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {starterOptions.map((limit) => (
                    <SelectItem key={limit} value={limit.toString()}>
                      {limit.toLocaleString()} leads - ${PRICING.starter[limit]}/mo
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col">
            <div className="space-y-3 flex-1">
              {STARTER_FEATURES.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>

            <Button
              className="w-full mt-6 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
              onClick={() => onSubscribe?.('starter', starterLeadLimit, starterPrice)}
            >
              Get Started →
            </Button>
          </CardContent>
        </Card>
      </motion.div>

      {/* Pro Plan */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <Card className="relative h-full flex flex-col border-2 border-primary/30 shadow-[0_0_40px_rgba(139,92,246,0.15)]">
          <div className="absolute -top-3 right-4">
            <span className="bg-gradient-to-r from-primary to-purple-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
              ⭐ Popular
            </span>
          </div>

          <CardHeader>
            <CardTitle className="text-2xl">Pro</CardTitle>
            <CardDescription>For growing teams</CardDescription>
            
            <div className="pt-4">
              <motion.div
                key={proPrice}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="flex items-baseline gap-1"
              >
                <span className="text-5xl font-bold">${proPrice}</span>
                <span className="text-muted-foreground">per month</span>
              </motion.div>
            </div>

            <div className="pt-6 space-y-3">
              <label className="text-sm text-muted-foreground">Select lead volume:</label>
              <Select
                value={proLeadLimit.toString()}
                onValueChange={(value) => setProLeadLimit(Number(value) as ProLeadLimit)}
              >
                <SelectTrigger className="bg-background/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {proOptions.map((limit) => (
                    <SelectItem key={limit} value={limit.toString()}>
                      {limit.toLocaleString()} leads - ${PRICING.pro[limit]}/mo
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col">
            <div className="space-y-3 flex-1">
              {PRO_FEATURES.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>

            <Button
              className="w-full mt-6 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
              onClick={() => onSubscribe?.('pro', proLeadLimit, proPrice)}
            >
              Get Started →
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
