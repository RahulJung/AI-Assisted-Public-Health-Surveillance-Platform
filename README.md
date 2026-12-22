# AI-Assisted Public Health Surveillance Platform

When emergency department visits rise, is the change visible across a region, or did one facility submit several days of records at once? This research platform helps analysts investigate that question using simulated encounters, reporting-quality checks, anomaly scores, short-term forecasts, and source-linked explanations.

#### Link to the platform: [Open the live dashboard](http://18.222.197.233:8081/dashboard)
#### GitHub Repo : [GitHub repository](https://github.com/RahulJung/AI-Assisted-Public-Health-Surveillance-Platform)
#### Public Reviewer Guide: [v1.2.0 reviewer guide (Word)](docs/Public_Health_Platforms_Reviewer_Guide.docx)
#### Local Installation Guide: [v1.2.0 installation guide (Word)](docs/AI-Surveillance-v1.2.0-Local-Guide.docx)
#### Technical Whitepaper: [Technical white paper (PDF)](docs/AI_Assisted_Public_Health_Surveillance_Platform_Whitepaper.pdf)
#### Technical Whitepaper: [White paper (Markdown)](docs/technical_whitepaper.md)

> [!IMPORTANT]
> Use synthetic inputs only. The shared demonstration runs over public HTTP. Never enter patient information, personal identifiers, confidential records, or credentials. The demo address may change.

## [v1.2.0](https://github.com/RahulJung/AI-Assisted-Public-Health-Surveillance-Platform/releases/tag/v1.2.0)

