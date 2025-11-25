import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { Check, Shield, Mail, Bot, ArrowRight, Sparkles, Brain, DollarSign, Clock, Zap, Target, Eye } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useRef } from "react";
import { PRICING, STARTER_FEATURES, PRO_FEATURES } from "@/lib/pricing";

const AnimatedSection = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

// Subtle grid background for hero
const GridBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="1"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
  </div>
);

export default function LandingPage() {
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [leadsPerMonth, setLeadsPerMonth] = useState("500");
  const [fakePercent, setFakePercent] = useState("18");
  const [sdrCost, setSdrCost] = useState("35");
  const [starterLeadLimit, setStarterLeadLimit] = useState(500);
  const [proLeadLimit, setProLeadLimit] = useState(2000);
  const [selectedPlan, setSelectedPlan] = useState<"starter" | "pro">("starter");
  const [selectedLeadLimit, setSelectedLeadLimit] = useState(500);
  const footerRef = useRef<HTMLElement>(null);
  
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 100]);

  useEffect(() => {
    const handleScroll = () => {
      const shouldShow = window.scrollY > 800;
      const footer = footerRef.current;
      
      if (footer) {
        const footerRect = footer.getBoundingClientRect();
        const isFooterVisible = footerRect.top < window.innerHeight;
        setShowFloatingCta(shouldShow && !isFooterVisible);
      } else {
        setShowFloatingCta(shouldShow);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const leads = parseInt(leadsPerMonth) || 0;
  const fakePercentNum = parseInt(fakePercent) || 0;
  const sdrCostNum = parseInt(sdrCost) || 0;
  const monthlyProfit = Math.round((leads * fakePercentNum / 100) * 0.25 * sdrCostNum);
  const hoursSaved = Math.round((leads * fakePercentNum / 100) * 0.25);
  const planCost = PRICING[selectedPlan][selectedLeadLimit as keyof typeof PRICING[typeof selectedPlan]] || 0;
  const monthlySavings = monthlyProfit - planCost;
  const exceedsLimit = leads > selectedLeadLimit;

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Floating CTA */}
      <div className="fixed bottom-8 left-0 right-0 z-50 flex justify-center pointer-events-none">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: showFloatingCta ? 0 : 100, opacity: showFloatingCta ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="pointer-events-auto"
        >
          <Link to="/signup">
            <Button size="lg" className="shadow-2xl bg-white text-black hover:bg-white/90 px-8 py-6 text-base font-medium">
              <Sparkles className="mr-2 h-5 w-5" />
              Analyze 100 Leads Free
            </Button>
          </Link>
        </motion.div>
      </div>

      {/* Navbar */}
      <nav className="border-b border-white/5 bg-background/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-7xl mx-auto h-20 flex items-center justify-between">
            <div className="flex items-center gap-12">
              <Link to="/" className="text-2xl font-bold text-foreground tracking-tight">
                SLF
              </Link>
              <div className="hidden md:flex items-center gap-8">
                <a href="#how-it-works" className="text-base text-muted-foreground hover:text-foreground transition-colors">
                  How It Works
                </a>
                <a href="#pricing" className="text-base text-muted-foreground hover:text-foreground transition-colors">
                  Pricing
                </a>
                <Link to="/login" className="text-base text-muted-foreground hover:text-foreground transition-colors">
                  Login
                </Link>
              </div>
            </div>
            <Link to="/signup">
              <Button className="bg-white text-black hover:bg-white/90 px-6 py-5 text-base font-medium">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section - Dramatically improved */}
      <section className="relative py-32 lg:py-40 overflow-hidden">
        <GridBackground />
        
        <motion.div 
          style={{ y: heroY }}
          className="container mx-auto px-4 lg:px-8 relative z-10"
        >
          <div className="max-w-7xl mx-auto">
            <div className="max-w-4xl mx-auto text-center mb-16">
              <AnimatedSection>
                <h1 className="text-6xl md:text-7xl lg:text-8xl font-extrabold mb-8 tracking-tight leading-none">
                  Stop Wasting Time on
                  <span className="block mt-2 bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
                    Fake Leads
                  </span>
                </h1>
              </AnimatedSection>
              
              <AnimatedSection delay={0.1}>
                <p className="text-xl md:text-2xl text-muted-foreground mb-12 leading-relaxed max-w-3xl mx-auto">
                  AI-powered lead verification that identifies bots, fake emails, and AI-generated spam in real-time
                </p>
              </AnimatedSection>

              <AnimatedSection delay={0.2}>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <Link to="/signup">
                    <Button size="lg" className="bg-white text-black hover:bg-white/90 px-8 py-6 text-lg font-medium group">
                      Start Free Trial
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                  <a href="#how-it-works">
                    <Button size="lg" variant="outline" className="border-2 border-white/10 hover:border-white/20 bg-transparent px-8 py-6 text-lg">
                      See How It Works
                    </Button>
                  </a>
                </div>
              </AnimatedSection>

              <AnimatedSection delay={0.3}>
                <p className="text-sm text-muted-foreground mt-8">
                  100 free lead verifications • No credit card required
                </p>
              </AnimatedSection>
            </div>

            {/* Hero Cards - Premium design */}
            <AnimatedSection delay={0.4}>
              <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
                {[
                  { icon: Zap, title: "Instant Analysis", desc: "Results in under 2 seconds" },
                  { icon: Shield, title: "99.2% Accurate", desc: "Industry-leading detection" },
                  { icon: Target, title: "Zero Setup", desc: "Works with any form" }
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ y: -4, scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card className="h-full bg-card-elevated border-white/10">
                      <CardContent className="p-8 text-center">
                        <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                          <item.icon className="h-7 w-7 text-primary" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                        <p className="text-muted-foreground text-base">{item.desc}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </AnimatedSection>
          </div>
        </motion.div>
      </section>

      {/* The Problem Section - Refined */}
      <section className="py-24 lg:py-32 bg-background-elevated">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <AnimatedSection>
              <div className="text-center mb-20">
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight">
                  The Hidden Cost of Fake Leads
                </h2>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                  Your sales team is drowning in junk submissions while real opportunities slip away
                </p>
              </div>
            </AnimatedSection>

            <div className="grid md:grid-cols-3 gap-8">
              <AnimatedSection delay={0.1}>
                <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                  <Card className="h-full bg-gray-800 border-white/10 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-200">
                    <CardContent className="p-8">
                      <div className="w-12 h-12 rounded-xl bg-danger/10 flex items-center justify-center mb-6">
                        <Bot className="h-6 w-6 text-danger" />
                      </div>
                      <div className="text-5xl font-bold mb-2">23%</div>
                      <div className="text-lg font-semibold mb-3">Bot Submissions</div>
                      <p className="text-muted-foreground leading-relaxed">Average lead forms receive automated spam</p>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatedSection>

              <AnimatedSection delay={0.2}>
                <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                  <Card className="h-full bg-gray-800 border-white/10 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-200">
                    <CardContent className="p-8">
                      <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center mb-6">
                        <DollarSign className="h-6 w-6 text-warning" />
                      </div>
                      <div className="text-5xl font-bold mb-2">$4.2K</div>
                      <div className="text-lg font-semibold mb-3">Wasted Monthly</div>
                      <p className="text-muted-foreground leading-relaxed">On fake leads per sales rep</p>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatedSection>

              <AnimatedSection delay={0.3}>
                <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
                  <Card className="h-full bg-gray-800 border-white/10 hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-200">
                    <CardContent className="p-8">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                        <Clock className="h-6 w-6 text-primary" />
                      </div>
                      <div className="text-5xl font-bold mb-2">18hrs</div>
                      <div className="text-lg font-semibold mb-3">Lost Weekly</div>
                      <p className="text-muted-foreground leading-relaxed">Chasing invalid contacts</p>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatedSection>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works - Cleaner layout */}
      <section id="how-it-works" className="py-24 lg:py-32">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <AnimatedSection>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-center mb-20 tracking-tight">
                How It Works
              </h2>
            </AnimatedSection>
            
            <div className="grid md:grid-cols-3 gap-12">
              {[
                { 
                  step: "1",
                  icon: Mail,
                  title: "Connect Your Form", 
                  desc: "Add our webhook to any contact form. Works with Webflow, WordPress, custom forms, and more.",
                },
                { 
                  step: "2",
                  icon: Brain,
                  title: "AI Analyzes Instantly", 
                  desc: "Our AI checks email validity, domain age, business verification, and detects AI-generated content.",
                },
                { 
                  step: "3",
                  icon: Eye,
                  title: "Get Clear Results", 
                  desc: "Receive confidence scores and detailed flags. Know exactly which leads to prioritize.",
                }
              ].map((item, i) => (
                <AnimatedSection key={i} delay={i * 0.1}>
                  <div className="relative">
                    <div className="flex items-start gap-6">
                      <div className="flex-shrink-0">
                        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center relative">
                          <item.icon className="h-8 w-8 text-primary relative z-10" />
                          <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl" />
                        </div>
                      </div>
                      <div className="flex-1 pt-1">
                        <div className="text-sm font-bold text-primary mb-2">STEP {item.step}</div>
                        <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
                        <p className="text-lg text-muted-foreground leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                    {i < 2 && (
                      <div className="hidden md:block absolute top-8 left-full w-full h-px bg-gradient-to-r from-white/10 to-transparent -translate-x-6" />
                    )}
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ROI Calculator - Redesigned */}
      <section className="py-24 lg:py-32 bg-background-elevated">
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <AnimatedSection>
              <div className="text-center mb-12 md:mb-16">
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 md:mb-6 tracking-tight">
                  Calculate Your Savings
                </h2>
                <p className="text-base md:text-lg text-muted-foreground">
                  See how much time and money you could save
                </p>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={0.1}>
              <div className="space-y-6 md:space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Leads per month</label>
                    <Input
                      type="number"
                      value={leadsPerMonth}
                      onChange={(e) => setLeadsPerMonth(e.target.value)}
                      className="min-h-[44px] px-4 py-3 text-white font-medium bg-gray-900 border-gray-800 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                      placeholder="500"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Estimated fake %</label>
                    <Input
                      type="number"
                      value={fakePercent}
                      onChange={(e) => setFakePercent(e.target.value)}
                      className="min-h-[44px] px-4 py-3 text-white font-medium bg-gray-900 border-gray-800 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                      placeholder="18"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Cost per SDR hour</label>
                    <Input
                      type="number"
                      value={sdrCost}
                      onChange={(e) => setSdrCost(e.target.value)}
                      className="min-h-[44px] px-4 py-3 text-white font-medium bg-gray-900 border-gray-800 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                      placeholder="35"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Select Plan</label>
                    <Select 
                      value={selectedPlan} 
                      onValueChange={(value: "starter" | "pro") => {
                        setSelectedPlan(value);
                        setSelectedLeadLimit(value === "starter" ? 500 : 2000);
                      }}
                    >
                      <SelectTrigger className="min-h-[44px] px-4 py-3 text-white font-medium bg-gray-900 border-gray-800 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="starter">Starter</SelectItem>
                        <SelectItem value="pro">Pro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Lead Limit</label>
                    <Select 
                      value={selectedLeadLimit.toString()} 
                      onValueChange={(value) => setSelectedLeadLimit(parseInt(value))}
                    >
                      <SelectTrigger className="min-h-[44px] px-4 py-3 text-white font-medium bg-gray-900 border-gray-800 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {selectedPlan === "starter" ? (
                          <>
                            <SelectItem value="500">500 leads</SelectItem>
                            <SelectItem value="1000">1,000 leads</SelectItem>
                            <SelectItem value="2000">2,000 leads</SelectItem>
                            <SelectItem value="3000">3,000 leads</SelectItem>
                            <SelectItem value="4000">4,000 leads</SelectItem>
                            <SelectItem value="5000">5,000 leads</SelectItem>
                          </>
                        ) : (
                          <>
                            <SelectItem value="2000">2,000 leads</SelectItem>
                            <SelectItem value="3000">3,000 leads</SelectItem>
                            <SelectItem value="4000">4,000 leads</SelectItem>
                            <SelectItem value="5000">5,000 leads</SelectItem>
                          </>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {exceedsLimit && (
                  <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                    <div className="flex items-start gap-3">
                      <div className="text-amber-500 mt-0.5">⚠️</div>
                      <div>
                        <p className="text-amber-500 font-medium">
                          Warning: Your monthly lead input ({leads.toLocaleString()}) exceeds your selected plan limit ({selectedLeadLimit.toLocaleString()})
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Please {selectedPlan === "starter" ? "upgrade to Pro or " : ""}choose a higher lead limit to support your needs.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div className="text-center p-6 md:p-8 rounded-xl bg-gradient-to-br from-gray-900 to-black border border-gray-800 hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 transition-all">
                    <div className="text-xs font-bold text-purple-400 mb-3 tracking-wider">MONTHLY SAVINGS</div>
                    <div className="text-4xl md:text-5xl lg:text-6xl font-bold text-purple-500 mb-3">
                      ${monthlySavings > 0 ? monthlySavings.toLocaleString() : '0'}
                    </div>
                    <div className="text-sm md:text-base text-muted-foreground">
                      Profit (${monthlyProfit}) - Plan Cost (${planCost})
                    </div>
                  </div>
                  <div className="text-center p-6 md:p-8 rounded-xl bg-gradient-to-br from-gray-900 to-black border border-gray-800 hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 transition-all">
                    <div className="text-xs font-bold text-blue-400 mb-3 tracking-wider">TIME SAVED</div>
                    <div className="text-4xl md:text-5xl lg:text-6xl font-bold text-blue-400 mb-3">
                      {hoursSaved}hrs
                    </div>
                    <div className="text-sm md:text-base text-muted-foreground">per month per rep</div>
                  </div>
                </div>

                {monthlySavings > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
                    <div className="text-center p-4 rounded-lg bg-gray-900/50 border border-gray-800">
                      <div className="text-xl md:text-2xl font-bold text-white mb-1">
                        {planCost > 0 ? Math.round((monthlySavings / planCost) * 100) : 0}%
                      </div>
                      <div className="text-gray-500 text-xs uppercase tracking-wide">Monthly ROI</div>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-gray-900/50 border border-gray-800">
                      <div className="text-xl md:text-2xl font-bold text-white mb-1">
                        ${(monthlySavings * 12).toLocaleString()}
                      </div>
                      <div className="text-gray-500 text-xs uppercase tracking-wide">Annual Savings</div>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-gray-900/50 border border-gray-800">
                      <div className="text-xl md:text-2xl font-bold text-white mb-1">
                        {monthlySavings > 0 ? Math.ceil(planCost / monthlySavings) : 0}
                      </div>
                      <div className="text-gray-500 text-xs uppercase tracking-wide">Days to Break Even</div>
                    </div>
                  </div>
                )}

                <div className="flex justify-center pt-4">
                  <Link to="/signup" className="w-full sm:w-auto block mx-auto">
                    <Button size="lg" className="w-full sm:w-auto px-8 py-4 text-base md:text-lg bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/40 hover:scale-[1.02] transition-all">
                      Start Free Trial
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Pricing Section - Premium redesign */}
      <section id="pricing" className="py-24 lg:py-32">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <AnimatedSection>
              <div className="text-center mb-20">
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight">
                  Simple, Transparent Pricing
                </h2>
                <p className="text-xl text-muted-foreground">
                  Choose the plan that fits your volume
                </p>
              </div>
            </AnimatedSection>
            
            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {/* Starter Plan */}
              <AnimatedSection delay={0.1}>
                <motion.div 
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="h-full"
                >
                  <Card className="h-full min-h-[650px] flex flex-col bg-card-elevated border-white/10">
                    <CardContent className="p-10 flex flex-col flex-1">
                      <div className="flex-1">
                        <h3 className="text-3xl font-bold mb-3">Starter</h3>
                        <p className="text-lg text-muted-foreground mb-8">Perfect for small teams</p>
                        
                        <motion.div
                          key={starterLeadLimit}
                          initial={{ scale: 0.95, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.2 }}
                          className="mb-8"
                        >
                          <div className="flex items-baseline gap-2 mb-2">
                            <span className="text-6xl font-bold">
                              ${PRICING.starter[starterLeadLimit as keyof typeof PRICING.starter]}
                            </span>
                            <span className="text-xl text-muted-foreground">/month</span>
                          </div>
                        </motion.div>

                        <div className="mb-8">
                          <label className="text-sm text-muted-foreground mb-3 block">
                            {starterLeadLimit.toLocaleString()} leads/month
                          </label>
                          <Select
                            value={starterLeadLimit.toString()}
                            onValueChange={(value) => setStarterLeadLimit(parseInt(value))}
                          >
                            <SelectTrigger className="h-12 bg-background border-white/10">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.keys(PRICING.starter).map((limit) => (
                                <SelectItem key={limit} value={limit}>
                                  {parseInt(limit).toLocaleString()} leads
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-4 mb-8">
                          {STARTER_FEATURES.map((feature, i) => (
                            <div key={i} className="flex items-start gap-3">
                              <div className="w-5 h-5 rounded-full bg-success/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Check className="h-3 w-3 text-success/70" />
                              </div>
                              <span className="text-base leading-relaxed">{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <Link to="/signup" className="block">
                        <Button size="lg" variant="outline" className="w-full border-2 border-white/10 hover:border-white/20 bg-transparent py-6 text-base">
                          Get Started
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatedSection>

              {/* Pro Plan */}
              <AnimatedSection delay={0.2}>
                <motion.div 
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="h-full"
                >
                  <Card className="h-full min-h-[650px] flex flex-col bg-card-elevated border-primary/20 ring-2 ring-primary/10 relative overflow-hidden">
                    <div className="absolute top-6 right-6">
                      <div className="px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold border border-primary/20">
                        POPULAR
                      </div>
                    </div>
                    <CardContent className="p-10 flex flex-col flex-1">
                      <div className="flex-1">
                        <h3 className="text-3xl font-bold mb-3">Pro</h3>
                        <p className="text-lg text-muted-foreground mb-8">For growing businesses</p>
                        
                        <motion.div
                          key={proLeadLimit}
                          initial={{ scale: 0.95, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.2 }}
                          className="mb-8"
                        >
                          <div className="flex items-baseline gap-2 mb-2">
                            <span className="text-6xl font-bold">
                              ${PRICING.pro[proLeadLimit as keyof typeof PRICING.pro]}
                            </span>
                            <span className="text-xl text-muted-foreground">/month</span>
                          </div>
                        </motion.div>

                        <div className="mb-8">
                          <label className="text-sm text-muted-foreground mb-3 block">
                            {proLeadLimit.toLocaleString()} leads/month
                          </label>
                          <Select
                            value={proLeadLimit.toString()}
                            onValueChange={(value) => setProLeadLimit(parseInt(value))}
                          >
                            <SelectTrigger className="h-12 bg-background border-white/10">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.keys(PRICING.pro).map((limit) => (
                                <SelectItem key={limit} value={limit}>
                                  {parseInt(limit).toLocaleString()} leads
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-4 mb-8">
                          {PRO_FEATURES.map((feature, i) => (
                            <div key={i} className="flex items-start gap-3">
                              <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Check className="h-3 w-3 text-primary/70" />
                              </div>
                              <span className="text-base leading-relaxed">{feature}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <Link to="/signup" className="block">
                        <Button size="lg" className="w-full bg-white text-black hover:bg-white/90 py-6 text-base font-medium">
                          Get Started
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatedSection>
            </div>

            <AnimatedSection delay={0.3}>
              <p className="text-center text-muted-foreground mt-12 text-base">
                Need more than 5,000 leads per month? <a href="mailto:contact@slf.com" className="text-primary hover:underline">Contact us</a> for custom enterprise pricing.
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 lg:py-32 bg-background-elevated">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <AnimatedSection>
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-8 tracking-tight">
                Ready to Stop Wasting Time?
              </h2>
              <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
                Join teams who've eliminated fake leads and increased their close rates
              </p>
              <Link to="/signup">
                <Button size="lg" className="bg-white text-black hover:bg-white/90 px-12 py-7 text-lg font-medium">
                  Start Your Free Trial
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <p className="text-sm text-muted-foreground mt-6">
                100 free verifications • No credit card required • Cancel anytime
              </p>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer ref={footerRef} className="border-t border-white/5 py-12 bg-background">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="text-2xl font-bold">SLF</div>
              <div className="flex gap-8 text-sm text-muted-foreground">
                <Link to="/login" className="hover:text-foreground transition-colors">Login</Link>
                <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
                <a href="#how-it-works" className="hover:text-foreground transition-colors">How It Works</a>
              </div>
              <div className="text-sm text-muted-foreground">
                © 2024 SLF. All rights reserved.
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
