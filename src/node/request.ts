import type { IncomingMessage } from "node:http";

/**
 * Converts a Node request to a Fetch request, including its headers and body.
 *
 * @param request - Node request to convert.
 * @param url - Absolute URL of the incoming request.
 * @returns A Fetch request whose body has been fully read.
 */
export async function toFetchRequest(
  request: IncomingMessage,
  url: URL,
): Promise<Request> {
  const method = request.method ?? "GET";
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (typeof value === "string") headers.set(name, value);
    if (Array.isArray(value)) {
      for (const item of value) headers.append(name, item);
    }
  }

  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.from(chunk));
  const body =
    method === "GET" || method === "HEAD" || chunks.length === 0
      ? undefined
      : new Uint8Array(Buffer.concat(chunks));
  return new Request(url, { method, headers, body });
}
