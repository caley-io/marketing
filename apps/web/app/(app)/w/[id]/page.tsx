import { redirect } from "next/navigation";

export default function WorkspacePage({ params }: { params: { id: string } }) {
  // Redirect to the mail page for this workspace
  redirect(`/mail?workspaceId=${params.id}`);
}