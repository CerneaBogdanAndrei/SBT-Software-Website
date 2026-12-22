import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { gzipSync } from "node:zlib";
import { afterEach, describe, expect, it } from "vitest";
import { analyzeHtml } from "@/lib/site-check/analyze";
import { inspectSite } from "@/lib/site-check/inspect";
import {
  isPublicAddress,
  parseTarget,
  requestOnce,
  SiteCheckError,
  type Network,
} from "@/lib/site-check/safe-request";
import { createLimiter } from "@/lib/site-check/limiter";

const servers: Server[] = [];

afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise((resolve) => {
          server.closeAllConnections();
          server.close(resolve);
        }),
    ),
  );
});

async function serve(listener: RequestListener): Promise<number> {
  const server = createServer(listener);
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return (server.address() as AddressInfo).port;
}

const publicAddress = "93.184.215.14";

function networkTo(port: number, overrides: Partial<Network> = {}): Network {
  return {
    resolve: async () => [{ address: publicAddress, family: 4 }],
    connect: () => ({ address: "127.0.0.1", family: 4, port }),
    ...overrides,
  };
}

const limits = { deadlineMs: 2000, maxBytes: 50_000 };
const signal = () => AbortSignal.timeout(limits.deadlineMs);

async function codeOf(task: Promise<unknown>): Promise<string> {
  try {
    await task;
    return "no-error";
  } catch (error) {
    return error instanceof SiteCheckError ? error.code : String(error);
  }
}

describe("address ranges", () => {
  it.each([
    "0.0.0.0",
    "10.0.0.1",
    "100.64.0.1",
    "127.0.0.1",
    "127.8.8.8",
    "169.254.169.254",
    "172.16.0.1",
    "172.31.255.255",
    "192.0.0.1",
    "192.0.2.1",
    "192.168.1.1",
    "198.18.0.1",
    "224.0.0.1",
    "240.0.0.1",
    "255.255.255.255",
    "::",
    "::1",
    "::ffff:10.0.0.1",
    "::ffff:169.254.169.254",
    "64:ff9b::a00:1",
    "2002:a00:1::",
    "2001:0:53aa:64c::1",
    "2001:db8::1",
    "fc00::1",
    "fd00:ec2::254",
    "fe80::1",
    "ff02::1",
    "text",
  ])("blocks %s", (address) => expect(isPublicAddress(address)).toBe(false));

  it.each(["8.8.8.8", publicAddress, "2606:4700::1111"])("allows %s", (address) =>
    expect(isPublicAddress(address)).toBe(true),
  );
});

describe("target parsing", () => {
  it.each([
    "ftp://example.com",
    "file:///etc/passwd",
    "javascript:alert(1)",
    "http://example.com:8080",
    "https://example.com:22",
    "http://user:pass@example.com",
    "http://localhost",
    "http://intranet",
    "http://db.internal",
    "http://printer.local",
    "http://127.0.0.1",
    "http://2130706433",
    "http://0x7f.1",
    "http://0177.0.0.1",
    "http://[::1]/",
    "http://[::ffff:127.0.0.1]/",
    "http://169.254.169.254/latest/meta-data",
    "",
    "   ",
    `https://example.com/${"a".repeat(3000)}`,
  ])("rejects %j", (input) => {
    expect(() => parseTarget(input)).toThrow(SiteCheckError);
  });

  it("adds https and drops the fragment", () => {
    expect(parseTarget("example.com/a#b").toString()).toBe("https://example.com/a");
    expect(parseTarget("http://example.com:80/").toString()).toBe("http://example.com/");
  });
});

