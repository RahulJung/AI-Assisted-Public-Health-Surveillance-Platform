"use client";

import { useEffect, useState } from "react";
import { Microscope } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiGet, apiPost } from "@/lib/api";
type Signal = { id: number; severity: string; region: string; syndrome: string; age_group: string; model_metrics?: {scenario?: string} };
type Insight = {
  what_changed: string; where: string; when: string; syndrome: string; age_group: string;
  contributing_facilities: string[]; contributing_regions: string[]; baseline_comparison: string;
  positivity_lead: string; hospitalization_lag: string; likely_signal_type: string; severity_score: number;
  model_metrics: {affected_facilities: number; affected_age_groups: number; data_quality_flags: string[]};
  rag_context?: {answer: string; supporting_snippets: {source:string; title:string; snippet:string}[];
    investigation_checklist: string[]; related_indicators: string[]};
  models_flagged: string[]; follow_up: string[];
};

export default function InsightsPage() {
  const [anomalies, setAnomalies] = useState<Signal[]>([]);
  const [selected, setSelected] = useState(0);
  const [insight, setInsight] = useState<Insight | null>(null);
  const [status, setStatus] = useState("Loading stored results…");

  useEffect(() => {
    apiGet<Signal[] | null>("/api/ml/anomalies", null).then(rows => {
      setAnomalies(rows || []);
      setSelected(rows?.[0]?.id ?? 0);
      setStatus(!rows ? "Results unavailable." : rows.length ? "" : "No stored anomalies.");
    });
  }, []);

  const generate = async () => {
    setInsight(null);
    setStatus("Loading explanation…");
    const result = await apiPost<Insight | null>("/api/insights/generate", { anomaly_id: selected }, null);
    setInsight(result?.what_changed ? result : null);
    setStatus(result?.what_changed ? "Explanation generated." : "Explanation unavailable. Check your connection and retry in a minute.");
  };

  return (
    <div>
      <PageHeader title="Explainable AI Insights" subtitle="Structured explanations for selected anomalies, connecting what changed, where it occurred, affected populations, baseline comparison, model agreement, and analyst follow-up." />
      {status && <p role="status">{status}</p>}
      {anomalies.find(row => row.id === selected)?.model_metrics?.scenario === "stored_demo_example" && <p>Stored synthetic example for review.</p>}
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <label className="flex min-w-80 flex-col gap-1 text-xs font-medium uppercase tracking-wide text-slate-500">
          Selected anomaly
          <select disabled={status.startsWith("Loading")} value={selected} onChange={(event) => {setInsight(null); setStatus(""); setSelected(Number(event.target.value));}} className="h-10 rounded-md border border-slate-300 px-3 text-sm normal-case tracking-normal text-slate-900">
            {anomalies.map((item) => (
              <option key={item.id} value={item.id}>{item.severity}: {item.region} {item.syndrome} {item.age_group}</option>
            ))}
          </select>
        </label>
        <Button disabled={!selected || status.startsWith("Loading")} onClick={generate}><Microscope className="h-4 w-4" /> Generate explanation</Button>
      </div>
      {insight && <>
      <div className="grid gap-5 xl:grid-cols-3">
        {[
          ["What changed?", insight.what_changed],
          ["Where did it happen?", insight.where],
          ["When did it begin?", insight.when],
          ["Which syndrome increased?", insight.syndrome],
          ["Which age group was affected?", insight.age_group],
          ["Which regions contributed?", insight.contributing_regions.join(", ")],
          ["Which facilities contributed most?", insight.contributing_facilities.join(", ")],
          ["Did test positivity rise before ED visits?", insight.positivity_lead],
          ["Did hospitalizations rise after ED visits?", insight.hospitalization_lag],
          ["Likely signal type", insight.likely_signal_type],
          ["Severity score", String(insight.severity_score)],
          ["How does it compare to baseline?", insight.baseline_comparison],
          ["Which ML models flagged it?", insight.models_flagged.join(", ")]
        ].map(([title, value]) => (
          <Card key={title}>
            <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
            <CardContent className="text-sm leading-6 text-slate-700">{value}</CardContent>
          </Card>
        ))}
        <Card className="xl:col-span-3">
          <CardHeader><CardTitle>What follow-up should a public health analyst perform?</CardTitle></CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
              {insight.follow_up.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </CardContent>
        </Card>
        <Card className="xl:col-span-3">
          <CardHeader><CardTitle>RAG-supported interpretation context</CardTitle></CardHeader>
          <CardContent className="grid gap-4 text-sm leading-6 text-slate-700 xl:grid-cols-2">
            <div>
              <p>{insight.rag_context?.answer}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {insight.rag_context?.related_indicators.map((item) => <span key={item} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium">{item}</span>)}
              </div>
            </div>
            <div className="space-y-3">
              {insight.rag_context?.supporting_snippets.map((snippet, index) => (
                <div key={`${snippet.source}-${index}`} className="rounded-md border border-slate-200 p-3">
                  <div className="font-semibold text-slate-950">{snippet.title}</div>
                  <div className="text-xs text-primary">{snippet.source}</div>
                  <p className="mt-1 text-slate-600">{snippet.snippet}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      </>}
    </div>
  );
}
