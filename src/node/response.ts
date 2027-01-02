import type { ServerResponse } from "node:http";
import { Readable } from "node:stream";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";

/**
 * Writes a Fetch response to a Node response, streaming its body when present.
 *
 * @param response - Fetch response to convert.
 * @param outgoing - Node response to write to.
 * @param method - HTTP method used to suppress response bodies for HEAD requests.
 * @returns Nothing.
 */
export function toOutgoingMessage(
  response: Response,
  outgoing: ServerResponse,
  method = "GET",
): void {
  response.headers.forEach((value, name) => outgoing.setHeader(name, value));
  outgoing.writeHead(response.status);
  if (method === "HEAD" || !response.body) {
    outgoing.end();
    return;
  }

  const body = Readable.fromWeb(
    response.body as unknown as NodeReadableStream,
  );
  body.on("error", (error) => outgoing.destroy(error));
  body.pipe(outgoing);
}
