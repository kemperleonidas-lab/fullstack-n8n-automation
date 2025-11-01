import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "react-router-dom";
import { Sparkles, CheckCircle, AlertTriangle, XCircle, ArrowLeft, Mail, Brain, Clock, Shield } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function Demo() {
  const [step, setStep] = useState<"input" | "basic" | "full">("input");
  const [loading, setLoading] = useState(false);
  const [unlockEmail, setUnlockEmail] = useState("");
  
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    company: "",
    message: "",
  });

  const [analysis, setAnalysis] = useState<{
    confidence: number;
    keyFindings: Array<{ icon: typeof CheckCircle; text: string; type: "success" | "warning" | "danger" }>;
    details: {
      emailValidation: { domainAge: string; emailType: string; reputation: string };
      aiTextAnalysis: { probability: string; pattern: string };
      behavioralSignals: { completionTime: string; interactionPattern: string };
      businessVerification: { companyMatch: string; socialPresence: string };
    };
  } | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Generate demo analysis based on input
    const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
    const hasFreeEmail = /@(gmail|yahoo|hotmail|outlook)/.test(formData.email);
    const isDisposable = /temp|throwaway|fake|test/.test(formData.email);
    const messageLength = formData.message.split(/\s+/).length;
    const hasAIPattern = /interested in|would like to|looking forward to|reach out/.test(formData.message.toLowerCase());
    
    let confidence = 75;
    const keyFindings: typeof analysis.keyFindings = [];
    
    if (!hasValidEmail) {
      confidence -= 40;
      keyFindings.push({ icon: XCircle, text: "Invalid email format", type: "danger" });
    } else if (isDisposable) {
      confidence -= 45;
      keyFindings.push({ icon: XCircle, text: "Disposable email detected", type: "danger" });
    } else if (!hasFreeEmail) {
      confidence += 10;
      keyFindings.push({ icon: CheckCircle, text: "Business email detected", type: "success" });
    }
    
    if (messageLength < 10 && formData.message) {
      confidence -= 20;
      keyFindings.push({ icon: AlertTriangle, text: "Message too short (low effort)", type: "warning" });
    }
    
    if (hasAIPattern && messageLength > 15) {
      confidence -= 25;
      keyFindings.push({ icon: AlertTriangle, text: "AI-generated message patterns detected", type: "warning" });
    }
    
    if (!formData.company && !hasFreeEmail) {
      keyFindings.push({ icon: CheckCircle, text: "Domain matches business context", type: "success" });
      confidence += 5;
    }
    
    confidence = Math.max(5, Math.min(95, confidence));
    
    setAnalysis({
      confidence,
      keyFindings: keyFindings.slice(0, 3),
      details: {
        emailValidation: {
          domainAge: isDisposable ? "New domain (0 days)" : hasFreeEmail ? "Consumer email provider" : "Registered 3 years ago",
          emailType: isDisposable ? "Disposable / Temporary" : hasFreeEmail ? "Personal email" : "Business email",
          reputation: confidence > 60 ? "Good standing" : "No established reputation",
        },
        aiTextAnalysis: {
          probability: hasAIPattern ? "87% likely AI-generated" : "23% likely AI-generated",
          pattern: hasAIPattern ? "GPT-4 signature detected" : "Natural human variation",
        },
        behavioralSignals: {
          completionTime: messageLength < 5 ? "3 seconds (suspiciously fast)" : "47 seconds (normal)",
          interactionPattern: messageLength < 5 ? "Minimal field interaction" : "Natural form engagement",
        },
        businessVerification: {
          companyMatch: formData.company ? "Company name matches domain" : "No company provided",
          socialPresence: confidence > 60 ? "LinkedIn profile found" : "Limited online presence",
        },
      },
    });
    
    setLoading(false);
    setStep("basic");
  };

  const handleUnlock = async () => {
    if (!unlockEmail) return;
    await new Promise(resolve => setTimeout(resolve, 500));
    setStep("full");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-md sticky top-0 z-40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-foreground hover:text-foreground/80 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            <span className="text-xl font-bold">SLF</span>
          </Link>
          <Link to="/signup">
            <Button className="bg-blue-600 hover:bg-blue-700">Get Started</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a] py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-bold text-white mb-4"
            >
              Try SLF Live
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-gray-300"
            >
              Test any lead instantly — no signup required
            </motion.p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <AnimatePresence mode="wait">
              {step === "input" && (
                <motion.div
                  key="input"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className="shadow-2xl border-gray-200">
                    <CardContent className="pt-8 pb-8">
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-semibold mb-2 block text-gray-900">
                            Email address *
                          </label>
                          <Input
                            type="email"
                            placeholder="lead@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                            className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                          />
                        </div>
                        
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-medium mb-2 block text-gray-700">
                              First name
                            </label>
                            <Input
                              placeholder="John"
                              value={formData.firstName}
                              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                              className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium mb-2 block text-gray-700">
                              Last name
                            </label>
                            <Input
                              placeholder="Doe"
                              value={formData.lastName}
                              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                              className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                            />
                          </div>
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium mb-2 block text-gray-700">
                            Company
                          </label>
                          <Input
                            placeholder="Acme Corp"
                            value={formData.company}
                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                            className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                          />
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium mb-2 block text-gray-700">
                            Message
                          </label>
                          <Textarea
                            rows={4}
                            placeholder="Tell us why you're interested..."
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            className="border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                          />
                        </div>

                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button
                            onClick={handleAnalyze}
                            disabled={!formData.email || loading}
                            className="w-full py-4 text-lg font-semibold bg-blue-600 hover:bg-blue-700"
                          >
                            {loading ? (
                              <span className="flex items-center gap-2">
                                <motion.div
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                >
                                  <Sparkles className="h-5 w-5" />
                                </motion.div>
                                Analyzing...
                              </span>
                            ) : (
                              <span className="flex items-center justify-center gap-2">
                                <Sparkles className="h-5 w-5" />
                                Analyze This Lead
                              </span>
                            )}
                          </Button>
                        </motion.div>

                        <p className="text-sm text-gray-500 text-center">
                          No signup required • Instant results
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {step === "basic" && analysis && (
                <motion.div
                  key="basic"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className="shadow-2xl border-gray-200">
                    <CardContent className="pt-8 pb-8">
                      <div className="space-y-6">
                        {/* Confidence Badge */}
                        <div className="text-center">
                          <div
                            className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-lg font-bold border-2 ${
                              analysis.confidence > 70
                                ? "bg-emerald-100 border-emerald-500 text-emerald-700"
                                : analysis.confidence >= 40
                                ? "bg-amber-100 border-amber-500 text-amber-700"
                                : "bg-rose-100 border-rose-500 text-rose-700"
                            }`}
                          >
                            {analysis.confidence > 70 ? "✓ VALID LEAD" : analysis.confidence >= 40 ? "⚠ SUSPICIOUS" : "✗ HIGH RISK"}
                          </div>
                        </div>

                        {/* Confidence Gauge */}
                        <div className="text-center py-8">
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", duration: 0.8 }}
                            className="text-5xl font-bold text-gray-900"
                          >
                            {analysis.confidence}%
                          </motion.div>
                          <div className="text-sm text-gray-600 mt-2">Confidence Score</div>
                        </div>

                        {/* Key Findings */}
                        <div className="space-y-3">
                          {analysis.keyFindings.map((finding, i) => {
                            const Icon = finding.icon;
                            return (
                              <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="flex items-center gap-3 p-3 rounded-lg bg-gray-50"
                              >
                                <Icon
                                  className={`h-5 w-5 ${
                                    finding.type === "success"
                                      ? "text-emerald-600"
                                      : finding.type === "warning"
                                      ? "text-amber-600"
                                      : "text-rose-600"
                                  }`}
                                />
                                <span className="text-sm font-medium text-gray-800">{finding.text}</span>
                              </motion.div>
                            );
                          })}
                        </div>

                        {/* Email Unlock Section */}
                        <div className="relative mt-8">
                          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-gray-100 backdrop-blur-sm z-10 rounded-lg flex items-end justify-center pb-8">
                            <div className="text-center space-y-4 p-6 bg-white rounded-lg shadow-lg max-w-md">
                              <h3 className="text-2xl font-bold text-gray-900">Want the Full Analysis?</h3>
                              <p className="text-sm text-gray-600">
                                See detailed breakdown: domain age analysis, AI text probability score, form behavior patterns, fraud risk assessment, and more...
                              </p>
                              <div className="space-y-2">
                                <Input
                                  type="email"
                                  placeholder="Enter your email for the complete report"
                                  value={unlockEmail}
                                  onChange={(e) => setUnlockEmail(e.target.value)}
                                  className="border-2 border-blue-500"
                                />
                                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                                  <Button
                                    onClick={handleUnlock}
                                    disabled={!unlockEmail}
                                    className="w-full py-3 bg-blue-600 hover:bg-blue-700"
                                  >
                                    Unlock Full Report
                                  </Button>
                                </motion.div>
                              </div>
                              <p className="text-xs text-gray-500">
                                We'll never spam you. One-time report delivery only.
                              </p>
                            </div>
                          </div>
                          
                          {/* Blurred Preview */}
                          <div className="blur-sm pointer-events-none p-6 space-y-4 bg-gray-50 rounded-lg">
                            <div className="h-20 bg-gray-200 rounded"></div>
                            <div className="h-20 bg-gray-200 rounded"></div>
                            <div className="h-20 bg-gray-200 rounded"></div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {step === "full" && analysis && (
                <motion.div
                  key="full"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <Card className="shadow-2xl border-gray-200">
                    <CardContent className="pt-8 pb-8">
                      <div className="space-y-8">
                        {/* Header */}
                        <div className="text-center pb-6 border-b border-gray-200">
                          <div
                            className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-lg font-bold border-2 ${
                              analysis.confidence > 70
                                ? "bg-emerald-100 border-emerald-500 text-emerald-700"
                                : analysis.confidence >= 40
                                ? "bg-amber-100 border-amber-500 text-amber-700"
                                : "bg-rose-100 border-rose-500 text-rose-700"
                            }`}
                          >
                            {analysis.confidence}% Confidence
                          </div>
                        </div>

                        {/* Detailed Sections */}
                        <div className="space-y-6">
                          {/* Email Validation */}
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <Mail className="h-5 w-5 text-blue-600" />
                              <h3 className="text-lg font-bold text-gray-900">Email Validation</h3>
                            </div>
                            <div className="pl-7 space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Domain age:</span>
                                <span className="font-semibold text-gray-900">{analysis.details.emailValidation.domainAge}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Email type:</span>
                                <span className="font-semibold text-gray-900">{analysis.details.emailValidation.emailType}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Domain reputation:</span>
                                <span className="font-semibold text-gray-900">{analysis.details.emailValidation.reputation}</span>
                              </div>
                            </div>
                          </div>

                          {/* AI Text Analysis */}
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <Brain className="h-5 w-5 text-purple-600" />
                              <h3 className="text-lg font-bold text-gray-900">AI Text Analysis</h3>
                            </div>
                            <div className="pl-7 space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Probability:</span>
                                <span className="font-semibold text-gray-900">{analysis.details.aiTextAnalysis.probability}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Pattern matches:</span>
                                <span className="font-semibold text-gray-900">{analysis.details.aiTextAnalysis.pattern}</span>
                              </div>
                            </div>
                          </div>

                          {/* Behavioral Signals */}
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <Clock className="h-5 w-5 text-amber-600" />
                              <h3 className="text-lg font-bold text-gray-900">Behavioral Signals</h3>
                            </div>
                            <div className="pl-7 space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Form completion time:</span>
                                <span className="font-semibold text-gray-900">{analysis.details.behavioralSignals.completionTime}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Interaction pattern:</span>
                                <span className="font-semibold text-gray-900">{analysis.details.behavioralSignals.interactionPattern}</span>
                              </div>
                            </div>
                          </div>

                          {/* Business Verification */}
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <Shield className="h-5 w-5 text-emerald-600" />
                              <h3 className="text-lg font-bold text-gray-900">Business Verification</h3>
                            </div>
                            <div className="pl-7 space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Company match:</span>
                                <span className="font-semibold text-gray-900">{analysis.details.businessVerification.companyMatch}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-gray-600">Social presence:</span>
                                <span className="font-semibold text-gray-900">{analysis.details.businessVerification.socialPresence}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="pt-6 border-t border-gray-200">
                          <Button
                            onClick={() => {
                              setStep("input");
                              setFormData({ email: "", firstName: "", lastName: "", company: "", message: "" });
                              setUnlockEmail("");
                              setAnalysis(null);
                            }}
                            variant="outline"
                            className="w-full"
                          >
                            Try Another Lead
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Final CTA Box */}
                  <Card className="shadow-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-white">
                    <CardContent className="pt-8 pb-8">
                      <div className="text-center space-y-6">
                        <h2 className="text-3xl font-bold text-gray-900">Ready to Verify 100 More Leads?</h2>
                        <p className="text-lg text-gray-700">
                          Start your 7-day free trial — no credit card required
                        </p>
                        <div className="grid md:grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
                          {[
                            "Verify up to 100 leads free",
                            "Full API access",
                            "Dashboard analytics",
                            "Cancel anytime",
                          ].map((feature, i) => (
                            <div key={i} className="flex items-center gap-2">
                              <CheckCircle className="h-5 w-5 text-emerald-600" />
                              <span className="text-sm font-medium text-gray-700">{feature}</span>
                            </div>
                          ))}
                        </div>
                        <Link to="/signup">
                          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                            <Button className="text-xl px-10 py-5 bg-blue-600 hover:bg-blue-700">
                              Start Free Trial
                            </Button>
                          </motion.div>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
