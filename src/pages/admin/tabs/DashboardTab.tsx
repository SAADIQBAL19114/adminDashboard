import { useEffect, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Download, Users, Filter, Trash2 } from "lucide-react";
import { SurveyData } from "@/types/survey";
import { ManagedUser } from "@/types/admin";
import {
  getChartColors, buildChartOptions,
  processChartData, createPieData, createBarData,
} from "@/utils/chartUtils";
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Title, Tooltip, Legend, PointElement, LineElement,
} from "chart.js";
import { Bar, Pie, Doughnut } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend);

interface Props { currentUser: ManagedUser | null; }

export function DashboardTab({ currentUser }: Props) {
  const [responses, setResponses] = useState<SurveyData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [chartFilters, setChartFilters] = useState({
    marital: true, gender: true, age: true, education: true, employment: true,
    license: true, residence: true, origin: true, children: true, responseTrend: true,
  });
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const update = () => setIsDark(document.documentElement.classList.contains("dark"));
    update();
    const obs = new MutationObserver(update);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => { fetchResponses(); }, []);

  useEffect(() => {
    if (responses && responses.length > 0) {
      console.log("All responses JSON:", JSON.stringify(responses, null, 2));
    }
  }, [responses]);

  const fetchResponses = async () => {
    try {
      const res = await fetch("/api/responses", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch responses");
      setResponses(await res.json());
    } catch {
      toast({ title: "Error", description: "Failed to load responses", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const res = await fetch("/api/download", { credentials: "include" });
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `survey-responses-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({ title: "Success", description: "CSV file downloaded successfully" });
    } catch {
      toast({ title: "Error", description: "Failed to download CSV", variant: "destructive" });
    }
  };

  const handleDeleteResponse = async (id: string) => {
    if (!confirm("Delete this response? This cannot be undone.")) return;
    try {
      const res = await fetch(`/api/responses/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error();
      setResponses(prev => prev.filter(r => (r as any)._id !== id));
      setSelectedIds(prev => { const n = new Set(prev); n.delete(id); return n; });
      toast({ title: "Deleted", description: "Response removed" });
    } catch {
      toast({ title: "Error", description: "Failed to delete response", variant: "destructive" });
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Delete ${selectedIds.size} selected response(s)? This cannot be undone.`)) return;
    try {
      const res = await fetch("/api/responses", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ids: Array.from(selectedIds) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setResponses(prev => prev.filter(r => !selectedIds.has((r as any)._id)));
      setSelectedIds(new Set());
      toast({ title: "Deleted", description: data.message });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Bulk delete failed", variant: "destructive" });
    }
  };

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const toggleSelectAll = () =>
    setSelectedIds(selectedIds.size === responses.length ? new Set() : new Set(responses.map(r => (r as any)._id)));

  const colors = getChartColors(isDark);
  const chartOptions = buildChartOptions(colors);

  const countBy = (key: keyof SurveyData) =>
    responses.reduce((acc, r) => {
      const v = r[key] as string;
      if (v) acc[v] = (acc[v] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  const chartData = useMemo(() => {
    if (!responses.length) return null;

    const crossWaitTrend = Array.from({ length: 12 }, (_, i) => {
      const qKey = `q${i + 1}` as keyof SurveyData;
      const count = (val: string) => responses.filter(r => (r[qKey] as string) === val).length;
      return { cross: count("Cross"), wait: count("Wait"), walk: count("Walk"), look: count("Look") };
    });

    return {
      gender:     processChartData(countBy("gender"),    "gender"),
      age:        processChartData(countBy("age"),       "age"),
      education:  processChartData(countBy("education"), "education"),
      employment: processChartData(countBy("employed"),  "employment"),
      license:    processChartData(countBy("license"),   "license"),
      marital:    processChartData(countBy("marital"),   "marital"),
      residence:  processChartData(countBy("residence"), "default"),
      origin:     processChartData(countBy("origin"),    "default"),
      children:   processChartData(countBy("children"),  "default"),
      crossWaitTrend,
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responses]);

  const allOn  = Object.fromEntries(Object.keys(chartFilters).map(k => [k, true]));
  const allOff = Object.fromEntries(Object.keys(chartFilters).map(k => [k, false]));

  const legendBottom = { ...chartOptions, plugins: { ...chartOptions.plugins, legend: { ...chartOptions.plugins.legend, position: "bottom" as const } } };
  const noLegend     = { ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: false } } };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Summary */}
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

      {/* Chart Filters */}
      <Card className="mb-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2"><Filter className="h-5 w-5" /> Chart Filters</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setChartFilters(allOn as typeof chartFilters)}>Select All</Button>
              <Button variant="outline" size="sm" onClick={() => setChartFilters(allOff as typeof chartFilters)}>Deselect All</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {(Object.keys(chartFilters) as (keyof typeof chartFilters)[]).map(key => (
              <div key={key} className="flex items-center space-x-2">
                <Checkbox
                  id={`filter-${key}`}
                  checked={chartFilters[key]}
                  onCheckedChange={(v) => setChartFilters(prev => ({ ...prev, [key]: v as boolean }))}
                />
                <Label htmlFor={`filter-${key}`} className="cursor-pointer capitalize">
                  {key === "responseTrend" ? "Response Trend" : key === "employment" ? "Employment" : key === "residence" ? "Country of Residency" : key === "origin" ? "Country of Origin" : key}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      {loading ? (
        <div className="text-center py-8">Loading responses...</div>
      ) : !responses.length ? (
        <div className="text-center py-8 text-muted-foreground">No responses yet</div>
      ) : chartData ? (
        <>
          <div className="grid gap-6 mb-8 md:grid-cols-2 lg:grid-cols-3">
            {chartFilters.marital && (
              <Card><CardHeader><CardTitle className="text-base">Marital Status</CardTitle></CardHeader>
                <CardContent><div className="h-[300px]"><Doughnut data={createPieData(chartData.marital, "Marital Status", colors)} options={legendBottom} /></div></CardContent>
              </Card>
            )}
            {chartFilters.gender && (
              <Card><CardHeader><CardTitle className="text-base">Gender Distribution</CardTitle></CardHeader>
                <CardContent><div className="h-[300px]"><Pie data={createPieData(chartData.gender, "Gender", colors)} options={legendBottom} /></div></CardContent>
              </Card>
            )}
            {chartFilters.age && (
              <Card><CardHeader><CardTitle className="text-base">Age Distribution</CardTitle></CardHeader>
                <CardContent><div className="h-[300px]"><Bar data={createBarData(chartData.age, "Age Groups", colors)} options={noLegend} /></div></CardContent>
              </Card>
            )}
            {chartFilters.education && (
              <Card><CardHeader><CardTitle className="text-base">Education Level</CardTitle></CardHeader>
                <CardContent><div className="h-[300px]"><Bar data={createBarData(chartData.education, "Education", colors)} options={noLegend} /></div></CardContent>
              </Card>
            )}
            {chartFilters.employment && (
              <Card><CardHeader><CardTitle className="text-base">Employment Status</CardTitle></CardHeader>
                <CardContent><div className="h-[300px]"><Pie data={createPieData(chartData.employment, "Employment", colors)} options={legendBottom} /></div></CardContent>
              </Card>
            )}
            {chartFilters.license && (
              <Card><CardHeader><CardTitle className="text-base">License Status</CardTitle></CardHeader>
                <CardContent><div className="h-[300px]"><Doughnut data={createPieData(chartData.license, "License", colors)} options={legendBottom} /></div></CardContent>
              </Card>
            )}
            {chartFilters.children && (
              <Card><CardHeader><CardTitle className="text-base">Children</CardTitle></CardHeader>
                <CardContent><div className="h-[300px]"><Bar data={createBarData(chartData.children, "Children", colors)} options={noLegend} /></div></CardContent>
              </Card>
            )}
            {chartFilters.residence && (
              <Card><CardHeader><CardTitle className="text-base">Country of Residency</CardTitle></CardHeader>
                <CardContent><div className="h-[300px]"><Pie data={createPieData(chartData.residence, "Residency", colors, true)} options={legendBottom} /></div></CardContent>
              </Card>
            )}
            {chartFilters.origin && (
              <Card><CardHeader><CardTitle className="text-base">Country of Origin</CardTitle></CardHeader>
                <CardContent><div className="h-[300px]"><Pie data={createPieData(chartData.origin, "Origin", colors, true)} options={legendBottom} /></div></CardContent>
              </Card>
            )}
          </div>

          {chartFilters.responseTrend && (
            <Card className="mb-8">
              <CardHeader><CardTitle>Response Trend Across All Questions</CardTitle></CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <Bar
                    data={{
                      labels: Array.from({ length: 12 }, (_, i) => `Q${i + 1}`),
                      datasets: [
                        { label: "Cross", data: chartData.crossWaitTrend.map(d => d.cross), backgroundColor: colors.primary,          borderColor: colors.primary,          borderWidth: 1 },
                        { label: "Wait",  data: chartData.crossWaitTrend.map(d => d.wait),  backgroundColor: colors.secondary,        borderColor: colors.secondary,        borderWidth: 1 },
                        { label: "Walk",  data: chartData.crossWaitTrend.map(d => d.walk),  backgroundColor: "hsl(280 70% 50%)",      borderColor: "hsl(280 70% 50%)",      borderWidth: 1 },
                        { label: "Look",  data: chartData.crossWaitTrend.map(d => d.look),  backgroundColor: "hsl(160 60% 45%)",      borderColor: "hsl(160 60% 45%)",      borderWidth: 1 },
                      ],
                    }}
                    options={legendBottom}
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </>
      ) : null}

      {/* Response Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle>Survey Responses</CardTitle>
          <div className="flex items-center gap-2">
            {selectedIds.size > 0 && currentUser?.role === "admin" && (
              <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Selected ({selectedIds.size})
              </Button>
            )}
            <Button onClick={handleDownload}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading responses...</div>
          ) : !responses.length ? (
            <div className="text-center py-8 text-muted-foreground">No responses yet</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {currentUser?.role === "admin" && (
                      <TableHead className="w-10">
                        <Checkbox
                          checked={responses.length > 0 && selectedIds.size === responses.length}
                          onCheckedChange={toggleSelectAll}
                        />
                      </TableHead>
                    )}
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
                    {Array.from({ length: 12 }, (_, i) => <TableHead key={i}>q{i + 1}</TableHead>)}
                    {currentUser?.role === "admin" && <TableHead className="w-10" />}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {responses.map((response, index) => {
                    const rid = (response as any)._id as string;
                    return (
                      <TableRow key={index} className={selectedIds.has(rid) ? "bg-muted/50" : ""}>
                        {currentUser?.role === "admin" && (
                          <TableCell><Checkbox checked={selectedIds.has(rid)} onCheckedChange={() => toggleSelect(rid)} /></TableCell>
                        )}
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
                        {Array.from({ length: 12 }, (_, i) => (
                          <TableCell key={i}>{(response as any)[`q${i + 1}`]}</TableCell>
                        ))}
                        {currentUser?.role === "admin" && (
                          <TableCell>
                            <button onClick={() => handleDeleteResponse(rid)} className="text-destructive hover:opacity-70 p-1" title="Delete response">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </TableCell>
                        )}
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