describe("requests", () => {
  it("refuses a name that resolves to any internal address", async () => {
    const network = networkTo(1, {
      resolve: async () => [
        { address: publicAddress, family: 4 },
        { address: "10.0.0.5", family: 4 },
      ],
    });
    const task = requestOnce(new URL("http://mixed.example"), {
      ...limits,
      signal: signal(),
      network,
    });
    expect(await codeOf(task)).toBe("not-allowed");
  });

  it("connects to the validated address and resolves only once", async () => {
    const port = await serve((_request, response) => response.end("ok"));
    let lookups = 0;
    const connected: string[] = [];
    const network: Network = {
      resolve: async () => {
        lookups += 1;
        return [{ address: lookups === 1 ? publicAddress : "127.0.0.1", family: 4 }];
      },
      connect: (address) => {
        connected.push(address.address);
        return { address: "127.0.0.1", family: 4, port };
      },
    };
    await requestOnce(new URL("http://rebind.example"), { ...limits, signal: signal(), network });
    expect(lookups).toBe(1);
    expect(connected).toEqual([publicAddress]);
  });

  it("uses the validated address when no test override exists", async () => {
    const task = requestOnce(new URL("http://rebind.example"), {
      ...limits,
      signal: AbortSignal.timeout(300),
      network: { resolve: async () => [{ address: "127.0.0.1", family: 4 }] },
    });
    expect(await codeOf(task)).toBe("not-allowed");
  });

  it("stops oversized responses", async () => {
    const port = await serve((_request, response) => {
      const chunk = "x".repeat(20_000);
      const timer = setInterval(() => response.write(chunk), 1);
      response.on("close", () => clearInterval(timer));
    });
    const task = requestOnce(new URL("http://big.example"), {
      ...limits,
      signal: signal(),
      network: networkTo(port),
    });
    expect(await codeOf(task)).toBe("too-large");
  });

  it("stops compressed responses that expand too much", async () => {
    const bomb = gzipSync(Buffer.alloc(5_000_000));
    expect(bomb.byteLength).toBeLessThan(limits.maxBytes);
    const port = await serve((_request, response) => {
      response.setHeader("content-encoding", "gzip");
      response.end(bomb);
    });
    const task = requestOnce(new URL("http://bomb.example"), {
      ...limits,
      signal: signal(),
      network: networkTo(port),
    });
    expect(await codeOf(task)).toBe("too-large");
  });

  it("stops slow servers and slow DNS at the deadline", async () => {
    const port = await serve(() => undefined);
    const slowServer = requestOnce(new URL("http://slow.example"), {
      ...limits,
      signal: AbortSignal.timeout(150),
      network: networkTo(port),
    });
    const slowDns = requestOnce(new URL("http://slow.example"), {
      ...limits,
      signal: AbortSignal.timeout(150),
      network: networkTo(port, { resolve: () => new Promise(() => undefined) }),
    });
    expect(await Promise.all([codeOf(slowServer), codeOf(slowDns)])).toEqual([
      "timeout",
      "timeout",
    ]);
  });
});

const page = `<!doctype html><html lang="ro"><head>
<title>Tâmplărie SECRET în Galați, mobilă la comandă</title>
<meta name="description" content="Mobilă la comandă în Galați: bucătării, dressinguri și uși, cu măsurători la domiciliu și montaj inclus.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script type="application/ld+json">{"@type":"LocalBusiness"}</script>
</head><body><h1>Mobilă</h1><script>throw new Error("executed")</script></body></html>`;

const html = { "content-type": "text/html; charset=utf-8" };

describe("site inspection", () => {
  it("blocks redirects to internal addresses", async () => {
    const port = await serve((request, response) => {
      if (request.url === "/robots.txt") return response.writeHead(404).end();
      return response.writeHead(302, { location: "http://169.254.169.254/" }).end();
    });
    const task = inspectSite("http://redirect.example", { network: networkTo(port) });
    expect(await codeOf(task)).toBe("not-allowed");
  });

  it("validates the address again after a redirect", async () => {
    const port = await serve((request, response) => {
      if (request.url === "/robots.txt") return response.writeHead(404).end();
      return response.writeHead(302, { location: "http://second.example/" }).end();
    });
    const network = networkTo(port, {
      resolve: async (host) => [
        { address: host === "second.example" ? "192.168.0.10" : publicAddress, family: 4 },
      ],
    });
    expect(await codeOf(inspectSite("http://first.example", { network }))).toBe("not-allowed");
  });

  it("stops after three redirects", async () => {
    const port = await serve((request, response) => {
      if (request.url === "/robots.txt") return response.writeHead(404).end();
      return response.writeHead(302, { location: `${request.url}a` }).end();
    });
    const task = inspectSite("http://loop.example", { network: networkTo(port) });
    expect(await codeOf(task)).toBe("too-many-redirects");
  });

  it("respects robots.txt and identifies itself", async () => {
    const agents: string[] = [];
    let pageRequests = 0;
    const port = await serve((request, response) => {
      agents.push(request.headers["user-agent"] ?? "");
      if (request.url === "/robots.txt") return response.end("User-agent: *\nDisallow: /");
      pageRequests += 1;
      return response.end(page);
    });
    const task = inspectSite("http://closed.example", { network: networkTo(port) });
    expect(await codeOf(task)).toBe("robots-disallowed");
    expect(pageRequests).toBe(0);
    expect(agents[0]).toMatch(/SiteCheck\/1\.0/);
  });

  it("accepts only html", async () => {
    const port = await serve((request, response) => {
      if (request.url === "/robots.txt") return response.writeHead(404).end();
      return response.writeHead(200, { "content-type": "application/pdf" }).end("x");
    });
    const task = inspectSite("http://pdf.example", { network: networkTo(port) });
    expect(await codeOf(task)).toBe("not-html");
  });

  it("reports results without returning page content", async () => {
    const port = await serve((request, response) => {
      if (request.url === "/robots.txt") return response.end("Sitemap: http://ok.example/s.xml");
      return response.writeHead(200, html).end(page);
    });
    const report = await inspectSite("http://ok.example", { network: networkTo(port) });
    const byId = Object.fromEntries(report.checks.map((check) => [check.id, check.status]));
    expect(byId).toMatchObject({
      https: "fail",
      title: "pass",
      description: "pass",
      headings: "pass",
      viewport: "pass",
      indexable: "pass",
      structuredData: "pass",
      sitemap: "pass",
    });
    expect(report.priorities.length).toBeLessThanOrEqual(3);
    expect(report.priorities[0]).toBe("https");
    expect(JSON.stringify(report)).not.toContain("SECRET");
  });
});

