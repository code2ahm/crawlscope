import { target } from "@/lib/network";
import { scanWebsite } from "@/lib/scanner";
import type { ScanEvent } from "@/types/audit";

export const maxDuration = 120;
export const dynamic = "force-dynamic";
let active = 0;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  let url: URL;
  try {
    url = target(body?.url);
    if (body.device && !["mobile", "desktop"].includes(body.device))
      throw Error();
  } catch {
    return Response.json(
      {
        success: false,
        error:
          "Enter a public HTTP or HTTPS website, such as example.com, and select mobile or desktop.",
      },
      { status: 400 },
    );
  }
  if (active >= 2)
    return Response.json(
      {
        success: false,
        error: "Both scan slots are busy. Please try again in a moment.",
      },
      { status: 429 },
    );
  const cancel = new AbortController();
  const signal = AbortSignal.any([req.signal, cancel.signal]);
  async function scan(emit: (event: ScanEvent) => void): Promise<ScanEvent> {
    active++;
    try {
      const report = await scanWebsite(
        url,
        body.device || "desktop",
        (stage) => emit({ stage }),
        signal,
      );
      return { success: true, report };
    } catch {
      return {
        success: false,
        error:
          "We could not read a public page at this address. Check the URL and try again. The site may be offline, private or too slow to respond.",
      };
    } finally {
      active--;
    }
  }
  if (!req.headers.get("accept")?.includes("application/x-ndjson")) {
    const data = await scan(() => {});
    return Response.json(data, {
      status: "success" in data && data.success ? 200 : 422,
    });
  }
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: ScanEvent) => {
        if (!signal.aborted)
          controller.enqueue(
            new TextEncoder().encode(JSON.stringify(event) + "\n"),
          );
      };
      send(await scan(send));
      if (!cancel.signal.aborted) controller.close();
    },
    cancel() {
      cancel.abort();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
      "Content-Encoding": "identity",
    },
  });
}
