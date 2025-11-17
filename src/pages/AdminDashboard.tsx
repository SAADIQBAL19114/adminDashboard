import { useEffect, useState } from "react";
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

  const fetchResponses = async () => {
    try {
      // TODO: Replace with actual API endpoint
      const response = await fetch("http://localhost:5000/api/responses", {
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
      const response = await fetch("http://localhost:5000/api/download", {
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
      await fetch("http://localhost:5000/api/admin/logout", {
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