describe("html analysis", () => {
  const base = {
    finalUrl: new URL("https://x.example/"),
    headers: {},
    responseMs: 200,
    hasSitemap: true,
    robotsAllowGoogle: true,
  };
  const statusOf = async (body: string, id: string, extra: object = {}) =>
    (await analyzeHtml({ ...base, ...extra, html: body })).find((check) => check.id === id)?.status;

  it("flags missing and blocked elements", async () => {
    expect(await statusOf("<p>x</p>", "title")).toBe("fail");
    expect(await statusOf("<p>x</p>", "viewport")).toBe("fail");
    expect(await statusOf("<h1>a</h1><h1>b</h1>", "headings")).toBe("warn");
    expect(await statusOf('<meta name="robots" content="noindex">', "indexable")).toBe("fail");
    expect(await statusOf("", "indexable", { headers: { "x-robots-tag": "noindex" } })).toBe(
      "fail",
    );
    expect(await statusOf("", "indexable", { robotsAllowGoogle: false })).toBe("fail");
    expect(
      await statusOf('<script type="application/ld+json">{bad</script>', "structuredData"),
    ).toBe("fail");
    expect(await statusOf("", "speed", { responseMs: 2500 })).toBe("fail");
  });

  it("reads messy but ordinary pages", async () => {
    const page = `<!DOCTYPE html><HTML><head><svg><title>pictograma</title></svg>
      <TITLE>Reparații centrale termice &amp; service</TITLE>
      <META NAME="Viewport" content="width = device-width">
      <script type="application/ld+json">{"a":"<h1>"}</script></head>
      <body><ul><li>unu<li>doi</ul><p>text<h1>Titlu</h1><!-- <h1>ascuns</h1> --></body>`;
    for (const id of ["title", "viewport", "headings", "structuredData"]) {
      expect(await statusOf(page, id), id).toBe("pass");
    }
  });

  it("never blocks the server on hostile markup", async () => {
    const fill = (text: string) => text.repeat(Math.floor((2 * 1024 * 1024) / text.length));
    const hostile = [
      fill("<div>"),
      fill("<a><table>"),
      fill("<svg><desc>"),
      fill("<b><i><p>"),
      "<div>".repeat(390) + fill("</x>"),
      `<title>${fill("a ")}`,
      fill("&"),
    ];
    for (const page of hostile) {
      const started = performance.now();
      await statusOf(page, "title").catch((error: unknown) =>
        expect(error).toBeInstanceOf(SiteCheckError),
      );
      expect(performance.now() - started).toBeLessThan(3000);
    }
  });
});

describe("concurrency", () => {
  it("rejects work above the limit and frees slots afterwards", async () => {
    const limiter = createLimiter(1);
    let release = () => {};
    const first = limiter.run(() => new Promise<void>((resolve) => (release = resolve)));
    expect(await codeOf(limiter.run(async () => undefined))).toBe("busy");
    release();
    await first;
    expect(await limiter.run(async () => "ok")).toBe("ok");
  });
});
