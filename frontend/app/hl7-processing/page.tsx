"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, RefreshCw } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requestHL7 } from "@/lib/api";
import { generateSample, parseHL7 } from "@/lib/hl7";
import { hl7Fallback } from "@/lib/mock-data";

export default function HL7ProcessingPage() {
  const [raw, setRaw] = useState(hl7Fallback);
  const [result, setResult] = useState<ReturnType<typeof parseHL7>>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [attempt, retry] = useState(0);
  const [busy, setBusy] = useState(false);
  const edited = useRef(false);
  const parsed = result ?? parseHL7(raw);

  function changeMessage(message: string) {
    edited.current = true;
    setRaw(message);
    setResult(undefined);
    setError("");
    setNotice("");
    retry(n => n + 1);
  }

  useEffect(() => {
    let active = true;
    requestHL7("/api/hl7/messages?limit=1", {}).then(messages => {
      if (!active || edited.current) return;
      const message = messages[0]?.raw_message;
      if (typeof message === "string" && message) changeMessage(message);
      else setNotice("No saved messages found. Showing a synthetic example.");
    }).catch(() => {
      if (active && !edited.current) setNotice("Could not load saved messages. Showing a synthetic example.");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const data = await requestHL7("/api/hl7/parse", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ raw_message: raw })
        });
        if (!["valid", "review"].includes(data?.validation_status) ||
            !Array.isArray(data.missing_field_checks)) throw new Error("Invalid API response");
        if (active) setResult(data);
      } catch (cause) {
        const reason = cause instanceof Error ? cause.message : "Connection failed";
        if (active) setError(`Server validation unavailable (${reason}). Showing local checks. Select Validate message to retry.`);
      }
    }, 300);
    return () => { active = false; clearTimeout(timer); };
  }, [raw, attempt]);

  async function generate() {
    changeMessage(generateSample(hl7Fallback));
    setBusy(true);
    try {
      await requestHL7("/api/generate-synthetic-data", { method: "POST" }, 30000);
      setNotice("Server dataset ready. The sample shown was generated locally.");
    } catch {
      setNotice("Could not confirm server data generation. The new sample is available locally only.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title="HL7/EHR Processing" subtitle="Synthetic ADT-style messages with MSH, PID, PV1, OBX, and DG1 segments, parsed into structured surveillance records with validation checks." />
      <div className="mb-4 flex gap-3">
        <Button disabled={busy} onClick={generate}>
          <RefreshCw className="h-4 w-4" /> {busy ? "Preparing server data…" : "Generate synthetic HL7 data"}
        </Button>
        <Button variant="secondary" onClick={() => changeMessage(raw)}>
          <CheckCircle2 className="h-4 w-4" /> Validate message
        </Button>
      </div>
      {notice && <p role="status" className="mb-3 text-sm">{notice}</p>}
      {error && <p role="alert" className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Raw HL7 message</CardTitle></CardHeader>
          <CardContent>
            <textarea aria-label="Raw HL7 message" value={raw} onChange={(event) => changeMessage(event.target.value)} className="min-h-96 w-full rounded-md border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-50" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Parsed structured record and quality checks</CardTitle></CardHeader>
          <CardContent>
            <p role="status" className="mb-2 font-medium">
              {result ? "Server validation" : "Local validation"} · {parsed.validation_status === "valid" ? "Passed" : "Review required"}
            </p>
            {parsed.missing_field_checks.length > 0 && (
              <ul className="mb-3 list-inside list-disc text-sm text-red-800">
                {parsed.missing_field_checks.map(issue => <li key={issue}>{issue}</li>)}
              </ul>
            )}
            <pre className="min-h-96 overflow-auto rounded-md bg-slate-50 p-4 text-xs leading-6 text-slate-800">{JSON.stringify(parsed, null, 2)}</pre>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
