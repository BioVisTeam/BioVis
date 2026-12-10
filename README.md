# BioVis · Chronic disease and social vulnerability

CDC PLACES (2025 release), CDC/ATSDR SVI (2022) and Census boundaries. Course project for Information Visualization (Team 15: Pratyush Chatterjee, Nouf Aljomiha, Xinyu Liu; professor Claudio Silva).

## Milestone 5 (final)

An interactive dashboard (React + D3 v7) and report on how five chronic conditions (diabetes, coronary heart disease, high blood pressure, obesity, COPD) vary across US counties and census tracts and how they are associated with social vulnerability. All questions ask about association, not cause.

* **Live dashboard:** [biovisteam.github.io/BioVis](https://biovisteam.github.io/BioVis/)
* **Final report:** [REPORT.md](docs/milestones/m5/REPORT.md) and [summary PDF](docs/milestones/m5/Team15.M5.summary.pdf)
* **Poster:** [Team15.M5.poster.pdf](docs/milestones/m5/Team15.M5.poster.pdf)
* **Who did what:** [Division of work](docs/milestones/m5/REPORT.md#8-division-of-work)

Code: the app is in [`app/`](app/), every chart in [`d3-visualisations/`](d3-visualisations/), third-party interface components are listed in [`app/THIRD_PARTY.md`](app/THIRD_PARTY.md).

## Run the entire pipeline

raw data -> processed tables -> web data -> tract outlines -> app. All commands run from the repository root unless a step says otherwise. The processed tables and web data are committed, so to only run the dashboard, go to step 4 (and optionally step 3).

**Requirements:** Python 3 with `pip install -r requirements.txt`; Node.js 18 or newer (20 LTS recommended, https://nodejs.org).

### 0. Data sources

Already in the repository (no download needed):

| File | Source |
|---|---|
| `data/raw/places_2025_county_gis.csv` | CDC PLACES county, GIS-friendly, 2025 release: [data.cdc.gov/d/i46a-9kgh](https://data.cdc.gov/d/i46a-9kgh) |
| `data/raw/places_2025_tract_nyc.csv` | NYC rows of the PLACES tract file (see step 1) |
| `data/raw/svi_2022_us_county.csv` | CDC/ATSDR SVI 2022, United States, counties, CSV: [SVI data download](https://www.atsdr.cdc.gov/place-health/php/svi/svi-data-documentation-download.html) |
| `data/raw/boundaries/cb_2023_us_county_20m.zip`, `cb_2023_36_tract_500k.zip` | [Census cartographic boundary files](https://www.census.gov/geographies/mapping-files/time-series/geo/cartographic-boundary.html), 2023 |

Two large national files are not in the repository. Download them, then create `data/raw_local/` (git-ignored) and save them under exactly these names:

| Save as | Download |
|---|---|
| `data/raw_local/places_tract_2025.csv` | CDC PLACES census tract, GIS-friendly, 2025 release, all states, as CSV: [data.cdc.gov/d/yjkw-uj5s](https://data.cdc.gov/d/yjkw-uj5s) |
| `data/raw_local/svi_2022_tract.csv` | CDC/ATSDR SVI 2022, United States, census tracts, CSV: [SVI data download](https://www.atsdr.cdc.gov/place-health/php/svi/svi-data-documentation-download.html) |

### 1. Processed tables (`data/processed/`)

```
python src/build_tables.py                                # Q1 and Q2 tables
python src/q3_q4_transform.py --root . --no-download      # Q3 and Q4 tables, docs/validation/
```

Optional:

```
python src/extract_nyc_tracts.py data/raw_local/places_tract_2025.csv   # rebuild the NYC extract; run before build_tables.py
python src/make_sketches.py        # figures/ (Milestone 2 sketches)
python src/make_slide_figs.py      # figures/slides/
python src/make_report_tables.py   # docs/sample_tables.md
```

Q5 and Q6 tables come from a notebook, not a script: [Question5&6 notebook](notebooks/Question5&6(Transformation&EDA)_.ipynb) ([open in Colab](https://colab.research.google.com/github/BioVisTeam/BioVis/blob/main/notebooks/Question5%266(Transformation%26EDA)_.ipynb)). Upload the two national files from step 0 to `/content`, renamed to the names the notebook reads (`PLACES__Census_Tract_Data_(GIS_Friendly_Format),_2025_release_20261019.csv` and `SVI_2022_US.csv`). It downloads `q5.csv` and `q6.csv`; put them in `data/processed/` and copy `q5.csv` to `app/public/data/q5.csv`.

### 2. Web data (`app/public/data/`)

Needs the two files in `data/raw_local/` and the tables from step 1.

```
python scripts/build_web_data.py --raw data/raw_local
```

### 3. National tract outlines (`app/public/data/tracts/`)

```
python scripts/build_tract_geo.py --fetch
```

This downloads one Census tract zip per state into `data/raw/boundaries/tracts/` and writes one GeoJSON per state. Without it the app runs, but the Overview map has no national tract outlines. The [deploy workflow](.github/workflows/deploy.yml) runs this step on every push to `main`.

### 4. Run, test and build the app

```
cd app
npm install
npm run dev        # opens http://localhost:5173
npm test           # data checks against the repo tables
npm run build      # production build in app/dist/
```

Further notes per question pair: [Q1/Q2](docs/README_q1_q2.md), [Q3/Q4](docs/README_q3_q4.md), [Q5/Q6](docs/README_q5_q6.md).

## Previous milestones

| Milestone | Documents | Code |
|---|---|---|
| 4, dashboard and written report | [docs/milestones/m4/](docs/milestones/m4/) | tag `m4-submission` |
| 3, first interactive dashboard | [docs/milestones/m3/](docs/milestones/m3/) | tag `m3-main`, branch `milestone-3` |
| 2, data tables and sketches | [docs/milestones/m2/](docs/milestones/m2/), [Q1/Q2](docs/README_q1_q2.md), [Q3/Q4](docs/README_q3_q4.md), [Q5/Q6](docs/README_q5_q6.md) | tag `m2-submission`, branch `milestone-2` |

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
