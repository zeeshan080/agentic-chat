import { openai } from "./openai";
import { qdrant, ensureCollection, COLLECTION_NAME } from "./qdrant";
import { generateQueryEmbedding } from "./embeddings";
import type { ChatMessage } from "@/types";

const TOP_K = 5;

interface SearchResult {
  chunkText: string;
  documentName: string;
  score: number;
}

async function searchRelevantChunks(query: string): Promise<SearchResult[]> {
  await ensureCollection();

  const embedding = await generateQueryEmbedding(query);

  const results = await qdrant.search(COLLECTION_NAME, {
    vector: embedding,
    limit: TOP_K,
    with_payload: true,
  });

  return results.map((result) => {
    const p = result.payload as Record<string, unknown>;
    return {
      chunkText: p.chunkText as string,
      documentName: p.documentName as string,
      score: result.score,
    };
  });
}

function buildAugmentedMessages(
  messages: ChatMessage[],
  context: SearchResult[]
): Array<{ role: "system" | "user" | "assistant"; content: string }> {
  const contextText =
    context.length > 0
      ? context
          .map(
            (c, i) =>
              `[Source ${i + 1}: ${c.documentName}]\n${c.chunkText}`
          )
          .join("\n\n---\n\n")
      : "";

  const systemPrompt = contextText
    ? `You are a helpful company assistant. Answer questions based on the provided company documents. If the answer is not found in the documents, say "I don't have enough information in the company documents to answer that question."

Relevant documents:
${contextText}`
    : `You are a helpful company assistant. You currently have no company documents to reference. Let the user know that no documents have been uploaded yet, and suggest they contact an administrator to upload company documents.`;

  return [
    { role: "system" as const, content: systemPrompt },
    ...messages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
  ];
}

export async function streamChatResponse(
  messages: ChatMessage[]
): Promise<ReadableStream<Uint8Array>> {
  const lastUserMessage = [...messages]
    .reverse()
    .find((m) => m.role === "user");

  let context: SearchResult[] = [];
  if (lastUserMessage) {
    context = await searchRelevantChunks(lastUserMessage.content);
  }

  const augmentedMessages = buildAugmentedMessages(messages, context);

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: augmentedMessages,
    stream: true,
  });

  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      for await (const chunk of response) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          controller.enqueue(encoder.encode(content));
        }
      }
      controller.close();
    },
  });
}
