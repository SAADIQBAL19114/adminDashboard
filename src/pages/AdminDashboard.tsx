import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Download, LogOut, Users } from "lucide-react";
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
  PointElement,
  LineElement,
} from "chart.js";
import { Bar, Pie, Doughnut, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [responses, setResponses] = useState<SurveyData[]>([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    fetchResponses();
  }, []);

   useEffect(() => {
    if (responses && responses.length > 0) {
      console.log("All responses JSON:", JSON.stringify(responses, null, 2));
    }
  }, [responses]);

  const fetchResponses = async () => {
    try {
      // TODO: Replace with actual API endpoint
      const response = await fetch("http://localhost:5001/api/responses", {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch responses");
      }

      const data = await response.json();
      setResponses(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load responses",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      // TODO: Replace with actual API endpoint
      const response = await fetch("http://localhost:5001/api/download", {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to download CSV");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `survey-responses-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "Success",
        description: "CSV file downloaded successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download CSV",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    try {
      // TODO: Replace with actual API endpoint
      await fetch("http://localhost:5001/api/admin/logout", {
        method: "POST",
        credentials: "include",
      });

      toast({
        title: "Success",
        description: "Logged out successfully",
      });

      navigate("/admin/login");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout",
        variant: "destructive",
      });
    }
  };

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
        },
        grid: {
          color: colors.border,
        },
      },
    },
  };

  // Helper function to sort and filter data (remove undefined, sort ascending)
  const processChartData = (
    data: Record<string, number>, 
    sortType?: 'gender' | 'age' | 'marital' | 'education' | 'employment' | 'license' | 'default'
  ) => {
    // Filter out undefined/null keys and values
    const filtered = Object.entries(data).reduce((acc, [key, value]) => {
      const cleanKey = key?.trim();
      if (
        cleanKey && 
        cleanKey !== "undefined" && 
        cleanKey !== "null" && 
        cleanKey !== "" &&
        value !== undefined && 
        value !== null
      ) {
        acc[cleanKey] = value;
      }
      return acc;
    }, {} as Record<string, number>);

    // Helper function to find index in order array (case-insensitive, partial match)
    const findOrderIndex = (value: string, order: string[]): number => {
      const valueLower = value.toLowerCase().trim();
      return order.findIndex(o => valueLower.includes(o.toLowerCase()) || o.toLowerCase().includes(valueLower));
    };

    // Sort keys in ascending order
    const sortedKeys = Object.keys(filtered).sort((a, b) => {
      const aLower = a.toLowerCase().trim();
      const bLower = b.toLowerCase().trim();
      
      if (sortType === 'gender') {
        // For gender: male, female, prefernot, other
        const order = ['male', 'female', 'prefernot', 'other'];
        const aIndex = findOrderIndex(a, order);
        const bIndex = findOrderIndex(b, order);
        
        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
        if (aIndex !== -1) return -1;
        if (bIndex !== -1) return 1;
      }
      
      if (sortType === 'marital') {
        // For marital: single, married, committed
        const order = ['single', 'married', 'committed'];
        const aIndex = findOrderIndex(a, order);
        const bIndex = findOrderIndex(b, order);
        
        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
        if (aIndex !== -1) return -1;
        if (bIndex !== -1) return 1;
      }
      
      if (sortType === 'education') {
        // For education: elementary, secondary, diploma, bachelor, master, higher, then phd
        const order = ['elementary', 'secondary', 'diploma', 'bachelor', 'master', 'higher', 'phd'];
        const aIndex = findOrderIndex(a, order);
        const bIndex = findOrderIndex(b, order);
        
        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
        if (aIndex !== -1) return -1;
        if (bIndex !== -1) return 1;
      }
      
      if (sortType === 'employment') {
        // For employment: student, unemployed, yes, no
        const order = ['student', 'unemployed', 'yes', 'no'];
        const aIndex = findOrderIndex(a, order);
        const bIndex = findOrderIndex(b, order);
        
        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
        if (aIndex !== -1) return -1;
        if (bIndex !== -1) return 1;
      }
      
      if (sortType === 'license') {
        // For license: yes, no
        const order = ['yes', 'no'];
        const aIndex = findOrderIndex(a, order);
        const bIndex = findOrderIndex(b, order);
        
        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
        if (aIndex !== -1) return -1;
        if (bIndex !== -1) return 1;
      }
      
      if (sortType === 'age') {
        // Try to extract numbers for age ranges
        const aNum = parseInt(a.match(/\d+/)?.[0] || '0');
        const bNum = parseInt(b.match(/\d+/)?.[0] || '0');
        if (aNum !== bNum) return aNum - bNum;
      }
      
      // Default: alphabetical (case-insensitive)
      return aLower.localeCompare(bLower);
    });

    // Return sorted object
    return sortedKeys.reduce((acc, key) => {
      acc[key] = filtered[key];
      return acc;
    }, {} as Record<string, number>);
  };

  // Process data for charts
  const chartData = useMemo(() => {
    if (!responses || responses.length === 0) return null;

    // 1. Gender Distribution
    const genderDataRaw = responses.reduce((acc, r) => {
      if (r.gender) {
        acc[r.gender] = (acc[r.gender] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    // 2. Age Distribution
    const ageDataRaw = responses.reduce((acc, r) => {
      if (r.age) {
        acc[r.age] = (acc[r.age] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    // 3. Education Distribution
    const educationDataRaw = responses.reduce((acc, r) => {
      if (r.education) {
        acc[r.education] = (acc[r.education] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    // 4. Employment Status
    const employmentDataRaw = responses.reduce((acc, r) => {
      if (r.employed) {
        acc[r.employed] = (acc[r.employed] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    // 5. License Status
    const licenseDataRaw = responses.reduce((acc, r) => {
      if (r.license) {
        acc[r.license] = (acc[r.license] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    // 6. Marital Status
    const maritalDataRaw = responses.reduce((acc, r) => {
      if (r.marital) {
        acc[r.marital] = (acc[r.marital] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    // 7. Cross vs Wait vs Walk vs Look Trend Across Questions
    const crossWaitTrend = Array.from({ length: 12 }, (_, i) => {
      const qKey = `q${i + 1}` as keyof SurveyData;
      const crossCount = responses.filter((r) => {
        const answer = r[qKey] as string;
        return answer && answer === "Cross";
      }).length;
      const waitCount = responses.filter((r) => {
        const answer = r[qKey] as string;
        return answer && answer === "Wait";
      }).length;
      const walkCount = responses.filter((r) => {
        const answer = r[qKey] as string;
        return answer && answer === "Walk";
      }).length;
      const lookCount = responses.filter((r) => {
        const answer = r[qKey] as string;
        return answer && answer === "Look";
      }).length;
      return { cross: crossCount, wait: waitCount, walk: walkCount, look: lookCount };
    });

    return {
      gender: processChartData(genderDataRaw, 'gender'),
      age: processChartData(ageDataRaw, 'age'),
      education: processChartData(educationDataRaw, 'education'),
      employment: processChartData(employmentDataRaw, 'employment'),
      license: processChartData(licenseDataRaw, 'license'),
      marital: processChartData(maritalDataRaw, 'marital'),
      crossWaitTrend,
    };
  }, [responses]);

  // Helper to create pie chart data (data is already sorted)
  const createPieData = (data: Record<string, number>, label: string) => {
    const labels = Object.keys(data);
    const values = Object.values(data);
    return {
      labels,
      datasets: [
        {
          label,
          data: values,
          backgroundColor: [
            colors.primary,
            colors.secondary,
            colors.accent,
            "hsl(160 60% 45%)",
            "hsl(148 55% 40%)",
          ].slice(0, labels.length),
          borderColor: colors.border,
          borderWidth: 2,
        },
      ],
    };
  };

  // Helper to create bar chart data (data is already sorted)
  const createBarData = (data: Record<string, number>, label: string) => {
    const labels = Object.keys(data);
    const values = Object.values(data);
    return {
      labels,
      datasets: [
        {
          label,
          data: values,
          backgroundColor: colors.primary,
          borderColor: colors.secondary,
          borderWidth: 2,
        },
      ],
    };
  };


  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
            <div className="flex items-center gap-1 bg-card/60 dark:bg-card/70 px-2 py-0.5 rounded-full shadow-sm hover:scale-105 transition-transform h-7">
              <div className="w-6 h-6 flex items-center justify-center">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </div>



      <div className="container mx-auto px-4 py-8">
        {/* Summary Card */}
        <div className="grid gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Responses</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{responses.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        {loading ? (
          <div className="text-center py-8">Loading responses...</div>
        ) : responses.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No responses yet
          </div>
        ) : chartData ? (
          <>
            {/* Overall Response Analysis */}
            <div className="grid gap-6 mb-8 md:grid-cols-2 lg:grid-cols-3">
              {/* Chart 1: Marital Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Marital Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <Doughnut
                      data={createPieData(chartData.marital, "Marital Status")}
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

              {/* Chart 2: Gender Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Gender Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <Pie
                      data={createPieData(chartData.gender, "Gender")}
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

              {/* Chart 3: Age Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Age Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <Bar
                      data={createBarData(chartData.age, "Age Groups")}
                      options={{
                        ...chartOptions,
                        plugins: {
                          ...chartOptions.plugins,
                          legend: {
                            display: false,
                          },
                        },
                      }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Chart 4: Education Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Education Level</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <Bar
                      data={createBarData(chartData.education, "Education")}
                      options={{
                        ...chartOptions,
                        plugins: {
                          ...chartOptions.plugins,
                          legend: {
                            display: false,
                          },
                        },
                      }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Chart 5: Employment Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Employment Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <Pie
                      data={createPieData(chartData.employment, "Employment")}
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

              {/* Chart 6: License Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">License Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <Doughnut
                      data={createPieData(chartData.license, "License")}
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
            </div>

            {/* Cross vs Wait vs Walk vs Look Trend Across All Questions */}
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Response Trend Across All Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <Line
                    data={{
                      labels: Array.from({ length: 12 }, (_, i) => `Q${i + 1}`),
                      datasets: [
                        {
                          label: "Cross",
                          data: chartData.crossWaitTrend.map((d) => d.cross),
                          borderColor: colors.primary,
                          backgroundColor: colors.primary + "40",
                          tension: 0.4,
                          fill: true,
                        },
                        {
                          label: "Wait",
                          data: chartData.crossWaitTrend.map((d) => d.wait),
                          borderColor: colors.secondary,
                          backgroundColor: colors.secondary + "40",
                          tension: 0.4,
                          fill: true,
                        },
                        {
                          label: "Walk",
                          data: chartData.crossWaitTrend.map((d) => d.walk),
                          borderColor: "hsl(280 70% 50%)",
                          backgroundColor: "hsl(280 70% 50% / 0.4)",
                          tension: 0.4,
                          fill: true,
                        },
                        {
                          label: "Look",
                          data: chartData.crossWaitTrend.map((d) => d.look),
                          borderColor: "hsl(160 60% 45%)",
                          backgroundColor: "hsl(160 60% 45% / 0.4)",
                          tension: 0.4,
                          fill: true,
                        },
                      ],
                    }}
                    options={chartOptions}
                  />
                </div>
              </CardContent>
            </Card>

          </>
        ) : null}

        {/* Data Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Survey Responses</CardTitle>
            <Button onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">Loading responses...</div>
            ) : responses.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No responses yet
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>email</TableHead>
                      <TableHead>residence</TableHead>
                      <TableHead>origin</TableHead>
                      <TableHead>gender</TableHead>
                      <TableHead>age</TableHead>
                      <TableHead>education</TableHead>
                      <TableHead>marital</TableHead>
                      <TableHead>children</TableHead>
                      <TableHead>employed</TableHead>
                      <TableHead>license</TableHead>
                      <TableHead>q1</TableHead>
                      <TableHead>q2</TableHead>
                      <TableHead>q3</TableHead>
                      <TableHead>q4</TableHead>
                      <TableHead>q5</TableHead>
                      <TableHead>q6</TableHead>
                      <TableHead>q7</TableHead>
                      <TableHead>q8</TableHead>
                      <TableHead>q9</TableHead>
                      <TableHead>q10</TableHead>
                      <TableHead>q11</TableHead>
                      <TableHead>q12</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {responses.map((response, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{response.email}</TableCell>
                        <TableCell>{response.residence}</TableCell>
                        <TableCell>{response.origin}</TableCell>
                        <TableCell>{response.gender}</TableCell>
                        <TableCell>{response.age}</TableCell>
                        <TableCell>{response.education}</TableCell>
                        <TableCell>{response.marital}</TableCell>
                        <TableCell>{response.children}</TableCell>
                        <TableCell>{response.employed}</TableCell>
                        <TableCell>{response.license}</TableCell>
                        <TableCell>{response.q1}</TableCell>
                        <TableCell>{response.q2}</TableCell>
                        <TableCell>{response.q3}</TableCell>
                        <TableCell>{response.q4}</TableCell>
                        <TableCell>{response.q5}</TableCell>
                        <TableCell>{response.q6}</TableCell>
                        <TableCell>{response.q7}</TableCell>
                        <TableCell>{response.q8}</TableCell>
                        <TableCell>{response.q9}</TableCell>
                        <TableCell>{response.q10}</TableCell>
                        <TableCell>{response.q11}</TableCell>
                        <TableCell>{response.q12}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}