# BioVis · Chronic disease and social vulnerability

CDC PLACES (2025 release), CDC/ATSDR SVI (2022) and Census boundaries. Course project for Information Visualization (Team 15: Pratyush Chatterjee, Nouf Aljomiha, Xinyu Liu; professor Claudio Silva).
All questions ask about association, not cause. National views use counties, except that Q6 screens all US tracts and summarises them by county on its US map; individual tracts are mapped for NYC in Q2 and Q6, and for the whole US on the Overview map.

## Milestone 4 — final dashboard and written report

**Live site:** [biovisteam.github.io/BioVis](https://biovisteam.github.io/BioVis/)

**Written report:** [docs/milestones/m4/REPORT.md](docs/milestones/m4/REPORT.md) (introduction, each question with its visualization and answer, what changed since Milestone 3, contributions and AI use).

**Run locally** (Node.js 18 or newer, 20 LTS recommended, https://nodejs.org):

```
cd app
npm install
npm run dev        # opens http://localhost:5173
npm test
npm run build
```

Start on Home, then scroll or use the menu: Overview (county map explorer), Q1 to Q6, Data & Methods, AI use. Every chart is D3 v7, in [`d3-visualisations/`](d3-visualisations/). Third-party interface components are listed in [`app/THIRD_PARTY.md`](app/THIRD_PARTY.md).

**Scope:** the five conditions are used in every question; Q5 also includes asthma. Q6 selects across US tracts; its map summarises them by county and draws NYC tracts individually. The Overview map draws tract outlines nationally when zoomed in. Locally those national outlines need `scripts/build_tract_geo.py`; the live site builds them on deploy.

**Earlier milestones are kept unchanged:** Milestone 3 on the `milestone-3` branch (code), the `m3-main` tag (`main` before Milestone 4) and [docs/milestones/m3/](docs/milestones/m3/) (write-up); Milestone 2 on the `milestone-2` branch and the `m2-submission` tag.

## Milestone 3 — interactive dashboard (React + D3)

**Live site:** [biovisteam.github.io/BioVis](https://biovisteam.github.io/BioVis/)


The dashboard is in [`app/`](app/). Every chart is D3 v7; React handles layout, tabs and shared state. Tabs: Overview (county map explorer), Q1 to Q6, Data & Methods, and AI use.

**Requirements:** Node.js 18 or newer (20 LTS recommended), https://nodejs.org

```
cd app
npm install
npm run dev        # opens http://localhost:5173
npm test           # data and Q6 checks against the repo tables and plan.md
npm run build      # production build in app/dist/
```

The data the app needs is already in `app/public/data/`. To rebuild it, see [`scripts/build_web_data.py`](scripts/build_web_data.py); it reads two large national files in `data/raw_local/`, which is git-ignored (too large for GitHub).

**Data sources (with access):**
- CDC PLACES county: [data.cdc.gov/d/i46a-9kgh](https://data.cdc.gov/d/i46a-9kgh)
- CDC PLACES census tract: [data.cdc.gov/d/yjkw-uj5s](https://data.cdc.gov/d/yjkw-uj5s)
- CDC/ATSDR SVI 2022: [SVI data download](https://www.atsdr.cdc.gov/place-health/php/svi/svi-data-documentation-download.html)
- Census 2023 cartographic boundaries: [cartographic boundary files](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html)

**Scope:** five conditions everywhere (diabetes, coronary heart disease, high blood pressure, obesity, COPD). County values are age-adjusted; NYC tract values are crude. Q6 selects across US tracts, and its map summarises them by county; NYC tracts are drawn individually. National tract geometry is planned for Milestone 4.

**Where to look:** [Data & Methods](app/src/tabs/Methods.jsx) (sources, rules, PLACES–SVI overlap).

**Milestone record:** Milestone 2 is kept unchanged on the `milestone-2` branch and the tag `m2-submission`. Its PDF and feedback are in [`docs/milestones/m2/`](docs/milestones/m2/).

## AI Use Statement

Xinyu Liu: I used OpenAI ChatGPT (GPT-6.2 Sol) and Codex
(GPT-6.2 Sol) to assist with D3 implementation,
interaction design, debugging, and language revision
for Q3 and Q4, focusing on the following tasks:

* **Dynamic y-axis scaling (Q3):** ChatGPT helped modify the scatterplot's y-axis to automatically determine its lower and upper bounds, with additional padding. 

* **NYC county labels (Q3):** ChatGPT assisted in implementing labels for NYC's five counties (BX, BK, MN, QN, SI). The labels were placed outside the plotting area on the right and connected to their corresponding diamonds using horizontal lines. When labels were too close together, their horizontal positions were adjusted to reduce overlap while preserving their original vertical coordinates.

* **Heatmap interaction (Q4):** ChatGPT helped implement a thicker selection outline when a heatmap cell was clicked and synchronize the selected SVI theme and disease with the Q3 scatterplot. The implementation referred to the Observable Forum discussion [*How to update an Observable Input programmatically in notebook 2.0?*](https://talk.observablehq.com/t/how-to-update-an-observable-input-programmatically-in-notebook-2-0/10841), particularly its approach to separating input controls from reactive values and triggering input events programmatically.

* **Dashboard integration and writing:** Codex assisted in adapting the Observable D3 visualizations into the team's React dashboard. ChatGPT also helped review the grammar but did not draft the Q3/Q4 write-up.

**Division of Work (Human vs. AI):**
I wrote the core D3 code except for the adaptive horizontal label positioning for Q3 and made all the high-level decisions on my own, for example, the analytical approach, visualization design, and interaction requirements for both Q3 and Q4, while AI assisted with technical implementation for Q4, debugging, and language revision as described above. The visual restyling of Q3 and Q4 in Milestone 4 was completed by Pratyush Chatterjee.

**Milestone 5 (added December 9, 2026, after the summary PDF was submitted):** I used Anthropic Claude Code (Claude Opus 5.5) to carry out the Milestone 5 changes that I decided on in response to the Milestone 4 feedback, and to prepare the final summary, focusing on the following tasks:

* **Dashboard changes:** Following my instructions, Claude Code edited the React components and styles: the sticky question step bar, the order of the next-page tiles, the new Key findings page, the expanded "What it shows" lists, the "Built by" line on each question page, a single "Adjust" strip for the controls with fewer boxes around the results, and fonts bundled with the site. It drafted the text of the Key findings page and the "What it shows" lists and computed the new numbers in them from the dashboard data (`app/public/data`).
* **Deployment:** Claude Code fixed the GitHub Pages build after the Census website refused the 2023 Iowa tract file; the build now uses the 2022 file for that state.
* **Final summary:** Claude Code drafted the Milestone 5 summary (`docs/milestones/m5/REPORT.md` and its PDF), took the dashboard screenshots in it, and revised the text where I asked for changes.
* **Repository work:** Claude Code made the file edits, commits and pushes to GitHub for me, which is why those commits list Claude Opus 5.5 as a co-author. It also copied Nouf's revised AI statement into the README and the AI use page, and published a separate preview copy of the dashboard for review.

**Division of Work (Human vs. AI), Milestone 5:**

* **Project direction:** All high-level decisions were my own, including which Milestone 4 feedback to address, how each change should look and behave, and what the final summary should cover. I told Claude Code what to modify; it carried out the changes in the code and the text.
* **Implementation:** The Milestone 5 code changes, the deployment fix and the repository operations listed above were carried out by Claude Code.
* **Review:** I reviewed all of Claude Code's changes to the dashboard and the final summary together with my teammates before submitting them.

Nouf Aljomiha: I used Anthropic Claude (Claude Opus 5.5) to assist with D3 implementation, React integration, debugging, and writing for Q5, focusing on the following tasks:

* **Dashboard integration (Q5):** Claude assisted in converting the Observable visualization into the team's React component (`TractScatter.jsx`), keeping the dashboard's shared hover and click-to-pin behavior, adding top-10% reference lines, and coloring points by borough. It also helped debug why the chart did not render, including the props passed from `Q5.jsx` and the CSV file path.

* **Writing:** Claude helped edit parts of the Milestone 3 write-up.

**Division of Work (Human vs. AI):**
I made the high-level decisions including the research question, the data transformation (estimated affected adults = crude prevalence ÷ 100 × adults 18+), the visualization design, and the interaction requirements (choosing a condition and comparing boroughs). Claude assisted with adapting the D3 and React code, debugging the dashboard integration, and revising text as described above. I reviewed, tested, and edited all AI-assisted code and text before adding it to the project.

Pratyush:

- Coding Assistance & Debugging: Claude Haiku 5.5 and Claude Sonnet 5.5 (via Claude Code) were used as collaborative coding partners to debug, troubleshoot, and refine the React components, state management, D3 chart modules, and calculation scripts.
- Deployment & Operations: The GitHub Actions workflow, GitHub Pages settings, and build scripts were set up and handled entirely by AI.
- Design Guidance: A third-party design guide (the "taste" frontend skill) was referenced for design tokens, typography, and spacing rules (used strictly as manual guidance; no scripts or assets were copied).

**Division of Work (Human vs. AI)**

- Application & D3 Code: I wrote the core code myself, utilizing AI to assist with debugging, refactoring, and refining implementation details.
- Writing & Documentation: All page text, question introductions, "how to read it" sections, caveats, documentation (plan.md, handoff-biovis.md), and content were written entirely by me without AI drafting.
- Deployment & Operations: Handled by AI (GitHub Actions, build setup, and deployment configurations).
- Project Direction & Quality Assurance: All high-level decisions were my own, including choosing questions, units, and conditions; setting scope rules (five conditions, NYC-only tract analysis, 500-adult rule); verifying numbers against source tables; reviewing screenshots; running tests; and overseeing final design and product direction.

## Milestone 2 — Q1/Q2

National county variation (Q1) and NYC within-county variation (Q2): processed tables, matplotlib sketches, reproduction steps and checks:
[Q1/Q2 documentation](docs/README_q1_q2.md). Everything runs from the files in this repo (`pip install -r requirements_q1_q2.txt`).

## Milestone 2 — Q3/Q4

County SVI/disease transformations, executed notebook, static data tables, sources, validation and AI disclosure: [Q3/Q4 documentation](docs/README_q3_q4.md).

Open [the executed transformation notebook](notebooks/q3_q4_transformation.ipynb) in [Google Colab](https://colab.research.google.com/github/BioVisTeam/BioVis/blob/main/notebooks/q3_q4_transformation.ipynb).

## Milestone 2 — Q5/Q6

Tract-level views from PLACES 2025 and SVI 2022. Q5 asks whether the NYC tracts with the highest prevalence also have the most affected residents. Q6 asks how the set of places for closer review across the US changes with the criterion (prevalence, affected population, social vulnerability) and the threshold. Initial data tables, sources, validation and AI disclosure: [Q5/Q6 documentation](docs/README_q5_q6.md).

Open [the transformation notebook](notebooks/Question5&6(Transformation&EDA)_.ipynb) in [Google Colab](https://colab.research.google.com/github/BioVisTeam/BioVis/blob/main/notebooks/Question5%266(Transformation%26EDA)_.ipynb).
