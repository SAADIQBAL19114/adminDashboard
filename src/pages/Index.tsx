import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useNavigate } from "react-router-dom";
import { Users, Shield, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";

const Index = () => {
  const navigate = useNavigate();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [privacyChoice, setPrivacyChoice] = useState<string | null>(null);

  // track theme by observing <html class="..."> for "dark"
  const [isDark, setIsDark] = useState(false);
  useEffect(() => {
    if (typeof document === "undefined") return;
    const update = () => setIsDark(document.documentElement.classList.contains("dark"));
    update();
    const obs = new MutationObserver(() => update());
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Theme toggle */}
      <div className="fixed top-4 right-4 z-50">
        <div className="flex items-center gap-1 bg-card/60 dark:bg-card/70 px-2 py-0.5 rounded-full shadow-sm hover:scale-105 transition-transform h-7">
          <div className="w-6 h-6 flex items-center justify-center">
            <ThemeToggle />
          </div>
          <span className="text-xs font-medium text-muted-foreground">
            {isDark ? "Light Mode" : "Dark Mode"}
          </span>
        </div>
      </div>

      <div className="container mx-auto px-4 pt-16 md:pt-24 pb-0">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-primary bg-clip-text text-transparent leading-tight">
            Pedestrian Psychology Machine
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Help us understand pedestrian behavior in various traffic scenarios to improve road safety.
          </p>
          <div className="flex justify-center mt-8 gap-8">
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button
              size="lg"
              onClick={() => navigate("/survey")}
              className="text-lg px-12 sm:px-16 w-full sm:w-auto md:w-72"
            >
              Start Survey
            </Button>

            {/* Admin button kept in the code for functionality but hidden from UI */}
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/admin/login")}
              className="text-lg px-8 hidden"
            >
              Admin Login
            </Button>
          </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button
  size="lg"
  onClick={() => (window.location.href = "https://videorecorderapp.netlify.app/")}
  className="text-lg px-12 sm:px-16 w-full sm:w-auto md:w-72"
>
  Video Recorder
</Button>

            {/* Admin button kept in the code for functionality but hidden from UI */}
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/admin/login")}
              className="text-lg px-8 hidden"
            >
              Admin Login
            </Button>
          </div>
          </div>
          

          <div className="grid md:grid-cols-3 gap-8 pt-16">
            <div className="space-y-4 p-6 rounded-2xl bg-card shadow-sm">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Anonymous & Secure</h3>
              <p className="text-muted-foreground">
                Your responses are confidential and stored securely
              </p>
            </div>

            <div className="space-y-4 p-6 rounded-2xl bg-card shadow-sm">
              <div className="w-12 h-12 rounded-full bg-accent/30 flex items-center justify-center mx-auto">
                <TrendingUp className="w-6 h-6 text-accent-foreground" />
              </div>
              <h3 className="text-xl font-semibold">Quick & Easy</h3>
              <p className="text-muted-foreground">
                Takes only 10-15 minutes to complete all questions
              </p>
            </div>

            <div className="space-y-4 p-6 rounded-2xl bg-card shadow-sm">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Research Purpose</h3>
              <p className="text-muted-foreground">
                Data used solely for academic research on road safety
              </p>
            </div>
          </div>

          {/* Small centered Privacy Policy link */}
          <div className="pt-6 pb-4 text-center text-sm mb-6">
            <span>© 2025 Pedestrian Psychology Machine</span>
            <span className="px-2" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="underline text-primary hover:text-primary/80 transition-colors"
              aria-haspopup="dialog"
            >
              Privacy Policy
            </button>
            <span className="px-2" aria-hidden="true">|</span>
            <span>All Rights Reserved</span>
          </div>
        </div>
      </div>

      {/* Privacy Policy Dialog (same content as demographics page) */}
      <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
        <DialogContent
          className="max-w-3xl space-y-2"
          overlayClassName="bg-background/20 backdrop-blur-sm dark:bg-neutral-900/20"
        >
          <DialogHeader className="text-center sm:text-center">
            <DialogTitle className="text-4xl font-bold text-primary tracking-tight mt-4 mb-3">Privacy Policy</DialogTitle>
          </DialogHeader>
          <div className="space-y-5">
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              <p className="text-justify">
                We collect the demographic information you provide (e.g., age range, education level, country) solely
                for aggregated research analysis. No directly identifying information beyond the email you supply is
                required. Your email, if given, is stored separately from responses and used only for follow‑up communication
                related to this study.
              </p>
              <p className="text-justify">
                Technical data (such as approximate IP-derived region, browser type, and timestamps) may be processed to
                maintain platform security and quality. We do not sell or share your data with third parties except
                anonymized, aggregated results in academic publications.
              </p>
              <p className="text-justify">
                You can request deletion of your raw responses at any time before anonymization. After aggregation, removal
                of individual records is no longer technically feasible. We implement reasonable safeguards to protect the
                confidentiality and integrity of stored data.
              </p>
              <ul className="list-disc pl-5 space-y-1 marker:text-blue-600">
                <li>Purpose: Academic research and statistical analysis only.</li>
                <li>Retention: Raw responses kept up to 12 months, then anonymized.</li>
                <li>Security: Access restricted to authorized research team members.</li>
                <li>Rights: Access, correction, deletion (before anonymization), withdrawal of consent.</li>
              </ul>
            </div>
            <RadioGroup
              value={privacyChoice ?? ""}
              onValueChange={(v) => setPrivacyChoice(v)}
              aria-label="Privacy policy agreement"
              className="space-y-2"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="agree" id="privacy-agree-index" />
                <Label htmlFor="privacy-agree-index" className="text-sm">I Agree</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="disagree" id="privacy-disagree-index" />
                <Label htmlFor="privacy-disagree-index" className="text-sm">I Disagree</Label>
              </div>
            </RadioGroup>
          </div>
          <DialogFooter className="flex flex-col">
            <div className="w-full flex justify-center">
              <Button
                type="button"
                size="lg"
                className="px-12 text-base"
                onClick={() => setPrivacyOpen(false)}
                aria-label="Close privacy policy dialog"
              >
                Close
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;
