import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ScenarioQuestion as ScenarioQuestionType } from "@/types/survey";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";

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
  const [showVideo, setShowVideo] = useState(!!question.video);

  useEffect(() => {
    // Reset visibility on question change
    setShowVideo(!!question.video);
  }, [question.id, question.video]);

  useEffect(() => {
    // Looping videos: keep showing; no auto-hide timer
  }, [question.video]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="space-y-4">
        {showVideo && question.video ? (
          <video
            src={question.video}
            autoPlay
            muted
            playsInline
            loop
            // poster shows until video starts; uses image if provided
            poster={question.image || undefined}
            key={question.video}
            className="w-full rounded-lg border-2 border-border"
            style={{ maxHeight: "400px", objectFit: "cover" }}
          />
        ) : !showVideo && question.video ? (
          // Show image fallback only after video ends, if image exists
          question.image ? (
            <img
              src={question.image}
              alt={question.label}
              className="w-full rounded-lg border-2 border-border"
            />
          ) : null
        ) : (
          // Show image if no video
          question.image && (
            <img
              src={question.image}
              alt={question.label}
              className="w-full rounded-lg border-2 border-border"
            />
          )
        )}
      </div>

      <div className="space-y-6">
        <h2 className="text-xl md:text-2xl font-semibold text-foreground">
          {question.label}
        </h2>

        <RadioGroup value={value} onValueChange={onChange} className="space-y-3">
          {question.choices.map((choice) => (
            <div
              key={choice}
              className="flex items-center space-x-3 p-4 rounded-lg border-2 border-border hover:border-primary transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-center w-6 h-6 flex-shrink-0">
                <RadioGroupItem value={choice} id={`${question.id}-${choice}`} className="w-full h-full" />
              </div>
              <Label
                htmlFor={`${question.id}-${choice}`}
                className="flex-1 cursor-pointer text-lg font-medium leading-6"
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
