import { NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/auth";
import prisma from "@/utils/prisma";
import { withError } from "@/utils/middleware";

export const POST = withError(async (request, { params }) => {
  const session = await auth();
  if (!session?.user.id)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { token } = params;

  const invitation = await prisma.workspaceInvitation.findUnique({
    where: { token },
  });

  if (!invitation) {
    return NextResponse.json({ error: "Invitation not found" }, { status: 404 });
  }

  if (invitation.expires < new Date()) {
    return NextResponse.json({ error: "Invitation expired" }, { status: 410 });
  }

  // Create membership
  const membership = await prisma.workspaceMember.create({
    data: {
      userId: session.user.id,
      workspaceId: invitation.workspaceId,
      role: invitation.role,
    },
  });

  // Delete invitation
  await prisma.workspaceInvitation.delete({
    where: { id: invitation.id },
  });

  return NextResponse.json(membership);
});