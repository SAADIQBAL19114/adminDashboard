import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ScenarioQuestion as ScenarioQuestionType } from "@/types/survey";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState, useRef } from "react";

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
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Reset visibility on question change
    setShowVideo(!!question.video);
  }, [question.id, question.video]);

  useEffect(() => {
    // Scroll the top of the media (image or video) to the very top of the viewport
    if (containerRef.current) {
      const media = containerRef.current.querySelector<HTMLImageElement | HTMLVideoElement>("img, video");
      if (media) {
        const scrollFn = () => {
          try {
            // Prefer element-level scrolling so the browser aligns the element correctly
            media.scrollIntoView({ behavior: "smooth", block: "start" });
          } catch (e) {
            // Fallback to window scroll calculation
            const rect = media.getBoundingClientRect();
            const top = window.scrollY + rect.top;
            try {
              window.scrollTo({ top, behavior: "smooth" });
            } catch (err) {
              window.scrollTo(0, top);
            }
          }
        };

        // If the media is an image that hasn't loaded yet, wait for load event
        if (media.tagName.toLowerCase() === "img") {
          const img = media as HTMLImageElement;
          if (!img.complete) {
            const onLoad = () => {
              scrollFn();
              img.removeEventListener("load", onLoad);
            };
            img.addEventListener("load", onLoad);
            // safety-net in case load event doesn't fire promptly
            setTimeout(scrollFn, 300);
          } else {
            // use rAF to ensure layout is stable
            if (typeof requestAnimationFrame !== "undefined") {
              requestAnimationFrame(() => requestAnimationFrame(scrollFn));
              setTimeout(scrollFn, 150);
            } else {
              setTimeout(scrollFn, 50);
            }
          }
        } else {
          // video or other media — scroll after layout settles
          if (typeof requestAnimationFrame !== "undefined") {
            requestAnimationFrame(() => requestAnimationFrame(scrollFn));
            setTimeout(scrollFn, 150);
          } else {
            setTimeout(scrollFn, 50);
          }
        }
      } else {
        // fallback to scrolling the container to top if no media found
        try {
          containerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        } catch (e) {
          containerRef.current.scrollIntoView();
        }
      }
    }
  }, [question.id]);

  useEffect(() => {
    // Additional retry for specific questions (e.g., q6) where timing/layout may still cause
    // the initial scroll to miss. This re-attempts scrolling after a short delay.
    if (!containerRef.current) return;
    if (question.id === "q6") {
      const retry = () => {
        const media = containerRef.current?.querySelector<HTMLImageElement | HTMLVideoElement>("img, video");
        if (media) {
          try {
            media.scrollIntoView({ behavior: "smooth", block: "start" });
          } catch (e) {
            const rect = media.getBoundingClientRect();
            const top = window.scrollY + rect.top;
            window.scrollTo({ top, behavior: "smooth" });
          }
        }
      };

      const t = setTimeout(retry, 350);
      return () => clearTimeout(t);
    }
  }, [question.id]);

  useEffect(() => {
    // Looping videos: keep showing; no auto-hide timer
  }, [question.video]);

  return (
    <div ref={containerRef} className="max-w-4xl mx-auto space-y-8">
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
