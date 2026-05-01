import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { DemographicForm } from "@/components/survey/DemographicForm";
import { ScenarioQuestion } from "@/components/survey/ScenarioQuestion";
import { ProgressBar } from "@/components/survey/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DemographicData, ScenarioAnswers, ScenarioQuestion as ScenarioQuestionType } from "@/types/survey";
import { scenarioQuestions } from "@/data/surveyQuestions";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
// ...existing code...

export default function Survey() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [demographicData, setDemographicData] = useState<DemographicData>({
    residence: "",
    email: "",
    origin: "",
    gender: "",
    age: "",
    education: "",
    marital: "",
    children: "",
    employed: "",
    license: "",
  });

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

  const [scenarioAnswers, setScenarioAnswers] = useState<ScenarioAnswers>({
    q1: "",
    q2: "",
    q3: "",
    q4: "",
    q5: "",
    q6: "",
    q7: "",
    q8: "",
    q9: "",
    q10: "",
    q11: "",
    q12: "",
  });

  const [questions, setQuestions] = useState<ScenarioQuestionType[]>(scenarioQuestions);

  useEffect(() => {
    fetch('/api/questions')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setQuestions(data.map((q: ScenarioQuestionType & { qId?: string }) => ({
            id: q.qId ?? q.id,
            label: q.label,
            image: q.image ?? undefined,
            video: q.video ?? undefined,
            videoDuration: q.videoDuration ?? undefined,
            choices: q.choices,
          })));
        }
      })
      .catch(() => {}); // keep static fallback on error
  }, []);

  const totalSteps = questions.length + 1; // +1 for demographic form

  const handleDemographicChange = (field: keyof DemographicData, value: string) => {
    setDemographicData(prev => ({ ...prev, [field]: value }));
  };

  const handleScenarioChange = (questionId: keyof ScenarioAnswers, value: string) => {
    setScenarioAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      const surveyData = {
        ...demographicData,
        ...scenarioAnswers,
      };

      // TODO: Replace with actual API endpoint
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(surveyData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to submit survey");
      }

      toast({
        title: "Success!",
        description: "Your survey has been submitted successfully.",
        // Make the toast popup itself green (not just text)
        className: "bg-green-700 border-green-800 text-white dark:bg-green-900 dark:border-green-950",
      });

      // Save survey data to localStorage for display on thank you page
      localStorage.setItem("lastSurveyResponse", JSON.stringify(surveyData));

      navigate("/thank-you");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit survey. Please try again.",
        variant: "destructive",
      });
    }
  };

  const currentQuestion = questions[currentStep - 1];

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-4 left-4 z-50">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/")}
          aria-label="Back to main page"
          className="flex items-center gap-2 px-2 py-0.5 h-7"
        >
          <Home className="w-4 h-4 text-primary" />
        </Button>
      </div>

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

      <div className="container max-w-6xl mx-auto px-4 py-8 md:py-10">
        <div className="mb-8 md:mb-12">
          <h1 className="text-3xl md:text-5xl font-bold text-center mb-4 py-3 md:py-4 bg-gradient-primary bg-clip-text text-transparent">
            Pedestrian Psychology Machine
          </h1>
          <p className="text-center text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
            Help us understand pedestrian behavior in various traffic scenarios
          </p>
          <ProgressBar currentStep={currentStep + 1} totalSteps={totalSteps} />
        </div>

        <div className="bg-card rounded-2xl shadow-lg p-6 md:p-8 lg:p-12">
          {currentStep === 0 ? (
            <DemographicForm
              data={demographicData}
              onChange={handleDemographicChange}
              onNext={handleNext}
            />
          ) : (
            <ScenarioQuestion
              question={currentQuestion}
              value={scenarioAnswers[currentQuestion.id as keyof ScenarioAnswers]}
              onChange={(value) => handleScenarioChange(currentQuestion.id as keyof ScenarioAnswers, value)}
              onPrevious={handlePrevious}
              onNext={currentStep === totalSteps - 1 ? handleSubmit : handleNext}
              isFirst={currentStep === 1}
              isLast={currentStep === totalSteps - 1}
            />
          )}
        </div>
      </div>
    </div>
  );
}
// ...existing code...
