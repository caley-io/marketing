import { ReactNode } from "react";

export default function WorkspaceLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { id: string };
}) {
  return (
    <div className="flex flex-col h-full">
      {children}
    </div>
  );
}