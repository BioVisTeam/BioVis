# Mapping Chronic Disease and Social Vulnerability across US Counties and Census Tracts

## Milestone #5: Final Summary

New York University, Information Visualization. Professor Claudio Silva

Team 15: Pratyush Chatterjee, Nouf Aljomiha, Xinyu Liu

December 2026

**Live dashboard:** [biovisteam.github.io/BioVis](https://biovisteam.github.io/BioVis/) · **GitHub repository:** [github.com/BioVisTeam/BioVis](https://github.com/BioVisTeam/BioVis)

---

## 1. Problem context and statement

Chronic diseases such as diabetes and heart disease are the leading causes of death and disability in the United States. According to a CDC study of 2023 Behavioral Risk Factor Surveillance System (BRFSS) data, 59.5% of adults aged 18–34, 78.4% of adults aged 35–64 and 93.0% of adults aged 65 or older reported at least one of 12 chronic conditions (Watson et al., *Preventing Chronic Disease*, 2025). These diseases are not spread evenly: they cluster in places where people have fewer resources. Public health planning therefore needs to know **where** chronic disease is concentrated, **how it relates to social vulnerability**, and **how much the answer depends on the geographic scale and on the measure used**.

We combine two public CDC datasets:

* **CDC PLACES (2025 release):** model-based estimates of adult prevalence for five conditions (diabetes, coronary heart disease (CHD), high blood pressure, obesity and COPD) for almost all US counties and census tracts (the missing ones are listed in section 2).
* **CDC/ATSDR Social Vulnerability Index (SVI 2022):** a percentile rank (0 to 1) of how socially vulnerable each county and tract is, overall and in four themes: socioeconomic status, household characteristics, racial and ethnic minority status, and housing type and transportation.

The project moves from national county patterns (Q1, Q3, Q4) to a case study inside New York City's five boroughs (Q2, Q5), and ends with a national tract screen that shows how a list of high-priority places depends on the criteria chosen (Q6). The national county views (Q1, Q3, Q4) use age-adjusted prevalence so that places with older and younger populations can be compared. Tract views use crude prevalence, because PLACES publishes only crude values for tracts. The one place counties and tracts meet is Q2, which compares each tract with its county's **crude** value, so like is always compared with like. NYC tracts with fewer than 500 adults are flagged and left out of summary numbers. All findings are descriptive or associational, not causal.

**Problem statement.** Where in the United States is chronic disease concentrated, how strongly does it follow social vulnerability, and how much do those answers change with the geographic scale (county or census tract) and with the measure used (prevalence rate, number of affected adults, or vulnerability)? We answer this with an interactive dashboard that lets a public health analyst move from national county patterns to individual NYC tracts and test how a list of high-priority places depends on the criteria behind it.

## 2. Data and processing pipeline

**Sources.** CDC PLACES 2025 county file (age-adjusted prevalence; records for 3,143 counties and county equivalents, such as Connecticut's planning regions, of which 2,956 have estimates for the five conditions and a matching SVI score) and tract file (crude prevalence, 83,522 US tracts); CDC/ATSDR SVI 2022 for counties and tracts (overall percentile and four themes); and 2023 Census cartographic boundary files for counties (1:20m) and tracts (1:500k). The national PLACES tract file and the SVI tract file are too large to commit to GitHub; they are listed with download links in section 10, and every smaller input is in `data/raw/`.

The pipeline has three stages, and every number in the dashboard can be traced back to a source file through them.

1. **Question tables (Milestone 2).**
   * *Q1/Q2* (`src/build_tables.py`): cleans column names, turns population strings such as "14,369" and confidence-interval strings into numbers, assigns each county a quintile class per condition, selects NYC tracts by the five county FIPS codes, and compares each tract's crude value with its county's crude value. Tracts with fewer than 500 adults (21 in NYC) are flagged.
   * *Q3/Q4* (`src/q3_q4_transform.py` and `notebooks/q3_q4_transformation.ipynb`): joins PLACES counties to SVI counties on the 5-digit FIPS code (3,143 matched; Loving County, TX, is in SVI only), then computes unweighted national Spearman correlations between overall SVI and each of the four themes and each condition, using the 2,956 counties with complete pairs. 63 data checks are recorded in `docs/validation/`.
   * *Q5/Q6* (`notebooks/Question5&6(Transformation&EDA)_.ipynb`): reads the PLACES tract file as text so tract codes keep their leading zeros, derives **estimated affected adults = crude prevalence ÷ 100 × adults 18+**, and left-joins SVI on the 11-digit tract code (83,287 of 83,522 tracts have an SVI score; SVI's −999 code is treated as missing).
2. **Dashboard data (Milestone 3)** (`scripts/build_web_data.py`): merges the county and NYC tables from stage 1 with the national PLACES and SVI tract files (read directly from the raw downloads) into the files the dashboard loads (`county.csv`, `nyc_tracts.csv`, `us_tracts.csv`, `q4_correlations.csv` and the county and NYC tract GeoJSON) and applies one 500-adult rule to every tract view. `scripts/build_tract_geo.py` builds tract outlines for every state for the Overview map.
3. **In the browser.** Selections that depend on user input are computed live in `app/src/lib/`: quintile classes for each map, the Q5 top-10% cut-offs, and the Q6 screen. In Q6 a tract is *eligible* if it has an estimate and at least 500 adults (78,615 of 83,522 for diabetes); the prevalence and affected-adult cut-offs are national top-X% values among eligible tracts, while the SVI cut-off is simply 1 − X on CDC/ATSDR's own national percentile ranking, which was computed over all US tracts, not over our eligible tracts. The three criteria therefore do not select exactly the same number of tracts (for diabetes at the top 10%: 7,992 by prevalence, 7,862 by affected adults and 8,088 by SVI). An eligible tract with no SVI score (179 for diabetes) counts as not meeting the SVI criterion, never as low vulnerability; it can still be selected on the other two criteria and is shown as "SVI not available" otherwise. Every push to `main` re-runs the build, the tests and the deployment through GitHub Actions.

**Missing data.** PLACES 2025 has no estimates for the five selected conditions in Kentucky and Pennsylvania (CDC did not publish estimates based on 2023 BRFSS data for these two states, and all five of our conditions are 2023 measures), so all 120 Kentucky and 67 Pennsylvania counties and their tracts have no value; Loving County, TX, is in SVI but not in the PLACES county file. Maps draw missing places hatched gray, never as zero. The same gap applies to the national tract screen in Q6: all 4,707 tracts without a diabetes estimate are in these two states, and they make up most of the 4,907 excluded tracts (the other 200 have fewer than 500 adults). 93 NYC boundary tracts have no PLACES estimate and are drawn dotted gray.

## 3. Domain questions

1. **Q1.** How does the prevalence of five chronic conditions vary across US counties?
2. **Q2.** What does a county average hide inside NYC?
3. **Q3.** How is prevalence associated with overall social vulnerability, and how does NYC compare?
4. **Q4.** Which SVI themes show the strongest associations with each condition?
5. **Q5.** Do the census tracts with the highest prevalence also have the largest estimated numbers of affected adults?
6. **Q6.** How does the selection of potentially high-priority communities change with the criterion (prevalence, affected adults, social vulnerability), and how sensitive is it to the threshold?

## 4. The dashboard

All six questions are answered in one interactive React and D3 dashboard. It opens on a landing page, followed by an **Overview map** (a county map of the whole US that can be filtered by SVI and state, brushed by value, and zoomed down to tract outlines), one page per question, a **Key findings** page, **Data & Methods**, and **AI use**. Every question page has the same layout: the question, who built it, a short answer, the charts, a "What it shows" list, and folds for "How to read it" and "Caveats". Controls on every page sit in one tinted "Adjust" strip, so they are clearly separate from the results. Hovering any county or tract shows its values, and clicking pins it. A sticky step bar links the six questions and the Key findings page.

![Overview map](images/overview.jpg)
*Figure 1. Overview map: every US county coloured by diabetes prevalence, with filters, a histogram and tract outlines when zoomed in.*

## 5. Questions and results

### Q1. How does prevalence vary across US counties?

![Q1](images/q1.jpg)
*Figure Q1. County choropleth of age-adjusted diabetes with its distribution histogram, and small multiples of all five conditions.*

**Visualization.** A large county choropleth shows the selected condition in five quintile classes, with a histogram of all county values next to it (median dashed, 10th to 90th percentile shaded). Below it, five small maps show every condition side by side. Each map uses its own quintile breaks, so the same colour means the same relative rank, not the same prevalence, across conditions. Hovering a county on the large map outlines it on all five.

**Answer: it varies widely, and the highest rates cluster in the South.** For every condition the highest county is 2.5 to 4.7 times the lowest. Diabetes ranges from 6.0% to 23.8% (median 10.7%; the middle 80% of counties run from 8.7% to 14.2%), and Oglala Lakota County, SD, has the highest value. Most of the states with the most counties in the top fifth are Southern; Georgia and Mississippi are in the top five for all five conditions. These rankings count top-fifth counties in each state, not the share of a state's counties, so states with many counties (such as Texas) rank higher more easily. This describes rates, not the number of people affected, which also depends on population size.

### Q2. What does a county average hide inside NYC?

![Q2](images/q2.jpg)
*Figure Q2. NYC tract choropleth of crude diabetes prevalence, tracts by borough with each county value marked, and the borough summary table.*

**Visualization.** A tract choropleth of NYC sits next to a strip and box plot of every tract in each borough on one shared y-scale, with an orange diamond marking the county (borough) value. The county value is CDC's own county-level crude estimate, not an average of its tracts. A live table below lists, for each borough, the number of tracts, the county value, the tract range and the share of tracts more than 3 percentage points away from the county value.

**Answer: a lot.** Manhattan's diabetes value is 8.9%, but its tracts run from 1.7% to 28.8%, and 54% of them are more than 3 points away from that value. Brooklyn's tracts run from 2.9% to 30.1% around a county value of 12.0%. Across the 2,210 NYC tracts with at least 500 adults, 36% have a diabetes estimate more than 3 percentage points from their county-level estimate (60% for high blood pressure and obesity). Of the 437 tracts in the highest diabetes class (above 15.1%), 170 are in the Bronx. A single county number hides tracts whose rates are far above or below their borough's value. A high rate alone does not show where need is greatest, which is what Q5 and Q6 examine.

### Q3. How is prevalence associated with overall social vulnerability, and how does NYC compare?

![Q3](images/q3.jpg)
*Figure Q3. Overall SVI percentile against age-adjusted diabetes prevalence for 2,956 US counties; NYC's five counties are orange diamonds.*

**Visualization.** A scatterplot of overall SVI percentile (x) against age-adjusted prevalence (y) for 2,956 US counties, with NYC's five counties as labelled orange diamonds. The user can switch the condition and the SVI measure; the national Spearman correlation is shown above the plot.

**Answer: positively, for every condition, but with different strength.** The association is strongest for diabetes (ρ = 0.75), then CHD (0.62), high blood pressure (0.60) and COPD (0.50), and weakest for obesity (0.34), whose prevalence is more widely spread at every level of SVI. In NYC, the Bronx has both the highest SVI (0.9965) and the highest prevalence of every condition, while Manhattan has the lowest prevalence of every condition. NYC does not always follow the national trend: Manhattan's obesity value and several NYC COPD values are lower than those of many counties with similar SVI; this is a descriptive observation, not a formal outlier test. These are county-level associations and do not necessarily hold for individuals.

### Q4. Which SVI themes show the strongest associations?

![Q4](images/q4.jpg)
*Figure Q4. Heatmap of Spearman correlations between the four SVI themes and five conditions; clicking a cell updates the linked county scatterplot.*

**Visualization.** A 4 × 5 heatmap shows the national Spearman correlation between each SVI theme and each condition on a fixed −1 to +1 diverging scale. Clicking a cell updates the linked scatterplot below it.

**Answer: socioeconomic status, for every condition.** Of the four themes, socioeconomic status shows the strongest bivariate association with every condition (ρ = 0.38 to 0.79, highest for diabetes), and household characteristics is second for every condition (0.33 to 0.56). The racial and ethnic minority status theme shows a positive association with diabetes (0.51) but near-zero correlations with obesity (0.07) and COPD (−0.02). Different dimensions of social vulnerability therefore show different strengths of association with each condition. These are pairwise correlations: the themes are correlated with each other, so they do not show the independent contribution of any one theme.

### Q5. Do the tracts with the highest prevalence also have the most affected adults?

![Q5](images/q5.jpg)
*Figure Q5. NYC tracts by crude diabetes prevalence and estimated affected adults, with dashed top-10% cut-offs on each axis.*

**Visualization.** A scatterplot of NYC tracts with crude prevalence on x and estimated affected adults (crude prevalence ÷ 100 × adults 18+) on y, coloured and shaped by borough. Dashed lines mark the top 10% of each axis, splitting the tracts into four groups. One condition picker (the five conditions, plus current asthma, which is only available in Q5) drives the chart, the quadrant counts and the hover card; borough checkboxes under the chart act as the legend.

**Answer: not always.** Among the 2,210 NYC tracts with 500 or more adults, only 97 are in the top 10% for both diabetes rate and number of affected adults, while 129 are in the top 10% for rate but not for count. High blood pressure shows the gap most clearly: 182 tracts are high-rate but not high-count, against 47 that are both. A rate map and a count map would send attention to different tracts. The cut-offs are 90th percentiles, and tracts that tie at the cut-off are all included, so slightly more than 10% can qualify (226 of 2,210 tracts for diabetes rate).

### Q6. How does the selection of high-priority communities change with the criteria?

![Q6](images/q6.jpg)
*Figure Q6. Q6 controls, the six-number readout, the overlap of the three criteria, and the map of selected tracts per county (diabetes, top 10%, at least 2 of 3).*

**Visualization.** Four controls (condition, top X%, number of criteria that must be met, and map scope) drive a flat readout of six numbers (tracts in file, eligible, selected, excluded, eligible without SVI, and selected share), a bar chart of how many tracts meet each combination of the three criteria, and a map that shows selected tracts per US county or each NYC tract. The county map shows the number of selected tracts, not the share of a county's tracts, so counties with many tracts can show higher counts.

**Answer: a lot; both the criteria and the threshold change the list.** With diabetes and a top-10% threshold, each criterion alone picks about 8,000 of the 78,615 eligible US tracts, but only 1,191 meet all three. Requiring any one, at least two, or all three criteria selects 17,433, 5,318 or 1,191 tracts. The threshold matters too: at "at least two", moving from the top 5% to the top 20% raises the selection from 2,070 to 13,069 tracts. Any list of places for closer review is a choice, and the choice should be stated.

## 6. Key takeaways

* **Chronic disease prevalence varies geographically.** Across the US counties with estimates, the highest-prevalence counties are concentrated in the South, although the leading states differ by condition (for example Arkansas for coronary heart disease, Tennessee and Missouri for COPD) (Q1).
* **Chronic disease is associated with social vulnerability.** Across US counties, more vulnerable places tend to report more of all five conditions, most strongly diabetes (ρ = 0.75) and least strongly obesity (0.34) (Q3).
* **Socioeconomic status shows the strongest association.** Among the four SVI themes, socioeconomic status consistently shows the strongest bivariate association with prevalence; the racial and ethnic minority status theme is associated with diabetes but shows near-zero correlations with obesity and COPD (Q4).
* **Scale changes the picture.** A county-level estimate hides large differences between neighbourhoods: over a third of NYC tracts with at least 500 adults are more than 3 percentage points from their county's diabetes estimate (Q2).
* **Rate and count point to different places.** The tracts with the highest rates are often not the ones with the most affected adults (Q5), so a rate map and a count map point to different tracts, and a rate map alone can miss tracts where many affected adults live.
* **Priority lists are choices.** For diabetes at a top-10% threshold, requiring one, two or all three criteria flags between 17,433 and 1,191 US tracts (Q6). Any list of places for closer review should state its criteria.

**Limits.** The findings are descriptive and associational, not causal. County-level associations do not necessarily reflect relationships at the individual level. PLACES values are model-based estimates, not counted cases, and some of the associations with SVI may partly reflect demographic and socioeconomic inputs that both datasets use. The correlations weight every county equally, not every resident, and do not isolate the independent contribution of each SVI theme. Age-adjusted county prevalence is never compared directly with crude tract prevalence; Q2 uses crude estimates at both levels, and differences in crude tract prevalence may partly reflect age structure. The missing Kentucky and Pennsylvania data, the exclusion of tracts with fewer than 500 adults, and the uncertainty around each estimate (PLACES publishes confidence intervals) can affect the patterns and the threshold-based selections. Finally, PLACES 2025 relies mainly on 2023 BRFSS data, while SVI 2022 is based on 2018–2022 ACS data.

## 7. How the project developed

* **Milestone 2:** the six questions, the processed data tables for each question, and first static sketches (matplotlib maps and strip plots for Q1/Q2; correlation tables for Q3/Q4; tract tables for Q5/Q6).
* **Milestone 3:** D3 prototypes in Observable for Q3/Q4 and Q5, and the first React and D3 dashboard bringing all six questions, an Overview map, Data & Methods and AI use together.
* **Milestone 4:** a landing page, a guided order through the questions, page transitions and faster maps; Q3 and Q4 restyled to the dashboard theme; one condition picker driving all of Q5; a fixed worked example as the Q6 short answer; and a full AI use statement.
* **Milestone 5**, in response to the Milestone 4 feedback:

  * **Division of work:** every question page names who built it, and the Key findings page has a "Who built what" section.
  * **Navigation:** the question step bar is sticky, so it stays visible while scrolling. The four "next page" tiles at the bottom of each page now read in Z order (top-left, top-right, bottom-left, bottom-right) in the order of the questions.
  * **"What it shows":** expanded on every question page into a list of specific, checked findings, always open under the charts.
  * **Key findings page:** a new page that sums up the six questions, the limits and the division of work.
  * **Less clutter:** rounded boxes around the answers, charts, maps, legends and the Q6 summary numbers were removed in favour of whitespace, headings and thin divider lines. Parameter controls on every page sit in one tinted "Adjust" strip so they are clearly separate from the printed results.
  * **Fonts:** the fonts are now bundled with the site instead of being requested from Google Fonts.
  * **AI disclosure:** Nouf's statement was expanded to name the components where AI was used and how the output was reviewed.

## 8. Division of work

As in every milestone, each member was responsible for two questions from start to finish: data processing, analysis, visualizations and the write-up for those questions.

| Member | Contribution |
|---|---|
| **Pratyush Chatterjee** | Q1 and Q2; also led the shared React dashboard (layout, shared state, Overview map) and its deployment, and restyled Q3 and Q4 for the dashboard. |
| **Xinyu Liu** | Q3 and Q4 (county SVI join, Spearman correlations, D3 scatterplot and heatmap); prepared this final summary with Claude Code (see section 9). |
| **Nouf Aljomiha** | Q5 and Q6 (tract transformation and EDA, the tract scatterplot, quadrant counts and the Q6 screen). |

Each member made the analytical and design decisions for their own questions. We consider this division of work equal.

## 9. AI disclosure

### Xinyu Liu

I used OpenAI ChatGPT (GPT-6.2 Sol) and Codex (GPT-6.2 Sol) to assist with D3 implementation, interaction design, debugging, and language revision for Q3 and Q4, focusing on the following tasks:

* **Dynamic y-axis scaling (Q3):** ChatGPT helped modify the scatterplot's y-axis to automatically determine its lower and upper bounds, with additional padding.
* **NYC county labels (Q3):** ChatGPT assisted in implementing labels for NYC's five counties (BX, BK, MN, QN, SI). The labels were placed outside the plotting area on the right and connected to their corresponding diamonds using horizontal lines. When labels were too close together, their horizontal positions were adjusted to reduce overlap while preserving their original vertical coordinates.
* **Heatmap interaction (Q4):** ChatGPT helped implement a thicker selection outline when a heatmap cell was clicked and synchronize the selected SVI theme and disease with the Q3 scatterplot. The implementation referred to the Observable Forum discussion [*How to update an Observable Input programmatically in notebook 2.0?*](https://talk.observablehq.com/t/how-to-update-an-observable-input-programmatically-in-notebook-2-0/10841), particularly its approach to separating input controls from reactive values and triggering input events programmatically.
* **Dashboard integration and writing:** Codex assisted in adapting the Observable D3 visualizations into the team's React dashboard. ChatGPT also helped review the grammar but did not draft the Q3/Q4 write-up.

**Division of Work (Human vs. AI):** I wrote the core D3 code except for the adaptive horizontal label positioning for Q3 and made all the high-level decisions on my own, for example, the analytical approach, visualization design, and interaction requirements for both Q3 and Q4, while AI assisted with technical implementation for Q4, debugging, and language revision as described above. The visual restyling of Q3 and Q4 in Milestone 4 was completed by Pratyush Chatterjee.

**Milestone 5 (added December 9, 2026, after the summary PDF was submitted):** I used Anthropic Claude Code (Claude Opus 5.5) to carry out the Milestone 5 changes that I decided on in response to the Milestone 4 feedback, and to prepare the final summary, focusing on the following tasks:

* **Dashboard changes:** Following my instructions, Claude Code edited the React components and styles: the sticky question step bar, the order of the next-page tiles, the new Key findings page, the expanded "What it shows" lists, the "Built by" line on each question page, a single "Adjust" strip for the controls with fewer boxes around the results, and fonts bundled with the site. It drafted the text of the Key findings page and the "What it shows" lists and computed the new numbers in them from the dashboard data (`app/public/data`).
* **Deployment:** Claude Code fixed the GitHub Pages build after the Census website refused the 2023 Iowa tract file; the build now uses the 2022 file for that state.
* **Final summary:** Claude Code drafted the Milestone 5 summary (`docs/milestones/m5/REPORT.md` and its PDF), took the dashboard screenshots in it, and revised the text where I asked for changes.
* **Repository work:** Claude Code made the file edits, commits and pushes to GitHub for me, which is why those commits list Claude Opus 5.5 as a co-author. It also copied Nouf's revised AI statement into the README and the AI use page, and published a separate preview copy of the dashboard for review.

**Division of Work (Human vs. AI), Milestone 5:**

* **Project direction:** All high-level decisions were my own, including which Milestone 4 feedback to address, how each change should look and behave, and what the final summary should cover. I told Claude Code what to modify; it carried out the changes in the code and the text.
* **Implementation:** The Milestone 5 code changes, the deployment fix and the repository operations listed above were carried out by Claude Code.
* **Review:** I reviewed all of Claude Code's changes to the dashboard and the final summary together with my teammates before submitting them.

### Nouf Aljomiha

I used Anthropic Claude (Claude Opus 5.5) to assist with D3 implementation, React integration, debugging, and writing for Q5, focusing on the following tasks:

* **Dashboard integration (Q5):** Claude assisted in converting the Observable visualization into the team's React component (`TractScatter.jsx`), keeping the dashboard's shared hover and click-to-pin behavior, adding top-10% reference lines, and coloring points by borough. It also helped debug why the chart did not render, including the props passed from `Q5.jsx` and the CSV file path.
* **Writing:** Claude helped edit parts of the Milestone 3 write-up.

**Division of Work (Human vs. AI):** I made the high-level decisions including the research question, the data transformation (estimated affected adults = crude prevalence ÷ 100 × adults 18+), the visualization design, and the interaction requirements (choosing a condition and comparing boroughs). Claude assisted with adapting the D3 and React code, debugging the dashboard integration, and revising text as described above. I reviewed, tested, and edited all AI-assisted code and text before adding it to the project.

### Pratyush Chatterjee

* **Coding Assistance & Debugging:** Claude Haiku 5.5 and Claude Sonnet 5.5 (via Claude Code) were used as collaborative coding partners to debug, troubleshoot, and refine the React components, state management, D3 chart modules, and calculation scripts.
* **Deployment & Operations:** The GitHub Actions workflow, GitHub Pages settings, and build scripts were set up and handled entirely by AI.
* **Design Guidance:** A third-party design guide (the "taste" frontend skill) was referenced for design tokens, typography, and spacing rules (used strictly as manual guidance; no scripts or assets were copied).

**Division of Work (Human vs. AI):**

* **Application & D3 Code:** I wrote the core code myself, utilizing AI to assist with debugging, refactoring, and refining implementation details.
* **Writing & Documentation:** All page text, question introductions, "how to read it" sections, caveats, documentation (plan.md, handoff-biovis.md), and content were written entirely by me without AI drafting.
* **Deployment & Operations:** Handled by AI (GitHub Actions, build setup, and deployment configurations).
* **Project Direction & Quality Assurance:** All high-level decisions were my own, including choosing questions, units, and conditions; setting scope rules (five conditions, NYC-only tract analysis, 500-adult rule); verifying numbers against source tables; reviewing screenshots; running tests; and overseeing final design and product direction.

### Poster

The poster is not finished yet, and no AI has been used for it so far. If we use AI for the poster, we will update this disclosure in the GitHub repository.

## 10. Links

**Dashboard and repository**

* Live dashboard: [biovisteam.github.io/BioVis](https://biovisteam.github.io/BioVis/)
* GitHub repository: [github.com/BioVisTeam/BioVis](https://github.com/BioVisTeam/BioVis) (the README explains how to run the data pipeline and the dashboard)

**Code**

* React dashboard: [`app/`](https://github.com/BioVisTeam/BioVis/tree/main/app) (one page per question in `app/src/tabs/`)
* D3 chart modules: [`d3-visualisations/`](https://github.com/BioVisTeam/BioVis/tree/main/d3-visualisations)
* Data pipeline scripts: [`scripts/`](https://github.com/BioVisTeam/BioVis/tree/main/scripts) and [`src/`](https://github.com/BioVisTeam/BioVis/tree/main/src)
* Notebooks: [`notebooks/`](https://github.com/BioVisTeam/BioVis/tree/main/notebooks) (Q3/Q4 transformation; Q5/Q6 transformation and EDA)
* Milestone 3 Observable notebooks: [Q3–Q4 visualization](https://observablehq.com/@xinyu-liu3/milestone-3-q3-4-d3-visualization), [Q5 visualization](https://observablehq.com/@nouf-aljomiha/milestone-3-q5-visualization)

**Poster:** will be added to the GitHub repository when it is finished.

**Previous milestones:** reports in [`docs/milestones/`](https://github.com/BioVisTeam/BioVis/tree/main/docs/milestones); Milestone 2 on the `milestone-2` branch and `m2-submission` tag; Milestone 3 on the `milestone-3` branch and `m3-main` tag; Milestone 4 is commit `80db768` on `main`, the last commit before the Milestone 5 changes.

**Data sources**

* CDC PLACES 2025, county: [data.cdc.gov/d/swc5-untb](https://data.cdc.gov/d/swc5-untb) (long format), [data.cdc.gov/d/i46a-9kgh](https://data.cdc.gov/d/i46a-9kgh) (GIS-friendly)
* CDC PLACES 2025, tract: [data.cdc.gov/d/cwsq-ngmh](https://data.cdc.gov/d/cwsq-ngmh) (long format), [data.cdc.gov/d/yjkw-uj5s](https://data.cdc.gov/d/yjkw-uj5s) (GIS-friendly)
* CDC/ATSDR SVI 2022, county and tract: [atsdr.cdc.gov SVI data download](https://www.atsdr.cdc.gov/place-health/php/svi/svi-data-documentation-download.html)
* Census cartographic boundary files (counties and tracts): [census.gov TIGER/Line and cartographic boundaries](https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html)
* Not in the repository because of their size: the national PLACES tract file and the SVI 2022 tract file. Download them from the links above to rebuild `app/public/data/` with `scripts/build_web_data.py`.
* PLACES [methodology](https://www.cdc.gov/places/methodology/index.html) and [release notes](https://www.cdc.gov/places/current-release-notes/index.html); CDC [chronic disease overview](https://www.cdc.gov/chronic-disease/about/index.html); Watson KB et al., [Trends in Multiple Chronic Conditions Among US Adults, by Life Stage, BRFSS 2013–2023](https://www.cdc.gov/pcd/issues/2025/24_0539.htm), *Preventing Chronic Disease* 2025;22:240539
