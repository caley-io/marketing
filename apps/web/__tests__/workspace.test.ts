import { z } from "zod";

const workspaceSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
});

describe("Workspace API", () => {
  it("should define a workspace schema", () => {
    const workspace = {
      id: "1",
      name: "Test Workspace",
      slug: "test-workspace",
    };
    expect(workspaceSchema.parse(workspace)).toEqual(workspace);
  });
});