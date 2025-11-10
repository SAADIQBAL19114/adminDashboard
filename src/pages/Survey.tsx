import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DemographicForm } from "@/components/survey/DemographicForm";
import { ScenarioQuestion } from "@/components/survey/ScenarioQuestion";
import { ProgressBar } from "@/components/survey/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DemographicData, ScenarioAnswers } from "@/types/survey";
import { scenarioQuestions } from "@/data/surveyQuestions";
import { toast } from "@/hooks/use-toast";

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

  const totalSteps = scenarioQuestions.length + 1; // +1 for demographic form

  const handleDemographicChange = (field: keyof DemographicData, value: string) => {
    setDemographicData(prev => ({ ...prev, [field]: value }));
  };

  const handleScenarioChange = (questionId: keyof ScenarioAnswers, value: string) => {
    setScenarioAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = async () => {
    try {
      const surveyData = {
        ...demographicData,
        ...scenarioAnswers,
      };

      // TODO: Replace with actual API endpoint
      const response = await fetch("http://localhost:5000/api/submit", {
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
      });

      navigate("/thank-you");
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit survey. Please try again.",
        variant: "destructive",
      });
    }
  };

  const currentQuestion = scenarioQuestions[currentStep - 1];

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed top-4 right-4 z-50">
        <ThemeToggle />
      </div>

      <div className="container max-w-6xl mx-auto px-4 py-8 md:py-12">
        <div className="mb-8 md:mb-12">
          <h1 className="text-3xl md:text-5xl font-bold text-center mb-4 bg-gradient-primary bg-clip-text text-transparent">
            Pedestrian Intention Survey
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
              value={scenarioAnswers[currentQuestion.id]}
              onChange={(value) => handleScenarioChange(currentQuestion.id, value)}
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