This release added browser-side HL7 validation and local sample generation, made server failures visible, and improved explanation and investigation brief generation. The [full changelog](https://github.com/RahulJung/AI-Assisted-Public-Health-Surveillance-Platform/compare/v1.1.0...v1.2.0) covers the changes since v1.1.0.

**[Download the v1.2.0 source ZIP](https://github.com/RahulJung/AI-Assisted-Public-Health-Surveillance-Platform/archive/refs/tags/v1.2.0.zip)** · **[v1.2.0 installation guide (Word)](docs/AI-Surveillance-v1.2.0-Local-Guide.docx)**

## Live demonstration

Start with the [platform overview](http://18.222.197.233:8081/) or go directly to a task. The [independent reviewer guide](docs/Public_Health_Platforms_Reviewer_Guide.docx) includes three exercises beginning on page 3. Allow about 12 minutes after setup for validation, signal review, retrieval and report checks.

| Open a module | What to try | What to check |
|---|---|---|
| [Surveillance dashboard](http://18.222.197.233:8081/dashboard) | Compare a rise in visits across regions and facilities. | Is the change widespread or concentrated at one site? |
| [HL7/EHR processing](http://18.222.197.233:8081/hl7-processing) | Validate the sample, remove the `DG1` line, then validate again. | The missing diagnosis should trigger review. Check whether validation ran locally or on the server. |
| [ML signal detection](http://18.222.197.233:8081/ml-detection) | Filter the stored results and inspect a flagged signal. | Compare model agreement with reporting delays and quality flags. |
| [Forecasting](http://18.222.197.233:8081/forecasting) | Compare 7-day and 14-day projections. | Look for the wider band after day seven. |
| [Knowledge retrieval](http://18.222.197.233:8081/rag) | Ask how delayed reporting could affect a facility trend. | Read the source excerpts and check which claims they support. |
| [Explainable AI Insights](http://18.222.197.233:8081/insights) | Select a stored anomaly and click **Generate explanation**. | Compare its location, date, and baseline with the selected record. |
| [Investigation Brief](http://18.222.197.233:8081/investigation-brief) | Click **Generate report**, then **Download markdown**. | The brief covers the highest-scoring stored anomaly, which can differ from the Insights selection. |

The public demo uses stored results. To regenerate the dataset or rerun detection, use the [local setup](#local-setup).

## Contents

- [Research question and scope](#research-question-and-scope) · [Architecture](#architecture) · [Screenshots](#screenshots)
- [Synthetic data](#synthetic-data) · [Detection and forecasting](#detection-and-forecasting) · [Evaluation](#evaluation)
- [HL7 processing](#hl7-processing) · [Explanations and briefs](#explanations-and-briefs)
- [Local setup](#local-setup) · [API reference](#api-reference) · [AWS deployment](#aws-deployment)
- [Future Work and Research Directions](#future-work-and-research-directions) · [References and license](#references-and-license) · [Related research](#related-research-and-development)

## Research question and scope

> Can an integrated AI/ML workflow improve the interpretability of synthetic surveillance signals by connecting anomaly scores, indicator timing, data quality context, and evidence-backed analyst guidance?

The platform combines syndromic surveillance, machine learning, and retrieval-augmented generation (RAG) in one investigation workflow. It brings those sources of evidence together so reviewers can compare competing explanations for the same observation. For example, a reviewer can compare a simulated regional respiratory increase with a facility backlog, record what evidence supports each explanation, and identify the next checks an analyst should perform.

The research contribution is a reproducible implementation for studying that workflow. The platform uses synthetic surveillance records exclusively.

### Public health significance

A batch upload and a regional rise in visits can produce similar charts. Reviewers can compare reporting delays across facilities, check whether positivity changed first and examine whether hospitalizations followed. These checks help analysts decide which records to investigate before interpreting a spike.

## Architecture

The Next.js interface calls a FastAPI service. The simulation produces aggregate surveillance metrics and sample HL7 messages. Detection and forecasting use the metrics. Editing a sample in the browser does not change the surveillance dataset.

```mermaid
flowchart LR
    S[Simulation] --> M[Surveillance metrics]
    S --> H[Sample HL7 messages]
    H --> P[Parser and quality checks]
    M --> D[Anomaly detection]
    M --> F[Forecasts]
    D --> A[Stored anomalies]
    A --> I[Selected anomaly explanation]
    K[Knowledge base] --> I
    A --> B[Highest-scoring anomaly brief]
```

| Layer | Implementation |
|---|---|
| Interface | Next.js, React, TypeScript, Tailwind CSS, Recharts |
| API and storage | FastAPI, Pydantic, SQLAlchemy, SQLite by default or PostgreSQL in development Compose |
| Analytics | NumPy, pandas, scikit-learn |
| Retrieval | Markdown documents, ChromaDB, local embeddings or optional OpenAI integration |
| AWS demo | EC2, Docker Compose, Nginx, static Next.js export, FastAPI, SQLite |

## Screenshots

Expand a section to compare the interface with a sample run. These screenshots capture earlier examples. Current records and validation messages may differ.

<details>
<summary>Landing Page</summary>

![Landing Page example 1](docs/screenshots/landing-page.png)

</details>

<details>
<summary>HL7/EHR Processing</summary>

![HL7/EHR Processing example 1](docs/screenshots/hl7processing.png)

</details>

<details>
<summary>Surveillance Dashboard</summary>

![Surveillance Dashboard example 1](docs/screenshots/dashboard1.png)

![Surveillance Dashboard example 2](docs/screenshots/dashboard2.png)

![Surveillance Dashboard example 3](docs/screenshots/dashboard3.png)

![Surveillance Dashboard example 4](docs/screenshots/dashboard4.png)

</details>

<details>
<summary>ML Signal Detection</summary>

![ML Signal Detection example 1](docs/screenshots/mldetection1.png)

![ML Signal Detection example 2](docs/screenshots/mldetection2.png)

</details>

<details>
<summary>Forecasting</summary>

![Forecasting example 1](docs/screenshots/forecasting.png)

</details>

<details>
<summary>Knowledge Retrieval</summary>

![Knowledge Retrieval example 1](docs/screenshots/knowledgeretrieval1.png)

![Knowledge Retrieval example 2](docs/screenshots/knowledgeretrieval2.png)

![Knowledge Retrieval example 3](docs/screenshots/knowledgeretrieval3.png)

</details>

<details>
<summary>Explainable AI Insights</summary>

![Explainable AI Insights example 1](docs/screenshots/insight1.png)

![Explainable AI Insights example 2](docs/screenshots/insight2.png)

![Explainable AI Insights example 3](docs/screenshots/insight3.png)

</details>

<details>
<summary>Investigation Brief</summary>

![Investigation Brief example 1](docs/screenshots/investigationbrief.png)

![Investigation Brief example 2](docs/screenshots/investigationbrief1.png)

</details>

## Synthetic data

The [simulation engine](backend/app/services/synthetic_data.py) generates the following default dataset.

- 180 surveillance days.
- 5 public health regions: `North Metro`, `South Valley`, `Central Plains`, `East River`, and `West Coastal`.
- 20 facilities with large, medium, and small volume profiles.
- 8 syndrome categories.
- 5 age groups.
- ED visits, test positivity, hospitalizations, deaths, reporting delay, data quality score, and raw HL7-style messages.

The default run produces the following aggregate row count. Each row represents a group, so this total is distinct from the number of individual encounters.

```text
180 days x 20 facilities x 8 syndromes x 5 age groups = 144,000 surveillance metric rows
```

Injected scenarios include:

- Respiratory outbreak in `Central Plains`, where test positivity rises first, ED visits follow, and hospitalizations/deaths lag.
- Gradual gastrointestinal increase in `North Metro`, concentrated in three facilities and younger age groups.
- Facility reporting artifact at `Facility_12`, where downtime is followed by a batch upload.
- Older-adult respiratory severity signal in `East River`, where hospitalization ratios rise faster than ED volume.

Data quality flags include:

- `missing_chief_complaint`
- `missing_diagnosis`
- `duplicate_message`
- `delayed_report`
- `facility_batch_upload`
- `inconsistent_label`

## Detection and forecasting

The [analytics implementation](backend/app/services/ml.py) combines several signals. A reviewer can inspect the individual model flags alongside the overall score.

| Method | How the implementation flags a change |
|---|---|
| Rolling z-score | Compares visits with the preceding 7 and 14 days, excluding the current day. A score of at least 2.4 on either window raises a flag. |
| Exponentially weighted moving average (EWMA) | Uses a seven-day span and flags changes at or above the 97.5th percentile of EWMA deltas. |
| Isolation Forest | Uses standardized numeric and encoded categorical features with contamination set to 0.035 and random seed 42. |
| DBSCAN | Flags points assigned the noise label `-1` in standardized feature space. The radius is 0.95 and the minimum sample count is 10. |

### From anomaly detection to severity

The [scoring code](backend/app/services/ml.py) first ranks rows that trigger at least one detector or indicator flag. It keeps up to 100 rows by anomaly score, breaking ties by most recent date. It then calculates severity for those rows.

| Anomaly score component | Contribution in points |
|---|---|
| Visit change | 1.25 times the larger of the two rolling z-scores, floored at zero |
| Detector flags | 2 for Isolation Forest, 1.2 for DBSCAN and 1.6 for EWMA |
| Indicator changes | 0.9 for positivity growth above 22% and 1.3 for hospitalization growth above 40% |
| Same date, region and syndrome | 0.18 per distinct facility up to eight and 0.22 per distinct age group up to five |
| Deaths and data quality | Add 0.45 per death up to five deaths. Subtract 0.25 per quality flag up to four flags. |

Severity adds 0.8 for each of the four detectors that flagged the row, plus 0.6 times positive hospitalization growth and 0.8 times positive death growth. Growth enters as a fraction, so 50% contributes 0.5 before weighting. For example, an anomaly score of 7 with two detector flags and no growth in either outcome yields **8.6 (High)**.

Severity is Low below 4.5, Moderate from 4.5 to below 8, High from 8 to below 12 and Critical from 12 upward. The scale has no fixed maximum. The explanation service describes the result after scoring.

Review the model flags alongside visit changes, positivity, hospitalizations, reporting delay, affected facilities and age groups. Model agreement does not establish a cause. The models share input features, and the severity score has no calibrated probability interpretation.

For forecasts, the service projects the latest 14-day moving average using its recent slope. The band extends 1.05 times the recent 28-day standard deviation on each side through day seven and 1.45 times thereafter, with a lower bound of zero. These are descriptive bands with no established coverage probability.

## Evaluation

The simulation includes known scenarios for testing. The project has no prospective estimates of sensitivity, specificity, detection lead time, or real-world forecast accuracy. Performance on injected scenarios cannot establish operational effectiveness.

| Evaluation question | Suggested measurement |
|---|---|
| Did a model identify the intended signal? | Predefine a match by syndrome, geography, and time window. Compare detections with injected scenarios and count missed events and false alerts. |
| How quickly did the signal appear? | Measure days from simulated onset to the first matching flag. Use only records available by each evaluation date. |
| How useful are the forecasts? | Hold out the next 7 or 14 days at successive cutoff dates. Report absolute error and the fraction of observations inside each band. |
| How much compute does a run require? | Record hardware, dependency versions, row counts, peak memory, and elapsed time for generation, detection, forecasting, indexing, and queries. |

For reproducibility, record the Git commit, UTC generation date, simulation seed, provider mode, and data source. The default seed is 42. The timeline ends on the generation date, so dates move between runs. Detection retains only the 100 highest-ranked flagged rows. For a full evaluation, capture flags before that cutoff in a local research run.

### Benchmark design and limitations

Compare the combined score with the rolling z-score alone at the same daily alert budget. Report results separately for simulated increases and delayed uploads. Count how often a delayed upload ranks above a simulated increase. Fit models and estimate thresholds using only data available at each cutoff to avoid using future records in retrospective tests.

For generated explanations, have independent reviewers check each factual claim against the selected record and cited passages. Report unsupported claims and omitted quality warnings separately for each provider mode. These comparisons are proposed experiments.

## HL7 processing

The [Python parser](backend/app/services/hl7.py) and [browser parser](frontend/lib/hl7.ts) read synthetic `ADT^A01` messages. They extract the header (`MSH`), patient (`PID`), visit (`PV1`), observations (`OBX`), and diagnosis (`DG1`). Checks cover required segments, the chief complaint, and the diagnosis code. A passing result applies only to these checks.

The page parses edits immediately in the browser and sends the message to the API for server validation. If the server is unavailable, the page keeps the local result and displays a warning. Select **Validate message** to retry. The page must already be loaded for this fallback to work.

**Generate synthetic HL7 data** creates a browser sample. On the public demo, the gateway blocks dataset generation, so a server-generation warning can appear even when validation succeeds. The browser sample stays separate from stored encounters.

## Explanations and briefs

**Explainable AI Insights** uses the selected anomaly to summarize the baseline, location, population, model flags, and follow-up checks. The retrieval service searches the [project knowledge base](backend/knowledge_base) for supporting text. Verify each claim against the source and the structured record. A retrieved passage may describe a general reporting issue without establishing that it caused the observed signal.

**Investigation Brief** generates and stores a Markdown report from the highest-scoring anomaly. The [report template](backend/app/services/reports.py) includes general investigation guidance. It does not copy the selected explanation or run a separate retrieval query. If generation fails, the page shows an error and keeps the download disabled.

## Local setup

Extract the [v1.2.0 source ZIP](https://github.com/RahulJung/AI-Assisted-Public-Health-Surveillance-Platform/archive/refs/tags/v1.2.0.zip) and open the folder containing `backend` and `frontend`. The [v1.2.0 installation guide (Word)](docs/AI-Surveillance-v1.2.0-Local-Guide.docx) covers Windows, macOS, and Linux. It includes a smaller installation without the optional transformer package and tests for server recovery, explanations, and Markdown downloads.

Use Python 3.12, Node.js 24, and npm for the following macOS or Linux walkthrough. Start in the repository root in each terminal. Choose either the native services or Docker Compose.

### Native services

In terminal one, start the API with SQLite and local retrieval. The example backend environment file selects PostgreSQL and OpenAI, so skip copying it for this walkthrough.

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
export DATABASE_URL=sqlite:///./surveillance.db
export RAG_PROVIDER=local
python -m uvicorn app.main:app --reload
```

In terminal two, start the interface.

```bash
cd frontend
npm ci
npm run dev
```

### Docker Compose

Alternatively, start the frontend, backend, and PostgreSQL together. The development configuration exposes PostgreSQL on port 5432.

```bash
docker compose up --build
```

### Initialize and verify

Once the API is ready, run these commands in another terminal. The first data request reuses existing metrics when available. Detection populates the stored anomalies used by Insights and Investigation Brief.

```bash
curl -fsS http://localhost:8000/health
curl -fsS -X POST http://localhost:8000/api/generate-synthetic-data
curl -fsS -X POST http://localhost:8000/api/ml/run-detection
curl -fsS http://localhost:8000/api/ml/anomalies
```

Open the [local application](http://localhost:3000) or [interactive API documentation](http://localhost:8000/docs). If the anomaly list is empty, check the detection response before requesting an explanation or report.

> [!WARNING]
> Append `?force=true` to the generation request only for an intentional reset. It deletes existing parsed encounters, messages, metrics, and facilities before rebuilding them. Rerun detection afterward.

To compare the browser and Python parsers on generated, incomplete, and differently formatted messages, run the following from the repository root with Node.js 24 and `python3` available.

```bash
node --test frontend/tests/hl7.test.mjs
```

### Optional OpenAI integration

Local retrieval requires no paid API key. To opt in, set `OPENAI_API_KEY` securely in the backend environment, set `RAG_PROVIDER=openai`, and restart the API. The [settings](backend/app/core/config.py) define `OPENAI_EMBEDDING_MODEL`, `OPENAI_RAG_MODEL`, and the optional `OPENAI_FINE_TUNED_MODEL`. Reindex after switching embedding providers.

```bash
curl -fsS -X POST http://localhost:8000/api/rag/reindex
curl -fsS http://localhost:8000/api/rag/status
```

Provider requests can transmit questions, source excerpts, and synthetic context externally and may incur charges. Keep credentials out of Git and browser configuration. See the [training notes](backend/training/README.md) for separate fine-tuning examples.

## API reference

The paths below are relative to `http://localhost:8000`. On the shared demo, prefix each path with `/service` on port 8081. For example, the HL7 validation path is `/service/api/hl7/parse`.

| Endpoint | Purpose |
| --- | --- |
| `POST /api/generate-synthetic-data` | Generate or reuse synthetic surveillance data |
| `GET /api/records` | Return parsed synthetic encounters |
| `GET /api/dashboard/summary` | Latest dashboard summary indicators |
| `GET /api/dashboard/trends` | Trend, regional, facility, syndrome, and age-group aggregates |
| `GET /api/hl7/messages` | Raw synthetic HL7-style messages |
| `POST /api/hl7/parse` | Parse a submitted HL7-style message |
| `POST /api/ml/run-detection` | Run anomaly detection models |
| `GET /api/ml/anomalies` | Return up to 100 anomalies ranked by score |
| `GET /api/ml/forecast` | Return 7-day or 14-day syndrome forecast |
| `POST /api/rag/query` | Query the public health knowledge base |
| `POST /api/rag/reindex` | Rebuild the vector index |
| `GET /api/rag/status` | Return RAG provider and model status |
| `POST /api/insights/generate` | Generate explainable anomaly insight |
| `POST /api/reports/generate` | Generate and store a brief for the highest-scoring anomaly |

## AWS deployment

The [EC2 deployment guide](EC2.md) covers the standalone stack. The shared demo adds a [gateway configuration](https://github.com/RahulJung/HL7-Intelligence-Pipeline/blob/49f55b0/deploy/gateway.conf) in front of the application. Nginx on port 8081 forwards requests to the frontend on loopback port 3000. The frontend serves the static site and forwards `/service/` requests to FastAPI. SQLite and Chroma data persist under `./data`.

| Public operation | Gateway policy |
|---|---|
| Read dashboard data, stored results, or forecasts | GET requests are allowed. |
| Validate an HL7 sample | POST with a request body up to 16 KiB. |
| Ask a retrieval question | POST with a request body up to 4 KiB. |
| Generate an explanation or brief | POST with a request body up to 1 KiB. |
| Regenerate data, rerun detection, or rebuild the index | POST requests are blocked on the public demo. Run these locally. |

Retrieval, explanation, and report requests share a per-IP limit of 10 requests per minute with a burst allowance of three. If a request is rate-limited, wait before retrying. The [public health check](http://18.222.197.233:8081/service/health) verifies API availability independently of generation requests.

## Future Work and Research Directions

Future research will explore how the platform can exchange standardized healthcare data, detect emerging signals, and help analysts evaluate the evidence behind each alert.

| Research area | Planned improvements |
|---|---|
| Healthcare interoperability | Extend HL7 processing to support Fast Healthcare Interoperability Resources (FHIR) and test data exchange using synthetic encounters. |
| Advanced anomaly detection | Compare ensemble and deep learning methods with the current models using detection time and false alert rates. |
| Predictive analytics | Evaluate time-series forecasting models and measure forecast error and interval coverage at 7 and 14 days. |
| Research validation | Publish reproducible benchmarks using synthetic scenarios and, after a privacy and governance review, publicly available de-identified surveillance datasets. |
| Explainable AI | Add feature attribution and study how cited source excerpts affect analysts’ interpretations of flagged signals. |
| Real-time surveillance | Explore streaming ingestion and measure how quickly the platform detects anomalies as new records arrive. |
| Responsible AI | Evaluate fairness across population groups, document human review steps, and strengthen privacy safeguards, access controls, and transport encryption. |
| Cloud scalability | Evaluate distributed processing, automated deployment, and cloud monitoring as data volume and concurrent usage increase. |

## Related research and development

These projects explore complementary stages of public health surveillance. Each runs independently. The links describe research topics and do not imply a shared data feed.

| Companion project | What to explore |
|---|---|
| [HL7 Intelligence Pipeline](https://github.com/RahulJung/HL7-Intelligence-Pipeline) | Validate synthetic HL7 messages and trace failed submissions before interpreting facility counts. |
| [Public Syndromic Surveillance Platform](https://github.com/RahulJung/Public-Health-Analytics-and-Early-Warning-Platform) | Compare state-level emergency department trends using public CDC aggregates and synthetic examples. |

## References and license

- [Technical white paper (PDF)](docs/AI_Assisted_Public_Health_Surveillance_Platform_Whitepaper.pdf) and [Markdown edition](docs/technical_whitepaper.md)
- [Simulation engine](backend/app/services/synthetic_data.py), [detection and forecast code](backend/app/services/ml.py), and [retrieval service](backend/app/services/rag.py)
- [API routes](backend/app/api/routes.py) and [HL7 regression tests](frontend/tests/hl7.test.mjs)

Rahul Chauhan developed this independent research project. Copyright © 2026 Rahul Chauhan. Distributed under the [MIT License](LICENSE).
