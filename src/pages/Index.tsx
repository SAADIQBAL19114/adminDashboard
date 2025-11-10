import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useNavigate } from "react-router-dom";
import { Users, Shield, TrendingUp } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold bg-gradient-primary bg-clip-text text-transparent leading-tight">
            Pedestrian Intention Survey
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
            Help us understand pedestrian behavior in various traffic scenarios to improve road safety
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button size="lg" onClick={() => navigate("/survey")} className="text-lg px-8">
              Start Survey
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/admin/login")}
              className="text-lg px-8"
            >
              Admin Login
            </Button>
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
              <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mx-auto">
                <TrendingUp className="w-6 h-6 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold">Quick & Easy</h3>
              <p className="text-muted-foreground">
                Takes only 10-15 minutes to complete all questions
              </p>
            </div>

            <div className="space-y-4 p-6 rounded-2xl bg-card shadow-sm">
              <div className="w-12 h-12 rounded-full bg-accent/30 flex items-center justify-center mx-auto">
                <Shield className="w-6 h-6 text-accent-foreground" />
              </div>
              <h3 className="text-xl font-semibold">Research Purpose</h3>
              <p className="text-muted-foreground">
                Data used solely for academic research on road safety
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
