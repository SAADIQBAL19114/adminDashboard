import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { ShieldCheck, Trash2, KeyRound, Eye, EyeOff, AlertTriangle } from "lucide-react";
import { ManagedUser, Role } from "@/types/admin";

export function UsersTab() {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [pendingRoles, setPendingRoles] = useState<Record<string, Role>>({});

  // Reset-password dialog state
  const [resetTarget, setResetTarget] = useState<ManagedUser | null>(null);
  const [tempPass, setTempPass] = useState("");
  const [showTempPass, setShowTempPass] = useState(false);
  const [resetSaving, setResetSaving] = useState(false);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users", { credentials: "include" });
      if (!res.ok) throw new Error();
      const data: ManagedUser[] = await res.json();
      setUsers(data);
      const initial: Record<string, Role> = {};
      data.forEach(u => { initial[u._id] = u.role as Role; });
      setPendingRoles(initial);
    } catch {
      toast({ title: "Error", description: "Failed to load users", variant: "destructive" });
    }
  };

  const handleRoleChange = async (userId: string, newRole: Role) => {
    setPendingRoles(prev => ({ ...prev, [userId]: newRole }));
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role: newRole }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
      toast({ title: "Role updated", description: `${data.user.email} → ${newRole}` });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to update role", variant: "destructive" });
      await fetchUsers();
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    if (!confirm(`Delete user "${userName}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE", credentials: "include" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setUsers(prev => prev.filter(u => u._id !== userId));
      toast({ title: "User deleted", description: userName });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to delete user", variant: "destructive" });
    }
  };

  const openResetDialog = (user: ManagedUser) => {
    setResetTarget(user);
    setTempPass("");
    setShowTempPass(false);
  };

  const handleSetTempPassword = async () => {
    if (!resetTarget) return;
    if (tempPass.length < 6) {
      toast({ title: "Too short", description: "Temporary password must be at least 6 characters", variant: "destructive" });
      return;
    }
    setResetSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${resetTarget._id}/temp-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ tempPassword: tempPass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setUsers(prev => prev.map(u => u._id === resetTarget._id ? { ...u, requiresPasswordReset: true } : u));
      toast({ title: "Temporary password set", description: `Share "${tempPass}" with ${resetTarget.email}` });
      setResetTarget(null);
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to set password", variant: "destructive" });
    } finally {
      setResetSaving(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            User Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No users found</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user._id}>
                      <TableCell className="font-medium">
                        <span>{user.firstName} {user.lastName}</span>
                        {user.requiresPasswordReset && (
                          <span className="ml-2 inline-flex items-center gap-1 text-xs text-amber-600 font-normal">
                            <AlertTriangle className="h-3 w-3" /> reset pending
                          </span>
                        )}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        {user.role === "admin" ? (
                          <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                            <ShieldCheck className="h-4 w-4" /> admin
                          </span>
                        ) : (
                          <Select
                            value={pendingRoles[user._id] ?? (user.role as Role)}
                            onValueChange={(val) => handleRoleChange(user._id, val as Role)}
                          >
                            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="user">user</SelectItem>
                              <SelectItem value="moderator">moderator</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      </TableCell>
                      <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        {user.role !== "admin" && (
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              title="Set temporary password"
                              onClick={() => openResetDialog(user)}
                            >
                              <KeyRound className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              title="Delete user"
                              onClick={() => handleDeleteUser(user._id, `${user.firstName} ${user.lastName}`)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Set Temporary Password Dialog */}
      <Dialog open={!!resetTarget} onOpenChange={open => { if (!open) setResetTarget(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5" /> Set Temporary Password
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Setting a temporary password for{" "}
              <span className="font-semibold text-foreground">{resetTarget?.email}</span>.
              The user will be forced to set a new password on their next login.
            </p>
            <div className="space-y-1">
              <Label>Temporary Password</Label>
              <div className="relative">
                <Input
                  type={showTempPass ? "text" : "password"}
                  placeholder="Min. 6 characters"
                  value={tempPass}
                  onChange={e => setTempPass(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowTempPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showTempPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              After saving, manually email this password to the user. They will be asked to create a new password when they log in.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetTarget(null)}>Cancel</Button>
            <Button onClick={handleSetTempPassword} disabled={resetSaving}>
              {resetSaving ? "Saving…" : "Set Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
