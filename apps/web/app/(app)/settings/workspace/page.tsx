"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useParams } from "next/navigation";

export default function WorkspaceSettings() {
  const params = useParams();
  const workspaceId = params.id as string;
  
  const { data: workspaces } = useSWR("/api/workspaces");
  const currentWorkspaceId = workspaceId || (workspaces && workspaces[0]?.id);

  const { data: members, mutate } = useSWR(currentWorkspaceId ? `/api/workspaces/${currentWorkspaceId}/members` : null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"ADMIN" | "MEMBER">("MEMBER");
  const [loading, setLoading] = useState(false);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWorkspaceId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/workspaces/${currentWorkspaceId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });
      if (res.ok) {
        setEmail("");
        mutate();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Workspace Settings</h1>
        <p className="text-muted-foreground">Manage your team and workspace settings.</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Invite Member</h2>
        <form onSubmit={handleInvite} className="flex gap-4 items-end">
          <div className="grid gap-2 flex-1">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="colleague@example.com"
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="role">Role</Label>
            <select
              id="role"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
            >
              <option value="MEMBER">Member</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Inviting..." : "Invite"}
          </Button>
        </form>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Connected Accounts</h2>
        <p className="text-sm text-muted-foreground">Add multiple Gmail or Google Workspace accounts to this workspace.</p>
        <Button variant="outline" onClick={() => window.location.href = `/api/auth/signin/google?callbackUrl=/w/${currentWorkspaceId}`}>
          Add Google Account
        </Button>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Members</h2>
        <div className="border rounded-md">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="h-10 px-4 text-left font-medium">Name</th>
                <th className="h-10 px-4 text-left font-medium">Email</th>
                <th className="h-10 px-4 text-left font-medium">Role</th>
              </tr>
            </thead>
            <tbody>
              {members?.map((member: any) => (
                <tr key={member.id} className="border-b">
                  <td className="p-4">{member.user.name || "N/A"}</td>
                  <td className="p-4">{member.user.email}</td>
                  <td className="p-4">{member.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}