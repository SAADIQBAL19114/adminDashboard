import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ThankYou() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="flex justify-center">
          <div className="rounded-full bg-primary/10 p-6">
            <CheckCircle className="w-24 h-24 text-primary" />
          </div>
        </div>
        
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            Thank You!
          </h1>
          <p className="text-xl text-muted-foreground max-w-xl mx-auto">
            Your responses have been successfully recorded. Your participation helps us understand pedestrian behavior and improve road safety.
          </p>
        </div>

        <Button
          size="lg"
          onClick={() => navigate("/")}
          className="mt-8"
        >
          Return to Home
        </Button>
      </div>
    </div>
  );
}
