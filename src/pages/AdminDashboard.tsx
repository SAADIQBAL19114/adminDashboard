import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LogOut, Video, ShieldCheck, Filter, ScrollText } from "lucide-react";
import { ManagedUser } from "@/types/admin";
import { DashboardTab } from "./admin/tabs/DashboardTab";
import { UsersTab }     from "./admin/tabs/UsersTab";
import { QuestionsTab } from "./admin/tabs/QuestionsTab";
import { LogsTab }      from "./admin/tabs/LogsTab";

type Tab = "dashboard" | "users" | "questions" | "logs";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [currentUser, setCurrentUser] = useState<ManagedUser | null>(null);

  useEffect(() => {
    fetch("/api/admin/me", { credentials: "include" })
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setCurrentUser(data); })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
      toast({ title: "Success", description: "Logged out successfully" });
      navigate("/admin/login");
    } catch {
      toast({ title: "Error", description: "Failed to logout", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* ── Nav ────────────────────────────────────────────────────────────── */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <div className="flex gap-1">
              <Button variant={activeTab === "dashboard" ? "default" : "ghost"} size="sm" onClick={() => setActiveTab("dashboard")}>
                Dashboard
              </Button>
              {currentUser?.role === "admin" && (
                <>
                  <Button variant={activeTab === "users" ? "default" : "ghost"} size="sm" onClick={() => setActiveTab("users")}>
                    <ShieldCheck className="mr-2 h-4 w-4" /> Users
                  </Button>
                  <Button variant={activeTab === "questions" ? "default" : "ghost"} size="sm" onClick={() => setActiveTab("questions")}>
                    <Filter className="mr-2 h-4 w-4" /> Questions
                  </Button>
                  <Button variant={activeTab === "logs" ? "default" : "ghost"} size="sm" onClick={() => setActiveTab("logs")}>
                    <ScrollText className="mr-2 h-4 w-4" /> Logs
                  </Button>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => navigate("/video-recorder/videos")}>
              <Video className="mr-2 h-4 w-4" /> Videos
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" /> Logout
            </Button>
            <div className="flex items-center gap-1 bg-card/60 dark:bg-card/70 px-2 py-0.5 rounded-full shadow-sm hover:scale-105 transition-transform h-7">
              <div className="w-6 h-6 flex items-center justify-center">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tab Content ─────────────────────────────────────────────────────── */}
      {activeTab === "dashboard" && <DashboardTab currentUser={currentUser} />}
      {activeTab === "users"     && currentUser?.role === "admin" && <UsersTab />}
      {activeTab === "questions" && currentUser?.role === "admin" && <QuestionsTab />}
      {activeTab === "logs"      && currentUser?.role === "admin" && <LogsTab />}
    </div>
  );
}
