import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { SurveyData } from "@/types/survey";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

export default function ThankYou() {
  const navigate = useNavigate();
  const [surveyData, setSurveyData] = useState<SurveyData | null>(null);
  const [allResponses, setAllResponses] = useState<SurveyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const update = () => setIsDark(document.documentElement.classList.contains("dark"));
    update();
    const obs = new MutationObserver(() => update());
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    // Retrieve survey data from localStorage
    const savedData = localStorage.getItem("lastSurveyResponse");
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        setSurveyData(data as SurveyData);
      } catch (error) {
        console.error("Error parsing survey data:", error);
      }
    }

    // Fetch all responses from API
    const fetchAllResponses = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/responses", {
          credentials: "include",
        });

        if (response.ok) {
          const data = await response.json();
          setAllResponses(data);
        }
      } catch (error) {
        console.error("Error fetching responses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllResponses();
  }, []);

  // Get theme-aware colors
  const getChartColors = () => {
    if (isDark) {
      return {
        primary: "hsl(186 80% 55%)",
        secondary: "hsl(195 85% 45%)",
        accent: "hsl(172 66% 50%)",
        muted: "hsl(215 20% 65%)",
        background: "hsl(222 47% 11%)",
        text: "hsl(210 40% 98%)",
        border: "hsl(217 33% 18%)",
      };
    }
    return {
      primary: "hsl(195 85% 45%)",
      secondary: "hsl(186 80% 55%)",
      accent: "hsl(172 66% 50%)",
      muted: "hsl(215 16% 47%)",
      background: "hsl(0 0% 100%)",
      text: "hsl(222 47% 11%)",
      border: "hsl(214 32% 91%)",
    };
  };

  const colors = getChartColors();

  // Chart options with theme support
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: colors.text,
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        backgroundColor: colors.background,
        titleColor: colors.text,
        bodyColor: colors.text,
        borderColor: colors.border,
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        ticks: {
          color: colors.muted,
        },
        grid: {
          color: colors.border,
        },
      },
      y: {
        ticks: {
          color: colors.muted,
          stepSize: 1,
        },
        grid: {
          color: colors.border,
        },
      },
    },
  };

  // Process chart data
  const chartData = useMemo(() => {
    if (!surveyData) return null;

    // User's responses
    const userResponses = Array.from({ length: 12 }, (_, i) => {
      const qKey = `q${i + 1}` as keyof SurveyData;
      return surveyData[qKey] as string;
    });

    // Calculate total responses across all users
    const totalTrend = Array.from({ length: 12 }, (_, i) => {
      const qKey = `q${i + 1}` as keyof SurveyData;
      const crossCount = allResponses.filter((r) => {
        const answer = r[qKey] as string;
        return answer && answer === "Cross";
      }).length;
      const waitCount = allResponses.filter((r) => {
        const answer = r[qKey] as string;
        return answer && answer === "Wait";
      }).length;
      const walkCount = allResponses.filter((r) => {
        const answer = r[qKey] as string;
        return answer && answer === "Walk";
      }).length;
      const lookCount = allResponses.filter((r) => {
        const answer = r[qKey] as string;
        return answer && answer === "Look";
      }).length;
      return { cross: crossCount, wait: waitCount, walk: walkCount, look: lookCount };
    });

    // User's response data (1 if selected, 0 if not)
    const userCrossData = userResponses.map((r) => (r === "Cross" ? 1 : 0));
    const userWaitData = userResponses.map((r) => (r === "Wait" ? 1 : 0));
    const userWalkData = userResponses.map((r) => (r === "Walk" ? 1 : 0));
    const userLookData = userResponses.map((r) => (r === "Look" ? 1 : 0));

    // Total response data
    const totalCrossData = totalTrend.map((d) => d.cross);
    const totalWaitData = totalTrend.map((d) => d.wait);
    const totalWalkData = totalTrend.map((d) => d.walk);
    const totalLookData = totalTrend.map((d) => d.look);

    const questionLabels = Array.from({ length: 12 }, (_, i) => `Q${i + 1}`);

    return {
      questionLabels,
      userCrossData,
      userWaitData,
      userWalkData,
      userLookData,
      totalCrossData,
      totalWaitData,
      totalWalkData,
      totalLookData,
    };
  }, [surveyData, allResponses]);

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-8">
          <div className="flex justify-center">
            <div className="rounded-full bg-primary/10 p-6">
              <CheckCircle className="w-24 h-24 text-primary" />
            </div>
          </div>
        </div>

        <div className="text-center space-y-4 mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground">
            Thank You!
          </h1>
          <p className="text-xl text-muted-foreground max-w-xl mx-auto">
            Your responses have been successfully recorded. Your participation helps us understand pedestrian behavior and improve road safety.
          </p>
        </div>

        {chartData && surveyData && !loading && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Your Responses vs Total Responses Across All Questions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[500px]">
                <Bar
                  data={{
                    labels: chartData.questionLabels,
                    datasets: [
                      {
                        label: "Your Cross",
                        data: chartData.userCrossData,
                        backgroundColor: "hsl(195 85% 35%)", // Dark blue
                        borderColor: "hsl(195 85% 25%)",
                        borderWidth: 3,
                      },
                      {
                        label: "Total Cross",
                        data: chartData.totalCrossData,
                        backgroundColor: "hsl(195 85% 65%)", // Light blue
                        borderColor: "hsl(195 85% 55%)",
                        borderWidth: 2,
                      },
                      {
                        label: "Your Wait",
                        data: chartData.userWaitData,
                        backgroundColor: "hsl(186 80% 35%)", // Dark teal
                        borderColor: "hsl(186 80% 25%)",
                        borderWidth: 3,
                      },
                      {
                        label: "Total Wait",
                        data: chartData.totalWaitData,
                        backgroundColor: "hsl(186 80% 65%)", // Light teal
                        borderColor: "hsl(186 80% 55%)",
                        borderWidth: 2,
                      },
                      {
                        label: "Your Walk",
                        data: chartData.userWalkData,
                        backgroundColor: "hsl(280 70% 35%)", // Dark purple
                        borderColor: "hsl(280 70% 25%)",
                        borderWidth: 3,
                      },
                      {
                        label: "Total Walk",
                        data: chartData.totalWalkData,
                        backgroundColor: "hsl(280 70% 65%)", // Light purple
                        borderColor: "hsl(280 70% 55%)",
                        borderWidth: 2,
                      },
                      {
                        label: "Your Look",
                        data: chartData.userLookData,
                        backgroundColor: "hsl(160 60% 35%)", // Dark green
                        borderColor: "hsl(160 60% 25%)",
                        borderWidth: 3,
                      },
                      {
                        label: "Total Look",
                        data: chartData.totalLookData,
                        backgroundColor: "hsl(160 60% 65%)", // Light green
                        borderColor: "hsl(160 60% 55%)",
                        borderWidth: 2,
                      },
                    ],
                  }}
                  options={{
                    ...chartOptions,
                    plugins: {
                      ...chartOptions.plugins,
                      legend: {
                        ...chartOptions.plugins.legend,
                        position: "bottom",
                      },
                    },
                  }}
                />
              </div>
            </CardContent>
          </Card>
        )}

        <div className="text-center">
          <Button
            size="lg"
            onClick={() => {
              // Clear localStorage when leaving
              localStorage.removeItem("lastSurveyResponse");
              navigate("/");
            }}
            className="mt-8"
          >
            Return to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
