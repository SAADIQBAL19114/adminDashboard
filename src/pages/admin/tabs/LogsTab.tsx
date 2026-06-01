import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { ScrollText, ChevronLeft, ChevronRight } from "lucide-react";
import { ActivityLog } from "@/types/admin";

const ACTION_OPTIONS = [
  "login", "logout", "update_role", "delete_user", "reset_password",
  "update_question", "upload_media", "remove_media",
  "update_demographic_field", "delete_response", "bulk_delete_responses",
];

export function LogsTab() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [logsTotal, setLogsTotal] = useState(0);
  const [logsPage, setLogsPage] = useState(1);
  const [logsPages, setLogsPages] = useState(1);
  const [logsFetching, setLogsFetching] = useState(false);
  const [actionFilter, setActionFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => { fetchLogs(1); }, []);

  const fetchLogs = async (page: number) => {
    setLogsFetching(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "50" });
      if (actionFilter) params.set("action", actionFilter);
      if (fromDate)     params.set("from", fromDate);
      if (toDate)       params.set("to", toDate);
      const res = await fetch(`/api/admin/logs?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setLogs(data.logs);
      setLogsTotal(data.total);
      setLogsPage(data.page);
      setLogsPages(data.pages);
    } catch {
      toast({ title: "Error", description: "Failed to load logs", variant: "destructive" });
    } finally {
      setLogsFetching(false);
    }
  };

  const handleClear = () => {
    setActionFilter("");
    setFromDate("");
    setToDate("");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ScrollText className="h-5 w-5" />
            Activity Logs
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 items-end">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Action</Label>
              <Select value={actionFilter || "__all__"} onValueChange={v => setActionFilter(v === "__all__" ? "" : v)}>
                <SelectTrigger className="w-44"><SelectValue placeholder="All actions" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All actions</SelectItem>
                  {ACTION_OPTIONS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">From</Label>
              <Input type="date" className="w-40" value={fromDate} onChange={e => setFromDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">To</Label>
              <Input type="date" className="w-40" value={toDate} onChange={e => setToDate(e.target.value)} />
            </div>
            <Button onClick={() => fetchLogs(1)} disabled={logsFetching}>
              {logsFetching ? "Loading..." : "Apply"}
            </Button>
            <Button variant="outline" onClick={handleClear}>Clear</Button>
          </div>

          {/* Table */}
          {logsFetching ? (
            <div className="text-center py-8 text-muted-foreground">Loading logs...</div>
          ) : logs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No logs found</div>
          ) : (
            <>
              <div className="text-xs text-muted-foreground">{logsTotal} total entries</div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Time</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Actor</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Details</TableHead>
                      <TableHead>IP</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map((log) => (
                      <TableRow key={log._id}>
                        <TableCell className="text-xs whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <span className="inline-block rounded px-2 py-0.5 text-xs font-mono bg-muted">{log.action}</span>
                        </TableCell>
                        <TableCell className="text-sm">{log.actorEmail ?? "—"}</TableCell>
                        <TableCell className="text-sm">{log.actorRole ?? "—"}</TableCell>
                        <TableCell className="text-sm max-w-xs truncate" title={log.details}>{log.details}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{log.ip ?? "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {logsPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <Button variant="outline" size="sm" disabled={logsPage <= 1 || logsFetching} onClick={() => fetchLogs(logsPage - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">Page {logsPage} of {logsPages}</span>
                  <Button variant="outline" size="sm" disabled={logsPage >= logsPages || logsFetching} onClick={() => fetchLogs(logsPage + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
