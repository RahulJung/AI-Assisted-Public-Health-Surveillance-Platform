"use client";

import { useState, type ReactNode } from "react";
import { Download, FileText } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiPost } from "@/lib/api";

type Report = { title: string; markdown: string };

function MarkdownReport({ markdown }: { markdown: string }) {
  const lines = markdown.split("\n");
  const elements: ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = () => {
    if (!listItems.length) return;
    elements.push(
      <ul key={`list-${elements.length}`} className="my-3 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-700">
        {listItems.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((line, index) => {
    const text = line.trim();
    if (!text) {
      flushList();
      return;
    }
    if (text.startsWith("# ")) {
      flushList();
      elements.push(<h1 key={index} className="mb-4 text-2xl font-semibold text-slate-950">{text.slice(2)}</h1>);
      return;
    }
    if (text.startsWith("## ")) {
      flushList();
      elements.push(<h2 key={index} className="mt-6 border-t border-slate-200 pt-5 text-base font-semibold text-slate-950">{text.slice(3)}</h2>);
      return;
    }
    if (text.startsWith("- ")) {
      listItems.push(text.slice(2));
      return;
    }
    flushList();
    elements.push(<p key={index} className="mt-3 text-sm leading-7 text-slate-700">{text}</p>);
  });
  flushList();

  return <article className="rounded-md bg-white">{elements}</article>;
}

export default function InvestigationBriefPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    setBusy(true);
    setError("");
    setReport(null);
    const result = await apiPost<Report | null>("/api/reports/generate", {}, null);
    if (result?.markdown && result.title) setReport(result);
    else setError("Could not generate the brief. Check your connection and retry in a minute.");
    setBusy(false);
  };
  const download = () => {
    if (!report) return;
    const blob = new Blob([report.markdown], { type: "text/markdown" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = "synthetic-public-health-investigation-brief.md";
    anchor.click();
    URL.revokeObjectURL(href);
  };

  return (
    <div>
      <PageHeader title="Investigation Brief" subtitle="Professional report output for synthetic anomaly investigation, including methods, RAG-supported context, findings, limitations, and research disclaimer." />
      <section className="mb-5 rounded-md border border-teal-200 bg-teal-50 px-4 py-3">
        <p className="text-sm leading-6 text-teal-950">
          This page turns the highest-ranked synthetic anomaly into an analyst-ready brief. The report pulls together signal description, model evidence, RAG-supported interpretation context, follow-up actions, and limitations so the finding can be reviewed or archived outside the dashboard.
        </p>
      </section>
      <div className="mb-5 flex gap-3">
        <Button disabled={busy} onClick={generate}><FileText className="h-4 w-4" /> {busy ? "Generating report…" : "Generate report"}</Button>
        <Button disabled={!report} variant="secondary" onClick={download}><Download className="h-4 w-4" /> Download markdown</Button>
      </div>
      {error && <p role="alert" className="text-red-800">{error}</p>}
      {report && <Card>
        <CardHeader><CardTitle>{report.title}</CardTitle></CardHeader>
        <CardContent>
          <MarkdownReport markdown={report.markdown} />
        </CardContent>
      </Card>}
    </div>
  );
}
