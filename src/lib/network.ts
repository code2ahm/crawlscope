import { lookup } from "node:dns/promises";
import { connect, isIP } from "node:net";
import { createServer, request } from "node:http";
import { request as secureRequest } from "node:https";
import type { Duplex } from "node:stream";
import ipaddr from "ipaddr.js";

export function target(raw: string) {
  const text = raw.trim();
  if (!text || text.length > 2048 || /[\\\s]/.test(text))
    throw Error("Invalid URL");
  const url = new URL(
    /^[a-z][a-z\d+.-]*:/i.test(text) ? text : "https://" + text,
  );
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.port ||
    !url.hostname.includes(".") ||
    url.hostname.endsWith(".local")
  )
    throw Error("Invalid URL");
  url.hash = "";
  return url;
}

export async function publicAddress(url: URL) {
  const addresses = await lookup(url.hostname, { all: true, verbatim: false });
  if (
    !addresses.length ||
    addresses.some(
      ({ address }) => ipaddr.process(address).range() !== "unicast",
    )
  )
    throw Error("Private destination");
  return (
    addresses.find((a) => isIP(a.address) === 4)?.address ??
    addresses[0].address
  );
}

// Resolve once per connection and dial the checked IP, including redirects and subresources.
export async function browserProxy(signal: AbortSignal) {
  const connections = new Set<Duplex>();
  function track(socket: Duplex) {
    connections.add(socket);
    socket
      .on("error", () => socket.destroy())
      .once("close", () => connections.delete(socket));
    if (signal.aborted) socket.destroy();
  }
  const server = createServer(async (req, res) => {
    try {
      const url = target(req.url ?? "");
      if (url.protocol !== "http:") throw Error();
      const address = await publicAddress(url);
      const headers = { ...req.headers, host: url.host };
      delete headers["proxy-authorization"];
      const upstream = request(
        {
          host: address,
          port: 80,
          method: req.method,
          path: url.pathname + url.search,
          headers,
          agent: false,
          signal,
        },
        (response) => {
          res.writeHead(response.statusCode ?? 502, response.headers);
          response.on("error", () => res.destroy()).pipe(res);
        },
      );
      upstream.on("socket", track).on("error", () => res.destroy());
      req.pipe(upstream);
    } catch {
      res.writeHead(403).end();
    }
  });
  server.on("connection", track);
  server.on("connect", async (req, socket, head) => {
    try {
      if (!/^[\w.-]+:443$/.test(req.url ?? "")) throw Error();
      const address = await publicAddress(target("https://" + req.url));
      if (signal.aborted || socket.destroyed) return socket.destroy();
      const remote = connect(443, address, () => {
        socket.write("HTTP/1.1 200 Connection Established\r\n\r\n");
        if (head.length) remote.write(head);
        socket.pipe(remote).pipe(socket);
      });
      track(remote);
      remote.once("close", () => socket.destroy());
      socket.once("close", () => remote.destroy());
    } catch {
      socket.destroy();
    }
  });
  await new Promise<void>((resolve, reject) =>
    server.once("error", reject).listen(0, "127.0.0.1", resolve),
  );
  const address = server.address();
  const close = () => {
    server.close();
    for (const socket of connections) socket.destroy();
  };
  signal.addEventListener("abort", close, { once: true });
  if (signal.aborted || !address || typeof address === "string") {
    close();
    throw Error("Cancelled");
  }
  return "http://127.0.0.1:" + address.port;
}

export async function fetchDocument(
  url: URL,
  signal: AbortSignal,
  redirects = 0,
): Promise<{ html: string; status: number; url: string }> {
  if (redirects > 5) throw Error("Redirect loop");
  const hostname = await publicAddress(url);
  const get = url.protocol === "https:" ? secureRequest : request;
  const response = await new Promise<import("node:http").IncomingMessage>(
    (resolve, reject) => {
      get(
        {
          hostname,
          servername: url.hostname,
          headers: {
            host: url.host,
            accept: "text/html",
            "user-agent": "CrawlScope/2.0",
          },
          agent: false,
          path: url.pathname + url.search,
          signal,
        },
        resolve,
      )
        .on("error", reject)
        .end();
    },
  );
  const status = response.statusCode ?? 0;
  if (status >= 300 && status < 400 && response.headers.location) {
    response.destroy();
    return fetchDocument(
      target(new URL(response.headers.location, url).href),
      signal,
      redirects + 1,
    );
  }
  if (!/html/i.test(response.headers["content-type"] ?? "")) {
    response.destroy();
    return { html: "", status, url: url.href };
  }
  const parts: Buffer[] = [];
  let size = 0;
  for await (const chunk of response) {
    size += chunk.length;
    if (size > 4_000_000) throw Error("Document too large");
    parts.push(chunk);
  }
  return { status, html: Buffer.concat(parts).toString("utf8"), url: url.href };
}
