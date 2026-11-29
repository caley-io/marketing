import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { openCreateWorkspaceOpenAtom } from "@/utils/store";
import { useSetAtom } from "jotai";
import { Plus } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Image from "next/image";
import useSWR from "swr";
import { cn } from "@/utils";
import Link from "next/link";
import { useEffect } from "react";

const userNavigation = [
  { name: "Usage", href: "/usage" },
  { name: "Settings", href: "/settings" },
  { name: "Workspace Settings", href: "/settings/workspace" },
  {
    name: "Sign out",
    href: "#",
    onClick: () => signOut({ callbackUrl: window.location.origin }),
  },
];

export function WorkspaceSidebar() {
  const { data: session, status } = useSession();
  const setCreateWorkspaceOpen = useSetAtom(openCreateWorkspaceOpenAtom);
  const { data: workspaces, mutate } = useSWR("/api/workspaces");

  useEffect(() => {
    if (session?.user && workspaces && workspaces.length === 0) {
      fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Personal Workspace" }),
      }).then(() => mutate());
    }
  }, [session, workspaces, mutate]);

  return (
    <div className="left-0 top-0 h-screen w-16 flex-col items-center justify-between space-y-2 border-r">
      <div className="flex h-full flex-col justify-between">
        <div className="flex flex-col items-center space-y-4 p-2">
          {workspaces?.map((workspace: any) => (
            <Link key={workspace.id} href={`/w/${workspace.id}`}>
              <Button
                className={cn(
                  "relative flex h-12 w-12 items-center justify-center rounded-xl font-cal text-xl font-semibold text-white",
                  "bg-foreground/80 hover:bg-foreground/60"
                )}
                title={workspace.name}
              >
                {workspace.image ? (
                  <Image
                    src={workspace.image}
                    fill={true}
                    alt={workspace.name}
                    className="rounded-xl"
                  />
                ) : (
                  workspace.name.substring(0, 2).toUpperCase()
                )}
              </Button>
            </Link>
          ))}
          <Button
            onClick={(e) => {
              e.preventDefault();
              setCreateWorkspaceOpen(true);
            }}
            className="flex h-12 w-12 items-center justify-center rounded-xl bg-foreground font-cal text-xl font-semibold"
          >
            <Plus className="h-8 w-8 text-background" />
          </Button>
        </div>

        {session && session.user && (
          <div className="flex w-full flex-col items-center pb-4">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="cursor-pointer">
                  <AvatarImage src={session?.user.image || undefined} />
                  <AvatarFallback>
                    {session?.user.name ? session.user.name[0] : ""}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[160px]">
                <DropdownMenuItem>{session.user.email}</DropdownMenuItem>
                {userNavigation.map((item) => (
                  <DropdownMenuItem key={item.name}>
                    <a href={item.href} onClick={item.onClick}>
                      {item.name}
                    </a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </div>
  );
}
