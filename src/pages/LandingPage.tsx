import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { Check, Shield, Mail, Bot, TrendingDown, Gauge, ArrowRight, Sparkles, Brain, ShieldCheck, DollarSign, BarChart3, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, useScroll, useTransform, useInView, AnimatePresence } from "framer-motion";
import { useRef } from "react";
import { LeadPreviewCard } from "@/components/LeadPreviewCard";
import { PRICING, STARTER_FEATURES, PRO_FEATURES } from "@/lib/pricing";

const AnimatedSection = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "-100px" });
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

const FloatingParticle = ({ delay }: { delay: number }) => (
  <motion.div
    className="absolute w-1 h-1 bg-primary/30 rounded-full"
    initial={{ opacity: 0, y: 100 }}
    animate={{
      opacity: [0, 1, 0],
      y: [-20, -800],
      x: [0, Math.random() * 200 - 100],
    }}
    transition={{
      duration: 8,
      delay,
      repeat: Infinity,
      ease: "linear",
    }}
    style={{
      left: `${Math.random() * 100}%`,
    }}
  />
);

export default function LandingPage() {
  const [demoEmail, setDemoEmail] = useState("");
  const [demoMessage, setDemoMessage] = useState("");
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [leadsPerMonth, setLeadsPerMonth] = useState("500");
  const [fakePercent, setFakePercent] = useState("18");
  const [sdrCost, setSdrCost] = useState("35");
  const [selectedPlan, setSelectedPlan] = useState<"starter" | "pro">("pro");
  const [starterLeadLimit, setStarterLeadLimit] = useState(500);
  const [proLeadLimit, setProLeadLimit] = useState(2000);
  
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0]);

  useEffect(() => {
    const handleScroll = () => {
      setShowFloatingCta(window.scrollY > 800);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const getDemoResult = () => {
    if (!demoEmail && !demoMessage) return null;
    
    let confidence = 75;
    const flags = [];
    
    // Email validation
    if (demoEmail) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const isValidEmail = emailRegex.test(demoEmail);
      const disposableDomains = ['tempmail', 'guerrillamail', 'mailinator', '10minutemail'];
      const isDisposable = disposableDomains.some(domain => demoEmail.includes(domain));
      
      if (!isValidEmail) {
        confidence -= 35;
        flags.push("Invalid email format");
      } else if (isDisposable) {
        confidence -= 40;
        flags.push("Disposable email detected");
      }
    }
    
    // Message validation
    if (demoMessage) {
      const wordCount = demoMessage.split(/\s+/).filter(Boolean).length;
      const hasCompany = /company|business|corp|inc/i.test(demoMessage);
      const hasFreeTrialSpam = /free trial|click here|limited time|act now/i.test(demoMessage);
      
      if (wordCount < 8) {
        confidence -= 25;
        flags.push("Message too short");
      }
      if (!hasCompany && hasFreeTrialSpam) {
        confidence -= 30;
        flags.push("Suspicious keywords");
      }
    }
    
    confidence = Math.max(3, Math.min(95, confidence));
    
    return { confidence, flags };
  };

  const demoResult = getDemoResult();
  const leads = parseInt(leadsPerMonth) || 0;
  const fakePercentNum = parseInt(fakePercent) || 0;
  const sdrCostNum = parseInt(sdrCost) || 0;
  const monthlyWaste = Math.round((leads * fakePercentNum / 100) * 0.25 * sdrCostNum);
  const hoursSaved = Math.round((leads * fakePercentNum / 100) * 0.25);
  
  const planCosts = {
    starter: {
      500: 9,
      1000: 11,
      2000: 16,
      3000: 19,
      4000: 22,
      5000: 25
    },
    pro: {
      2000: 21,
      3000: 24,
      4000: 27,
      5000: 29
    }
  };

  // Determine correct plan based on lead volume
  const getCorrectPlan = (leadCount: number): "starter" | "pro" => {
    if (leadCount <= 500) return "starter";
    return "pro";
  };

  // Get the appropriate tier price based on leads
  const getPlanPrice = (plan: "starter" | "pro", leadCount: number): number => {
    if (plan === "starter") {
      if (leadCount <= 500) return 9;
      if (leadCount <= 1000) return 11;
      if (leadCount <= 2000) return 16;
      if (leadCount <= 3000) return 19;
      if (leadCount <= 4000) return 22;
      return 25;
    } else {
      if (leadCount <= 2000) return 21;
      if (leadCount <= 3000) return 24;
      if (leadCount <= 4000) return 27;
      return 29;
    }
  };

  const correctPlan = getCorrectPlan(leads);
  const planCost = getPlanPrice(selectedPlan, leads);
  const showCustomPricingNote = leads > 5000;

  // Auto-select correct plan when leads change
  useEffect(() => {
    setSelectedPlan(correctPlan);
  }, [leads]);
    
  const netSavings = monthlyWaste - planCost;
  const roi = monthlyWaste > 0 ? monthlyWaste / planCost : 0;

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Floating CTA */}
      <div className="fixed bottom-6 left-0 right-0 z-50 flex justify-center">
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: showFloatingCta ? 0 : 100, opacity: showFloatingCta ? 1 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <Link to="/signup">
            <Button size="lg" className="shadow-2xl bg-blue-600 hover:bg-blue-700">
              <Sparkles className="mr-2 h-4 w-4" />
              Analyze 100 Leads Free
            </Button>
          </Link>
        </motion.div>
      </div>

      {/* Navbar */}
      <nav className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="text-xl font-bold text-foreground tracking-tight">
              SLF
            </Link>
            <div className="hidden md:flex items-center gap-6">
              {/* DEMO FEATURE - HIDDEN FOR MVP 
              <Link to="/demo" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Live Demo
              </Link>
              */}
              <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                How It Works
              </a>
              <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Pricing
              </a>
              <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Login
              </Link>
            </div>
          </div>
          <Link to="/signup">
            <Button className="bg-blue-600 hover:bg-blue-700">Get Started</Button>
          </Link>
        </div>
      </nav>

      {/* Hero with sophisticated dark background */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] py-32">
        {/* Dot matrix pattern overlay */}
        <div 
          className="absolute inset-0 opacity-[0.15]" 
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }} 
        />
        
        {/* Animated gradient orbs */}
        <motion.div
          className="absolute inset-0 opacity-20"
          animate={{
            background: [
              "radial-gradient(circle at 20% 50%, rgba(79, 70, 229, 0.4) 0%, transparent 50%)",
              "radial-gradient(circle at 80% 50%, rgba(16, 185, 129, 0.4) 0%, transparent 50%)",
              "radial-gradient(circle at 50% 80%, rgba(79, 70, 229, 0.4) 0%, transparent 50%)",
              "radial-gradient(circle at 20% 50%, rgba(79, 70, 229, 0.4) 0%, transparent 50%)",
            ],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />
        
        {/* Floating particles */}
        {[...Array(12)].map((_, i) => (
          <FloatingParticle key={i} delay={i * 0.5} />
        ))}

        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="max-w-7xl mx-auto">
            {/* Main content */}
            <motion.div
              style={{ y: heroY, opacity: heroOpacity, willChange: 'transform, opacity' }}
              className="text-center space-y-8 mb-24"
            >
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="text-5xl md:text-7xl font-extrabold text-white tracking-tight"
                style={{
                  textShadow: "0 0 60px rgba(79, 70, 229, 0.5), 0 0 100px rgba(16, 185, 129, 0.3)",
                  letterSpacing: "-0.04em",
                }}
              >
                Stop Wasting Time on Fake Leads
              </motion.h1>
              
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="flex items-center justify-center gap-2 mt-4"
              >
                <Check className="h-4 w-4 text-emerald-400" />
                <span className="text-sm font-semibold text-gray-300 bg-white/10 px-4 py-1.5 rounded-full border border-white/20">
                  AI-Powered Lead Verification
                </span>
              </motion.div>
              
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto leading-relaxed"
              >
                AI-powered detection catches bot submissions, disposable emails, and AI-generated fakes that slip through traditional filters.
              </motion.p>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4"
              >
                <Link to="/signup">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      size="lg" 
                      className="text-base shadow-2xl bg-blue-600 hover:bg-blue-700 text-white px-8 py-6"
                    >
                      Analyze Your Leads Free
                    </Button>
                  </motion.div>
                </Link>
                {/* DEMO FEATURE - HIDDEN FOR MVP
                <Link to="/demo">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      size="lg" 
                      variant="ghost" 
                      className="text-base text-gray-300 hover:text-white hover:bg-white/10 px-8 py-6"
                    >
                      Try Live Demo
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </motion.div>
                </Link>
                */}
              </motion.div>
            </motion.div>

            {/* Preview Cards - Desktop staggered diagonal layout */}
            <div className="hidden lg:grid lg:grid-cols-3 gap-8 mt-20 max-w-6xl mx-auto">
              {/* Valid Lead Card */}
              <motion.div
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="lg:translate-y-[-20px]"
              >
                <motion.div
                  whileHover={{ y: -8 }}
                  animate={{
                    y: [-20, -15, -20],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <LeadPreviewCard
                    email="sarah@techstartup.io"
                    confidenceScore={94}
                    flags={["✓ Domain verified", "✓ Business email", "✓ Human-written message"]}
                    delay={0}
                    className="shadow-2xl"
                  />
                </motion.div>
              </motion.div>

              {/* Suspicious Lead Card */}
              <motion.div
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="lg:translate-y-[0px]"
              >
                <motion.div
                  whileHover={{ y: -8 }}
                  animate={{
                    y: [0, 5, 0],
                  }}
                  transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <LeadPreviewCard
                    email="contact@newdomain.xyz"
                    confidenceScore={45}
                    flags={["⚠ New domain (2 months old)", "⚠ AI-generated text detected"]}
                    delay={0}
                    className="shadow-2xl"
                  />
                </motion.div>
              </motion.div>

              {/* High Risk Lead Card */}
              <motion.div
                initial={{ opacity: 0, y: 60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 1, ease: [0.22, 1, 0.36, 1] }}
                className="lg:translate-y-[20px]"
              >
                <motion.div
                  whileHover={{ y: -8 }}
                  animate={{
                    y: [20, 25, 20],
                  }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <LeadPreviewCard
                    email="temp123@throwaway.email"
                    confidenceScore={12}
                    flags={["✕ Disposable email", "✕ Quick completion (3 seconds)", "✕ Duplicate submission"]}
                    delay={0}
                    className="shadow-2xl"
                  />
                </motion.div>
              </motion.div>
            </div>

            {/* Preview Cards - Mobile stacked layout */}
            <div className="lg:hidden space-y-6 mt-16">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
              >
                <LeadPreviewCard
                  email="sarah@techstartup.io"
                  confidenceScore={94}
                  flags={["✓ Domain verified", "✓ Business email", "✓ Human-written message"]}
                  delay={0}
                  className="shadow-2xl"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
              >
                <LeadPreviewCard
                  email="contact@newdomain.xyz"
                  confidenceScore={45}
                  flags={["⚠ New domain (2 months old)", "⚠ AI-generated text detected"]}
                  delay={0}
                  className="shadow-2xl"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 1 }}
              >
                <LeadPreviewCard
                  email="temp123@throwaway.email"
                  confidenceScore={12}
                  flags={["✕ Disposable email", "✕ Quick completion (3 seconds)", "✕ Duplicate submission"]}
                  delay={0}
                  className="shadow-2xl"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Credibility Line */}
      <section className="border-y border-border bg-background py-6">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-gray-500 italic">
            Powered by GPT-4 detection algorithms and real-time email validation APIs
          </p>
        </div>
      </section>

      {/* The Real Cost Section */}
      <section className="bg-white py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <AnimatedSection>
              <h2 className="text-3xl md:text-4xl xl:text-5xl font-bold text-center mb-6 text-gray-900 leading-tight">
                Every Month, 15-20% of Your Leads Are Completely Fake
              </h2>
            </AnimatedSection>
            
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              {[
                { 
                  icon: DollarSign, 
                  title: "💸 Wasted SDR Time",
                  text: "Average SDR spends 8+ hours/week on fake leads" 
                },
                { 
                  icon: BarChart3, 
                  title: "📊 Corrupted Analytics",
                  text: "Fake data ruins your conversion metrics and decisions" 
                },
                { 
                  icon: Clock, 
                  title: "⏱️ Missed Opportunities",
                  text: "Real leads wait while your team chases ghosts" 
                },
              ].map((item, i) => (
                <AnimatedSection key={i} delay={i * 0.1}>
                  <motion.div 
                    whileHover={{ y: -4, boxShadow: "0 10px 30px -5px rgba(0,0,0,0.1)" }}
                    className="bg-white rounded-xl p-6 shadow-md border border-gray-200 h-full hover:border-gray-300 transition-all duration-300"
                  >
                    <h3 className="font-bold text-lg mb-3 text-gray-900">{item.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{item.text}</p>
                  </motion.div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section - The Real Cost */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <AnimatedSection>
              <h2 className="text-3xl md:text-4xl xl:text-5xl font-bold text-center mb-16 text-gray-900 leading-tight">
                The Real Cost of Fake Leads
              </h2>
            </AnimatedSection>
            
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { 
                  icon: Bot, 
                  title: "Bot Submissions",
                  bg: "bg-rose-50",
                  text: "Automated scripts flood your forms with garbage data" 
                },
                { 
                  icon: Brain, 
                  title: "AI-Generated Messages",
                  bg: "bg-amber-50",
                  text: "GPT-written inquiries that pass basic filters but waste follow-up time" 
                },
                { 
                  icon: Mail, 
                  title: "Disposable Emails",
                  bg: "bg-blue-50",
                  text: "Fake addresses that bounce, pollute your CRM, and hurt deliverability" 
                },
              ].map((item, i) => (
                <AnimatedSection key={i} delay={i * 0.1}>
                  <motion.div 
                    whileHover={{ y: -4, boxShadow: "0 15px 35px -5px rgba(0,0,0,0.12)" }}
                    className={`${item.bg} rounded-xl p-6 shadow-lg h-full transition-all duration-300`}
                  >
                    <motion.div 
                      whileHover={{ rotate: 5, scale: 1.1 }}
                      className="w-12 h-12 rounded-lg bg-white flex items-center justify-center mb-4 shadow-sm"
                    >
                      <item.icon className="h-6 w-6 text-gray-700" />
                    </motion.div>
                    <h3 className="font-bold text-lg mb-3 text-gray-900">{item.title}</h3>
                    <p className="text-gray-700 leading-relaxed">{item.text}</p>
                  </motion.div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section - Meet SLF */}
      <section className="relative bg-white py-16 md:py-24 overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-7xl mx-auto">
            <AnimatedSection>
              <h2 className="text-3xl md:text-4xl xl:text-5xl font-bold text-center mb-16 text-gray-900 leading-tight">
                Meet SLF: The Smart Filter Your CRM Needs
              </h2>
            </AnimatedSection>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { 
                  icon: Brain, 
                  title: "AI Text Detection",
                  text: "Catches GPT-written messages that other filters miss",
                  detail: "Uses NLP pattern matching trained on 100K+ samples",
                  code: 'Detected: GPT-4 pattern match'
                },
                { 
                  icon: ShieldCheck, 
                  title: "Multi-Layer Validation",
                  text: "Email verification, domain age checks, and business validation",
                  detail: "7-point verification system",
                  checklist: ["Email format", "Domain age", "Business verification"]
                },
                { 
                  icon: Gauge, 
                  title: "Real-Time Scoring",
                  text: "Confidence percentage with transparent reasoning",
                  detail: "Average response time: <200ms",
                  gauge: true
                },
              ].map((item, i) => (
                <AnimatedSection key={i} delay={i * 0.1}>
                  <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false }}
                    transition={{ duration: 0.6, delay: i * 0.1 }}
                    whileHover={{ y: -6 }}
                    className="group"
                  >
                    <Card className="h-full border-gray-200 hover:border-blue-300 transition-all duration-300 shadow-md hover:shadow-xl">
                      <CardContent className="p-8">
                        <motion.div 
                          whileHover={{ rotate: 10, scale: 1.1 }}
                          className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center mb-6 shadow-lg"
                        >
                          <item.icon className="h-8 w-8 text-white" />
                        </motion.div>
                        <h3 className="font-bold text-xl mb-3 text-gray-900">{item.title}</h3>
                        <p className="text-lg text-gray-600 leading-relaxed mb-4">{item.text}</p>
                        
                        {/* Visual elements */}
                        {item.code && (
                          <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
                            <code className="text-xs font-mono text-red-700">
                              <span className="text-red-500">●</span> {item.code}
                            </code>
                          </div>
                        )}
                        
                        {item.checklist && (
                          <div className="mt-4 space-y-2">
                            {item.checklist.map((checkItem, j) => (
                              <motion.div
                                key={j}
                                initial={{ opacity: 0, x: -10 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 + j * 0.05 }}
                                className="flex items-center gap-2 text-sm text-gray-700"
                              >
                                <Check className="h-4 w-4 text-green-600" />
                                <span>{checkItem}</span>
                              </motion.div>
                            ))}
                          </div>
                        )}
                        
                        {item.gauge && (
                          <div className="mt-4">
                            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                whileInView={{ width: "85%" }}
                                transition={{ duration: 1, delay: i * 0.1 }}
                                className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"
                              />
                            </div>
                          </div>
                        )}
                        
                        {/* Hover tooltip */}
                        <div className="mt-4 text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                          💡 {item.detail}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-gray-50 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <AnimatedSection>
              <h2 className="text-3xl md:text-4xl xl:text-5xl font-bold text-center mb-16 text-gray-900 leading-tight">
                How It Works
              </h2>
            </AnimatedSection>
            
            <div className="space-y-12">
              {[
                { 
                  step: 1, 
                  title: "Add our webhook to your form",
                  desc: "Takes 2 minutes to integrate with any form platform",
                  code: true
                },
                { 
                  step: 2, 
                  title: "We analyze every submission in real time",
                  desc: "Multi-layer AI detection runs automatically on each lead" 
                },
                { 
                  step: 3, 
                  title: "See confidence scores + flags in your dashboard",
                  desc: "Know exactly which leads to prioritize and which to ignore",
                  dashboard: true
                },
              ].map((item, i) => (
                <AnimatedSection key={i} delay={i * 0.1}>
                  <div className="flex flex-col md:flex-row gap-6 items-start">
                    <motion.div 
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="flex-shrink-0 w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 text-white flex items-center justify-center font-bold text-2xl shadow-lg"
                    >
                      {item.step}
                    </motion.div>
                    
                    {/* Connecting line */}
                    {i < 2 && (
                      <div className="hidden md:block absolute left-8 mt-16 w-0.5 h-12 bg-blue-200" />
                    )}
                    
                    <div className="flex-1">
                      <h3 className="font-bold text-xl mb-2 text-gray-900">{item.title}</h3>
                      <p className="text-lg text-gray-600 leading-relaxed mb-4">{item.desc}</p>
                      
                      {item.code && (
                        <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                          curl -X POST https://api.slf.com/webhook
                        </div>
                      )}
                      
                      {item.dashboard && (
                        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-3 h-3 rounded-full bg-green-500" />
                            <span className="text-xs font-semibold text-gray-700">Lead Dashboard Preview</span>
                          </div>
                          <div className="space-y-1 text-xs text-gray-600">
                            <div>✓ sarah@company.io - 94% confidence</div>
                            <div>⚠ contact@new.xyz - 45% confidence</div>
                            <div>✕ temp@fake.com - 12% confidence</div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DEMO FEATURE - HIDDEN FOR MVP LAUNCH - Interactive Demo Section 
      <section className="bg-white py-16 md:py-24 border-y border-gray-200">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <AnimatedSection>
              <h2 className="text-4xl font-bold text-center mb-4 text-gray-900 leading-tight">
                Try It Live
              </h2>
              <p className="text-center text-xl text-gray-600 mb-10 leading-relaxed">
                Test with real or fake examples to see instant scoring
              </p>
            </AnimatedSection>
            
            <AnimatedSection delay={0.2}>
              <Card className="border-gray-200 shadow-lg">
                <CardContent className="pt-8 pb-8 space-y-4">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">
                      Try: temp123@throwaway.email or sarah@techstartup.io
                    </label>
                    <motion.div whileFocus={{ scale: 1.02 }}>
                      <Input
                        placeholder="Enter email address..."
                        value={demoEmail}
                        onChange={(e) => setDemoEmail(e.target.value)}
                        className="transition-all duration-200 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </motion.div>
                  </div>
                  <div>
                    <motion.div whileFocus={{ scale: 1.02 }}>
                      <Input
                        placeholder="Type a message..."
                        value={demoMessage}
                        onChange={(e) => setDemoMessage(e.target.value)}
                        className="transition-all duration-200 focus:ring-2 focus:ring-blue-500/20"
                      />
                    </motion.div>
                  </div>
                  
                  {demoResult && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-6 rounded-lg bg-muted mt-4"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className="font-bold text-lg">Confidence Score</span>
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className={`text-2xl font-bold ${
                            demoResult.confidence >= 60 ? 'text-success' :
                            demoResult.confidence >= 30 ? 'text-warning' : 'text-danger'
                          }`}
                        >
                          {demoResult.confidence}%
                        </motion.span>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-success font-medium">Valid (85%)</span>
                          <span className="text-warning font-medium">Suspicious (12%)</span>
                          <span className="text-danger font-medium">Fake (3%)</span>
                        </div>
                        <div className="h-3 rounded-full overflow-hidden flex">
                          <div className="bg-success" style={{ width: '85%' }} />
                          <div className="bg-warning" style={{ width: '12%' }} />
                          <div className="bg-danger" style={{ width: '3%' }} />
                        </div>
                      </div>
                      
                      {demoResult.flags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-4">
                          {demoResult.flags.map((flag, i) => (
                            <motion.span
                              key={i}
                              initial={{ opacity: 0, scale: 0 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: i * 0.1 }}
                              className="text-xs px-3 py-1.5 rounded-full bg-warning/20 text-warning font-medium"
                            >
                              {flag}
                            </motion.span>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                  
                  <div className="space-y-2">
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Link to="/demo" className="w-full block">
                        <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700 py-4 text-lg font-semibold">
                          See Live Results →
                        </Button>
                      </Link>
                    </motion.div>
                    <p className="text-sm text-gray-500 text-center">
                      No signup required • Instant analysis
                    </p>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </div>
      </section>
      */}

      {/* Comparison Table */}
      <section className="bg-gray-50 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <AnimatedSection>
              <h2 className="text-3xl md:text-4xl xl:text-5xl font-bold text-center mb-16 text-gray-900 leading-tight">
                SLF vs Traditional Filters
              </h2>
            </AnimatedSection>
            
            <AnimatedSection delay={0.2}>
              <Card className="border-gray-200 shadow-lg">
                <CardContent className="pt-8 pb-8">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left p-4 font-bold text-gray-900">Feature</th>
                          <th className="text-center p-4 font-bold text-gray-900">Traditional Solutions</th>
                          <th className="text-center p-4 font-bold bg-green-50 text-green-900 border-l-2 border-green-500">SLF</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { feature: "Stops bots", traditional: true, slf: true },
                          { feature: "Catches AI text", traditional: false, slf: true },
                          { feature: "Email validation", traditional: "Partial", slf: true },
                          { feature: "Domain age check", traditional: false, slf: true },
                          { feature: "Behavioral analysis", traditional: false, slf: true },
                          { feature: "Transparent scoring", traditional: false, slf: true },
                        ].map((row, i) => (
                          <motion.tr
                            key={i}
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: false }}
                            transition={{ delay: i * 0.05 }}
                            className="border-b border-gray-100"
                          >
                            <td className="p-4 text-gray-900">{row.feature}</td>
                            <td className="text-center p-4 text-gray-600">
                              {row.traditional === true && <Check className="h-5 w-5 text-green-600 mx-auto" />}
                              {row.traditional === false && <span className="text-gray-400">—</span>}
                              {typeof row.traditional === "string" && <span className="text-sm">{row.traditional}</span>}
                            </td>
                            <td className="text-center p-4 bg-green-50 border-l-2 border-green-500">
                              {row.slf ? <Check className="h-5 w-5 text-green-600 mx-auto" /> : "—"}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section className="bg-white py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <AnimatedSection>
              <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-gray-900 leading-tight">
                Calculate Your Savings
              </h2>
              <p className="text-center text-lg text-gray-600 mb-10 leading-relaxed">
                See how much time and money you'll save with SLF
              </p>
            </AnimatedSection>
            
            <AnimatedSection delay={0.2}>
              <Card className="border-gray-200 shadow-lg">
                <CardContent className="pt-8 pb-8">
                  <div className="space-y-6">
                    {/* Step 1: Input Fields */}
                    <div>
                      <label className="text-sm font-semibold mb-3 block text-gray-900">Leads per month</label>
                      <Input
                        type="number"
                        value={leadsPerMonth}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v === "") { setLeadsPerMonth("0"); return; }
                          setLeadsPerMonth(v.replace(/^0+(?=\d)/, ""));
                        }}
                        className="text-lg"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold mb-3 block text-gray-900">Estimated % fake</label>
                      <Input
                        type="number"
                        value={fakePercent}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v === "") { setFakePercent("0"); return; }
                          setFakePercent(v.replace(/^0+(?=\d)/, ""));
                        }}
                        className="text-lg"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold mb-3 block text-gray-900">SDR hourly cost ($)</label>
                      <Input
                        type="number"
                        value={sdrCost}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v === "") { setSdrCost("0"); return; }
                          setSdrCost(v.replace(/^0+(?=\d)/, ""));
                        }}
                        className="text-lg"
                      />
                    </div>

                    {/* Step 2: Plan Selector */}
                    <div className="pt-4 border-t border-gray-200">
                      <h3 className="text-lg font-semibold mb-3 text-gray-900">Choose your plan</h3>
                      <div className="flex gap-3 mb-4">
                        {[
                          { id: "starter" as const, name: "Starter", basePrice: "$9/mo", baseLimit: 500 },
                          { id: "pro" as const, name: "Pro", basePrice: "$21/mo", popular: true, baseLimit: 2000 },
                        ].map((plan) => (
                          <div key={plan.id} className="flex-1 relative">
                            {plan.popular && (
                              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full font-semibold whitespace-nowrap z-10">
                                Most Popular
                              </div>
                            )}
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => setSelectedPlan(plan.id)}
                              className={`w-full p-3 rounded-lg border-2 transition-all ${
                                selectedPlan === plan.id
                                  ? "border-blue-600 bg-blue-50 text-blue-700"
                                  : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                              }`}
                            >
                              <div className="font-bold text-sm">{plan.name}</div>
                              <div className="text-xs font-semibold mt-1">
                                {plan.basePrice}
                              </div>
                            </motion.button>
                          </div>
                        ))}
                      </div>
                      
                      {/* Custom pricing note */}
                      {showCustomPricingNote && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800"
                        >
                          💼 For {leads.toLocaleString()} leads/month, <span className="font-semibold">contact us for custom pricing</span>
                        </motion.div>
                      )}

                      {/* Pricing Info */}
                      <div className="text-center mt-4 text-sm text-gray-600">
                        <p>
                          {selectedPlan === "starter" ? "Starter: $9-$25/mo" : "Pro: $21-$29/mo"} based on lead volume
                        </p>
                      </div>
                    </div>

                    {/* Step 3: Comparison Layout */}
                    <div className="grid md:grid-cols-2 gap-4 pt-4">
                      <motion.div 
                        key={monthlyWaste}
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="p-6 rounded-lg bg-rose-50 border-l-4 border-rose-500"
                      >
                        <div className="text-xs text-gray-600 mb-1 font-medium">Current monthly waste</div>
                        <motion.div 
                          key={monthlyWaste}
                          initial={{ scale: 1.2 }}
                          animate={{ scale: 1 }}
                          className="text-4xl font-bold text-rose-600 mb-1"
                        >
                          ${monthlyWaste.toLocaleString()}
                        </motion.div>
                        <div className="text-sm text-gray-600">Cost from fake leads</div>
                      </motion.div>

                      <motion.div 
                        key={`${selectedPlan}-${leads}`}
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="p-6 rounded-lg bg-emerald-50 border-l-4 border-emerald-500"
                      >
                        <div className="text-xs text-gray-600 mb-1 font-medium">With SLF</div>
                        <motion.div 
                          key={`cost-${selectedPlan}-${leads}`}
                          initial={{ scale: 1.2 }}
                          animate={{ scale: 1 }}
                          className="text-4xl font-bold text-emerald-600 mb-1"
                        >
                          ${Math.round(planCost).toLocaleString()}/mo
                        </motion.div>
                        <div className="text-sm text-gray-600">Plan cost</div>
                      </motion.div>
                    </div>

                    {/* Result Banner */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${netSavings}-${roi}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className={`p-4 rounded-lg text-center ${
                          roi > 10 ? "bg-emerald-100 text-emerald-800" :
                          roi >= 3 ? "bg-amber-100 text-amber-800" :
                          "bg-gray-100 text-gray-800"
                        }`}
                      >
                        <div className="text-xl font-bold">
                          Net savings: ${Math.round(netSavings).toLocaleString()}/mo • ROI: {roi.toFixed(1)}×
                        </div>
                      </motion.div>
                    </AnimatePresence>

                    {/* Step 4: Enhanced CTA */}
                    <div className="pt-4 text-center space-y-3">
                      <Link to="/signup" className="w-full block">
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 text-lg">
                            Start Free Trial — Save ${Math.round(netSavings).toLocaleString()}+ This Month
                          </Button>
                        </motion.div>
                      </Link>
                      {/* DEMO FEATURE - HIDDEN FOR MVP
                      <Link to="/demo" className="text-blue-600 hover:underline text-sm block">
                        → Try live demo with your own leads
                      </Link>
                      */}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Founder Note */}
      <section className="container mx-auto px-4 py-24">
        <div className="max-w-2xl mx-auto">
          <AnimatedSection>
            <Card className="border-2 hover:border-primary/30 transition-all duration-300">
              <CardContent className="pt-8 pb-8">
                <div className="flex gap-6 items-start">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex-shrink-0" />
                  <div>
                    <p className="text-muted-foreground mb-6 leading-relaxed italic">
                      "I built SLF after watching sales teams spend hours every week chasing bot submissions and AI-generated junk. The waste was obvious — the solution wasn't. Now teams using SLF get their time back and focus on real prospects."
                    </p>
                    <p className="text-sm font-bold">— Founder, SLF</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="bg-muted/30 py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <AnimatedSection>
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-4" style={{ letterSpacing: "-0.02em" }}>
                  Choose Your Plan
                </h2>
                <p className="text-xl text-muted-foreground">
                  Start protecting your leads today
                </p>
              </div>
            </AnimatedSection>
            
            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {/* Starter Plan */}
              <AnimatedSection delay={0.1}>
                <motion.div 
                  whileHover={{ y: -4, boxShadow: "0 20px 40px -10px rgba(0,0,0,0.2)" }}
                  className="h-full"
                >
                  <Card className="h-full flex flex-col" style={{ backgroundColor: '#141414' }}>
                    <CardContent className="pt-8 pb-8 flex flex-col flex-1">
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold mb-2">Starter</h3>
                        <p className="text-muted-foreground mb-6">Perfect for small businesses</p>
                        
                        <motion.div
                          key={starterLeadLimit}
                          initial={{ scale: 0.95, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.3 }}
                          className="mb-6"
                        >
                          <div className="text-5xl font-bold mb-2">
                            ${PRICING.starter[starterLeadLimit as keyof typeof PRICING.starter]}
                          </div>
                          <div className="text-muted-foreground">per month</div>
                        </motion.div>

                        <div className="mb-6">
                          <label className="text-sm text-muted-foreground mb-2 block">
                            {starterLeadLimit.toLocaleString()} leads/month included
                          </label>
                          <Select
                            value={starterLeadLimit.toString()}
                            onValueChange={(value) => setStarterLeadLimit(Number(value) as 500 | 1000 | 2000 | 3000 | 4000 | 5000)}
                          >
                            <SelectTrigger className="bg-background/50 border-border">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border">
                              {Object.entries(PRICING.starter).map(([leads, price]) => (
                                <SelectItem key={leads} value={leads}>
                                  {Number(leads).toLocaleString()} leads - ${price}/mo
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="border-t border-border pt-6 mb-6">
                          <ul className="space-y-3">
                            {STARTER_FEATURES.map((feature, index) => (
                              <li key={index} className="flex items-start gap-3">
                                <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <span className="text-sm">{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <Link to="/signup" className="w-full block mt-auto">
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90">
                            Get Started →
                          </Button>
                        </motion.div>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatedSection>

              {/* Pro Plan */}
              <AnimatedSection delay={0.2}>
                <motion.div 
                  whileHover={{ y: -4, boxShadow: "0 0 60px rgba(139, 92, 246, 0.3)" }}
                  className="h-full md:scale-105"
                >
                  <Card 
                    className="h-full flex flex-col relative" 
                    style={{ 
                      backgroundColor: '#141414',
                      border: '2px solid rgba(139, 92, 246, 0.3)',
                      boxShadow: '0 0 40px rgba(139, 92, 246, 0.15)'
                    }}
                  >
                    <div className="absolute -top-3 right-4">
                      <span className="bg-gradient-to-r from-primary to-purple-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                        ⭐ Popular
                      </span>
                    </div>

                    <CardContent className="pt-8 pb-8 flex flex-col flex-1">
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold mb-2">Pro</h3>
                        <p className="text-muted-foreground mb-6">For growing teams</p>
                        
                        <motion.div
                          key={proLeadLimit}
                          initial={{ scale: 0.95, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.3 }}
                          className="mb-6"
                        >
                          <div className="text-5xl font-bold mb-2">
                            ${PRICING.pro[proLeadLimit as keyof typeof PRICING.pro]}
                          </div>
                          <div className="text-muted-foreground">per month</div>
                        </motion.div>

                        <div className="mb-6">
                          <label className="text-sm text-muted-foreground mb-2 block">
                            {proLeadLimit.toLocaleString()} leads/month included
                          </label>
                          <Select
                            value={proLeadLimit.toString()}
                            onValueChange={(value) => setProLeadLimit(Number(value) as 2000 | 3000 | 4000 | 5000)}
                          >
                            <SelectTrigger className="bg-background/50 border-border">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border">
                              {Object.entries(PRICING.pro).map(([leads, price]) => (
                                <SelectItem key={leads} value={leads}>
                                  {Number(leads).toLocaleString()} leads - ${price}/mo
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="border-t border-border pt-6 mb-6">
                          <ul className="space-y-3">
                            {PRO_FEATURES.map((feature, index) => (
                              <li key={index} className="flex items-start gap-3">
                                <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <span className="text-sm">{feature}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <Link to="/signup" className="w-full block mt-auto">
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button className="w-full bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90">
                            Get Started →
                          </Button>
                        </motion.div>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              </AnimatedSection>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-700 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <AnimatedSection>
              <h2 className="text-3xl md:text-4xl xl:text-5xl font-bold mb-4 text-white leading-tight">
                Start with 100 Free Lead Analyses
              </h2>
              <p className="text-xl text-blue-100 mb-8 leading-relaxed">
                No credit card required • 2-minute setup • Cancel anytime
              </p>
              <div className="flex justify-center py-6">
                <Link to="/signup">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button 
                      size="lg" 
                      className="text-lg px-10 py-5 bg-white text-blue-700 hover:bg-gray-100 shadow-xl font-bold"
                    >
                      Analyze 100 Leads Free
                    </Button>
                  </motion.div>
                </Link>
              </div>
              
              {/* Trust badges */}
              <div className="flex flex-wrap justify-center gap-6 mt-8 text-sm text-blue-100">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  <span>🔒 Enterprise-grade security</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4" />
                  <span>⚡ 99.9% Uptime SLA</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4" />
                  <span>🌍 GDPR & CCPA Ready</span>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 mb-12">
              <div>
                <div className="text-2xl font-bold mb-4 text-gray-900">SLF</div>
                <p className="text-sm text-gray-600 mb-4">
                  Smart Lead Fraud Detection
                </p>
                <div className="flex items-center gap-2 text-xs text-green-600">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="font-medium">● All systems operational</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-12">
                <div>
                  <h4 className="font-bold mb-4 text-sm text-gray-900">Product</h4>
                  <ul className="space-y-3">
                    <li><a href="#how-it-works" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">How It Works</a></li>
                    <li><a href="#pricing" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Pricing</a></li>
                    <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Docs</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold mb-4 text-sm text-gray-900">Company</h4>
                  <ul className="space-y-3">
                    <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Privacy</a></li>
                    <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Terms</a></li>
                    <li><a href="#" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Contact</a></li>
                  </ul>
                </div>
              </div>
            </div>
            <div className="pt-8 border-t border-gray-200 text-center text-sm text-gray-600">
              © 2025 SLF. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
