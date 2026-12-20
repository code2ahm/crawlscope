import {
  ArrowLeft,
  Orbit,
  Radio,
  Timer,
  TriangleAlert,
  Link2,
  Monitor,
  Smartphone,
  ScanLine,
  Check,
  LoaderCircle,
} from "lucide-react";

const phases = [
  ["Connect", "Checking the URL and opening a clean browser."],
  ["Measure", "Loading resources and measuring how quickly the page appears."],
  ["Inspect", "Checking accessibility, page structure and search visibility."],
  ["Report", "Organizing evidence and recommendations."],
];
export function ScanLoader({
  url,
  device,
  error,
  stages,
  elapsed,
  restart,
}: {
  url: string;
  device: string;
  error: string;
  stages: string[];
  elapsed: number;
  restart: () => void;
}) {
  const DeviceIcon = device === "mobile" ? Smartphone : Monitor;
  let address = "";
  try {
    const parsed = new URL(url);
    address = parsed.host + (parsed.pathname === "/" ? "" : parsed.pathname);
  } catch {
    address = "Website";
  }
  const current = stages.at(-1) || "Connecting to CrawlScope";
  const active = /Analyzing findings/.test(current)
    ? 3
    : /rendered|previews|HTML|Retrying|Analyzing the page/.test(current)
      ? 2
      : /Lighthouse|Loading/.test(current)
        ? 1
        : 0;
  const seconds = String(elapsed % 60).padStart(2, "0");
  return (
    <main className="waiting live">
      <section className="panel">
        <div className="scanTop">
          <span>
            <DeviceIcon size={16} />
            {device === "mobile" ? "Mobile" : "Desktop"} audit
          </span>
          <span>
            <Timer size={16} />
            {Math.floor(elapsed / 60)}:{seconds}
          </span>
        </div>
        {error ? (
          <div className="scanProblem">
            <TriangleAlert />
            <h1>Audit interrupted</h1>
            <p role="alert">{error}</p>
            <button className="primary" onClick={restart}>
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="urlScene">
              <div className="pageModel" aria-hidden>
                <div className="modelHeader">
                  <i />
                  <i />
                  <i />
                  <span />
                </div>
                <div className="modelBody">
                  <div>
                    <b />
                    <b />
                    <b />
                  </div>
                  <span />
                </div>
                <div className="modelTiles">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
              <div className="urlWindow">
                <div className="address">
                  <Link2 size={19} />
                  <span dir="ltr">{address}</span>
                </div>
                <div className="lightBar" aria-hidden>
                  <i />
                </div>
              </div>
            </div>
            <div className="liveStatus">
              <Radio size={14} />
              Live audit
            </div>
            <h1 role="status">{current}</h1>
            <p>
              {current.startsWith("Retrying")
                ? "Chrome missed the first render. Trying the final URL once more."
                : phases[active][1]}
            </p>
            <div className="milestones">
              {phases.map(([phase], i) => {
                const Icon =
                  i < active
                    ? Check
                    : i === active
                      ? LoaderCircle
                      : [Link2, Orbit, ScanLine, Radio][i];
                return (
                  <div
                    className={
                      "step " +
                      (i < active
                        ? "past"
                        : i === active
                          ? "present"
                          : "future")
                    }
                    key={phase}
                  >
                    <span>
                      <Icon size={16} className={active === i ? "spin" : ""} />
                    </span>
                    {phase}
                  </div>
                );
              })}
            </div>
          </>
        )}
        <a href="/">
          <ArrowLeft size={15} />
          {error ? "Change website" : "Cancel audit"}
        </a>
      </section>
    </main>
  );
}
