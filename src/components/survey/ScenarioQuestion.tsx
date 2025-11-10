import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ScenarioQuestion as ScenarioQuestionType } from "@/types/survey";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";

interface ScenarioQuestionProps {
  question: ScenarioQuestionType;
  value: string;
  onChange: (value: string) => void;
  onPrevious: () => void;
  onNext: () => void;
  isFirst: boolean;
  isLast: boolean;
}

export function ScenarioQuestion({
  question,
  value,
  onChange,
  onPrevious,
  onNext,
  isFirst,
  isLast,
}: ScenarioQuestionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-4">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          {question.label}
        </h2>
        
        <div className="relative rounded-2xl overflow-hidden bg-muted aspect-video">
          {!imageError ? (
            <img
              src={question.image}
              alt={`Scenario ${question.id}`}
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <p className="text-muted-foreground">Image placeholder for {question.id}</p>
            </div>
          )}
        </div>

        {question.video && (
          <div className="relative rounded-2xl overflow-hidden bg-muted aspect-video">
            <video
              src={question.video}
              controls
              className="w-full h-full"
            />
          </div>
        )}
      </div>

      <div className="space-y-6">
        <RadioGroup value={value} onValueChange={onChange} className="space-y-3">
          {question.choices.map((choice) => (
            <div
              key={choice}
              className="flex items-center space-x-3 p-4 rounded-lg border-2 border-border hover:border-primary transition-colors cursor-pointer"
            >
              <RadioGroupItem value={choice} id={`${question.id}-${choice}`} />
              <Label
                htmlFor={`${question.id}-${choice}`}
                className="flex-1 cursor-pointer text-lg font-medium"
              >
                {choice}
              </Label>
            </div>
          ))}
        </RadioGroup>

        <div className="flex gap-4">
          {!isFirst && (
            <Button
              type="button"
              variant="outline"
              onClick={onPrevious}
              className="flex-1"
              size="lg"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
          )}
          <Button
            type="button"
            onClick={onNext}
            disabled={!value}
            className="flex-1"
            size="lg"
          >
            {isLast ? "Submit Survey" : "Next"}
            {!isLast && <ArrowRight className="ml-2 h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}
