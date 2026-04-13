import { createMcpHandler } from "mcp-handler";
import { z } from "zod/v3";
import { generateQueryEmbedding } from "@/lib/embeddings";
import { qdrant, ensureCollection, COLLECTION_NAME } from "@/lib/qdrant";

const mcpHandler = createMcpHandler(
  (server) => {
    server.registerTool(
      "search_documents",
      {
        title: "Search Documents",
        description:
          "Search company documents for relevant information. Use this tool when the user asks about company policies, procedures, guidelines, or any internal documentation.",
        inputSchema: {
          query: z.string().describe("The search query"),
          top_k: z
            .number()
            .int()
            .min(1)
            .max(20)
            .optional()
            .default(5)
            .describe("Number of results to return (default 5)"),
        },
      },
      async ({ query, top_k }) => {
        await ensureCollection();

        const embedding = await generateQueryEmbedding(query);

        const results = await qdrant.search(COLLECTION_NAME, {
          vector: embedding,
          limit: top_k,
          with_payload: true,
        });

        if (results.length === 0) {
          return {
            content: [
              {
                type: "text" as const,
                text: "No relevant documents found for this query.",
              },
            ],
          };
        }

        const formatted = results
          .map((result) => {
            const p = result.payload as Record<string, unknown>;
            return `[Source: ${p.documentName}] (score: ${result.score.toFixed(3)})\n${p.chunkText}`;
          })
          .join("\n\n---\n\n");

        return {
          content: [{ type: "text" as const, text: formatted }],
        };
      }
    );
  },
  {
    serverInfo: {
      name: "qdrant-docs",
      version: "1.0.0",
    },
  },
  {
    basePath: "/api/mcp/qdrant",
    verboseLogs: true,
  }
);

async function handler(request: Request) {
  try {
    const cloned = request.clone();
    const body = await cloned.text();
    console.log("[Qdrant MCP]", request.method, body.slice(0, 200));
    const response = await mcpHandler(request);
    console.log("[Qdrant MCP] Response status:", response.status);
    return response;
  } catch (error) {
    console.error("[Qdrant MCP Error]", error);
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export { handler as GET, handler as POST, handler as DELETE };
