import { beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "@/app/api/clever-fab/route";

describe("CleverFAB chat endpoint", () => {
  beforeEach(() => {
    delete process.env.GOOGLE_API_KEY;
  });

  it("returns a no-key preview response", async () => {
    const request = new NextRequest("http://localhost/api/clever-fab", {
      method: "POST",
      body: JSON.stringify({ message: "Hello" }),
    });
    const response = await POST(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      text: expect.stringContaining("no-key preview mode"),
      metadata: { model: "clever-fab-preview" },
    });
  });

  it("rejects empty messages", async () => {
    const request = new NextRequest("http://localhost/api/clever-fab", {
      method: "POST",
      body: JSON.stringify({ message: "  " }),
    });
    const response = await POST(request);

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      code: "INVALID_MESSAGE_LENGTH",
    });
  });

  it("rejects malformed JSON", async () => {
    const request = new NextRequest("http://localhost/api/clever-fab", {
      method: "POST",
      body: "{",
    });
    const response = await POST(request);

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      code: "INVALID_JSON",
    });
  });
});
