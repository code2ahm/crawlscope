"use client";
import { Picker } from "./Picker";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Globe, Monitor, Smartphone } from "lucide-react";
export function LandingPage() {
  const [device, setDevice] = useState("desktop");
  const [error, setError] = useState(false);
  const router = useRouter();
  return (
    <section className="hero">
      <h1>
        Website audits, <em>simplified.</em>
      </h1>
      <p>
        Check performance, accessibility, SEO, and best practices in one scan.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const value = String(new FormData(e.currentTarget).get("url")).trim();
          try {
            const url = new URL(
              /^[a-z]+:/i.test(value) ? value : "https://" + value,
            );
            if (
              !["https:", "http:"].includes(url.protocol) ||
              url.username ||
              url.password ||
              !url.hostname.includes(".") ||
              url.port
            )
              throw Error();
            router.push(
              "/scan?" + new URLSearchParams({ url: url.href, device }),
            );
          } catch {
            setError(true);
          }
        }}
      >
        <div className="field">
          <Globe size={21} />
          <input
            aria-label="Website URL"
            name="url"
            placeholder="Enter website URL"
            required
            maxLength={2048}
            autoCapitalize="off"
            autoCorrect="off"
            inputMode="url"
            onChange={() => setError(false)}
          />
          <Picker
            label="Audit device"
            value={device}
            items={[
              ["desktop", "Desktop", Monitor],
              ["mobile", "Mobile", Smartphone],
            ]}
            onChoose={setDevice}
          />
        </div>
        <button className="primary">
          Run audit <ArrowRight size={19} />
        </button>
      </form>
      {error ? (
        <small role="alert">
          Enter a public website address like example.com.
        </small>
      ) : (
        <small>
          <Check />
          Free to use <Check />
          No sign-up required
        </small>
      )}
    </section>
  );
}
