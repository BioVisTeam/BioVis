# New York University

# Mapping Chronic Disease and Social Vulnerability across US Counties

# 

# Milestone \#4 Writeup

Professor [Claudio Silva](mailto:cs3026@nyu.edu)

Pratyush Chatterjee & Nouf Aljomiha & Xinyu Liu   
November 30, 2026

**Introduction:**   
Chronic diseases like cancer, diabetes and heart disease are the leading causes of death and disability within the US. According to the CDC 60% of young adults have at least one condition and that goes up to 75% for adults over 35\. Our project aims to look at how chronic disease and social vulnerability vary across the US, from the county level down to the individual census tracts. We used the CDC PLACES 2025 county and tract datasets for estimates of five conditions (diabetes, coronary heart disease, high blood pressure, obesity, and COPD), in combination with the CDC/ATSDR SVI. The questions each address a varying level of concern. The questions move from national county patterns to a case study inside the NYC boroughs, testing how prevalence varies within them and how it relates to social vulnerability. Together these views can help in showing where chronic disease is concentrated and the polarizing differences between tracts that can inform public health planning.

**Q1: How does prevalence vary across US counties?**   
**Visualization:**   
![image5.png][image1]

Q1 is a county choropleth map showcasing the prevalence for the selected conditions. Buttons across the top allow the user to switch between different prevalence classes (diabetes, coronary heart disease, high blood pressure, obesity, and COPD). Counties are shaded by class breaks, shown in the legend at the bottom left. Next to  the map, a histogram shows the distribution of the county values, so the user can see where a county falls relative to the rest of the country. Hovering over a county shows its values in the side card, and a pin feature allows the user to highlight counties while they analyze. We used age-adjusted rates so that older and younger populations can be compared fairly. It varies widely. For diabetes, the middle 80% of counties range from 8.7% to 14.2% (median 10.7%), and Oglala Lakota County, SD, has the highest value of the counties that have estimates for diabetes (23.8%).

**Q2: What does a county average hide inside NYC?**   
**Visualization:**   
![image2.png][image2]

	Q2 zooms into NYC and compares the tract-level crude prevalence against the county/borough average. A tract choropleth shows the prevalence of tracts with 500 or more adults in shades based on prevalence %. To the right, a strip plot shows every tract within each borough with an orange marker for its county level value. Hover and click to pin works the same way as in Q1, and selected conditions can carry between views. The shared scale makes it easy to compare across the five boroughs. This visualisation shows that a single county number hides a lot of variation and that within one borough certain tracts can sit far above or below their respective county value. 

**Q3: How is prevalence associated with overall social vulnerability, and how does NYC compare?**   
**Visualization:** 

![Picture 6][image3]  
*Figure Q3.1. Overall SVI vs. diabetes prevalence (national Spearman ρ \= 0.7514).*

![Picture 7][image4]  
*Figure Q3.2. Overall SVI vs. CHD prevalence (ρ \= 0.6188).*

![Picture 8][image5]  
*Figure Q3.3. Overall SVI vs. high blood pressure prevalence (ρ \= 0.6000).*

![Picture 9][image6]  
*Figure Q3.4. Overall SVI vs. obesity prevalence (ρ \= 0.3408).*

![Picture 10][image7]  
*Figure Q3.5. Overall SVI vs. COPD prevalence (ρ \= 0.4964).*

Q3 plots overall SVI percentile (0–1) against age-adjusted disease prevalence (%) for 2,956 US counties. Gray circles represent counties, while red diamonds identify NYC’s five counties. Users can switch among five diseases and inspect individual counties. The national Spearman correlation is shown for each disease and remains unchanged when counties are highlighted (Figures Q3.1–Q3.5).

All five plots show a positive association, but with different strengths. Diabetes has the clearest upward trend and wider spread at high SVI (Figure Q3.1, ρ \= 0.7514). CHD (Figure Q3.2, ρ \= 0.6188) and high BP (Figure Q3.3, ρ \= 0.6000) also increase. COPD is more diffuse (Figure Q3.5, ρ \= 0.4964), while obesity forms a broad, relatively flat cloud (Figure Q3.4, ρ \= 0.3408).

Among NYC counties, the Bronx has the highest prevalence and Manhattan the lowest in all five views. Yet their positions do not always follow the national pattern: Manhattan’s obesity estimate and several NYC COPD estimates are below many counties with similar SVI (Figures Q3.4–Q3.5). These are associations, not causal effects, because prevalence is modeled and PLACES and SVI share some inputs.

Interactive visualization: [BioVis website (Questions → Q3)](https://biovisteam.github.io/BioVis/)

**Q4: Which SVI themes show the strongest associations?**  
**Visualization:** 

![Picture 11][image8]  
*Figure Q4.1. The 4 × 5 SVI theme–disease correlation heatmap; the socioeconomic status–diabetes cell is selected.*

![Picture 12][image9]  
*Figure Q4.2. Linked scatterplot: socioeconomic status vs. diabetes (ρ \= 0.7859).*

![Picture 13][image10]  
*Figure Q4.3. Linked scatterplot: racial and ethnic minority status vs. diabetes (ρ \= 0.5081).*

![Picture 14][image11]  
*Figure Q4.4. Linked scatterplot: racial and ethnic minority status vs. COPD (ρ \= −0.0164).*

Q4 compares four SVI themes and five diseases in a 4 × 5 heatmap (Figure Q4.1). Rows represent themes, columns represent diseases, and each cell shows a national Spearman correlation as a four-decimal number and color on a fixed −1 to \+1 scale. Clicking a cell updates the linked county scatterplot; Figures Q4.2–Q4.4 show examples from the 2,956 unweighted county observations used per pair.

Socioeconomic status has the strongest positive association for every disease (ρ \= 0.3753–0.7859), followed by generally weaker household characteristics. Racial and ethnic minority status varies much more: its correlation is 0.5081 for diabetes, 0.0691 for obesity, and −0.0164 for COPD. Housing type and transportation is modestly positive throughout. The only negative coefficient is near zero and therefore appears nearly neutral in the heatmap.

The linked plots show why these values differ. Socioeconomic status versus diabetes forms a clear rising, widening band (Figure Q4.2); racial and ethnic minority status versus diabetes rises more diffusely (Figure Q4.3); and the same theme versus COPD has little monotonic trend (Figure Q4.4). Because some PLACES model inputs overlap with SVI indicators, these correlations do not establish causation.

Interactive visualization: [BioVis website (Questions → Q4)](https://biovisteam.github.io/BioVis/)

**Q5: Do census tracts with the highest disease prevalence also have the largest estimated numbers of affected residents?**   
**Visualization:** 

![image3.png][image12]

Q5 is a scatterplot of the NYC census tracts, colored by borough. Prevalence % and Estimated number of affected adults are used to showcase this visualization. One condition dropdown controls the chart, the summary and the quadrant counts together, which are computed from the same tracts and cutoffs. It switches between the five conditions and asthma; the “All” option was removed because the same person can be counted under more than one condition. Borough checkboxes below act as a legend and let the user select which boroughs to compare.  Hovering over a point shows the tract ID, borough, prevalence, and estimated count. Dashed lines mark the top 10% of each axis which splits the plot into four groups: high rate and many people, high rate but few people, many people at a moderate rate, and neither. Not always. Among the 2,210 NYC tracts with 500 or more adults, 129 are in the top 10% for rate but not for number of affected adults, and 97 are in the top 10% for both (Diabetes).

**Q6: How does the selection of potentially high-priority communities change with the criterion (prevalence, affected population, social vulnerability), and how sensitive is it to thresholds?**   
Visualization:   
![image4.png][image13]

Q6 is a dashboard of filters, summary tiles, a bar chart, and a map that shows how the list of high priority communities change based on thresholds. A condition dropdown lets the user pick the disease, and a Top k% slider sets the threshold. The “Criteria met” option lets the user decide whether a tract qualifies by meeting the criteria (any one, at least two, or all three criteria), prevalence, estimated affected adults, and SVI. A map scope toggle switches between US counties and NYC tracts. Summary tiles are used to show how many tracts are eligible, selected, excluded, and tracts that lack the SVI data. A bar chart lets the user view how many tracts meet each combination of criteria, and a map shows where the selected tracts are located. The short answer is fixed to the initial example (diabetes, top 10%, at least 2 of 3 criteria), where 5,318 of the 78,615 eligible US tracts are selected and 1,191 meet all three; the current cut-offs, tiles and bars update with the controls. The tiles and bar chart are labeled “US tracts”, and the NYC map shows its own selected and eligible counts next to it, using the same national cut-offs. This visualization shows that the high-priority list changes with criteria and threshold, and that any public health priority list heavily depends on the choices made. 

**What has changed since Milestone \#3:**

* Q5: one condition now drives the chart, summary, quadrant counts and hover card. “All conditions” was removed.
* Q6: the short answer stays fixed to the initial example, and the cut-offs are labeled “Current”.
* Q6 map scope: the tiles and overlap chart are labeled “US tracts”, and the NYC selected and eligible counts appear next to the NYC map. The README opening sentence now separates national tract screening from tract-level mapping in NYC.
* AI use: the AI Use tab and the README now contain the full statement, including the models used.
* Dashboard: a landing page, a guided order through the six questions, page transitions and faster Q1 maps were added. Q3 and Q4 were restyled to match the dark theme; the Q1 to Q4 figures in this report show the Milestone \#3 style.

**Future Work / Dashboard:** 

**React Dashboard:**  
![image1.png][image14]  
	  
	The react dashboard brings all six questions together, with an overview page and a page for each question accessible through the questions tab. There is also a Data and methods tab that shows all the data used to create the visualizations for the dashboard and an AI Use tab with the full AI use statement. 

**Future Work:** 

* Improve accessibility, screen-reader descriptions for each chart and color blind safe palettes throughout.   
* Test performance with all tracts and run usability tests with peers to refine the layout and wording.   
* Q5’s visualization allows selection of any 2+ counties/tracts to compare prevalence. 

References: 

* [https\://observablehq.com/@observablehq/input-select](https://observablehq.com/@observablehq/input-select)   
* [https\://observablehq.com/@observablehq/input-checkbox](https://observablehq.com/@observablehq/input-checkbox)   
* [https\://www\.cdc.gov/chronic-disease/about/index.html](https://www.cdc.gov/chronic-disease/about/index.html) 

Datasets:

*  [https\://www\.atsdr.cdc.gov/place-health/php/svi/svi-data-documentation-download.html](https://www.atsdr.cdc.gov/place-health/php/svi/svi-data-documentation-download.html)   
* [https\://data.cdc.gov/d/yjkw-uj5s](https://data.cdc.gov/d/yjkw-uj5s) \- PLACES tract, GIS-friendly (2025)   
* [https\://data.cdc.gov/d/cwsq-ngmh](https://data.cdc.gov/d/cwsq-ngmh) \- PLACES tract, long format  
*  [https\://data.cdc.gov/d/swc5-untb](https://data.cdc.gov/d/swc5-untb) \- PLACES county, long format   
* [https\://data.cdc.gov/d/i46a-9kgh](https://data.cdc.gov/d/i46a-9kgh) \- PLACES county, GIS-friendly   
* [https\://www\.atsdr.cdc.gov/place-health/php/svi/svi-data-documentation-download.html](https://www.atsdr.cdc.gov/place-health/php/svi/svi-data-documentation-download.html) \- SVI 2022 download   
* [https\://www\.cdc.gov/places/methodology/index.html](https://www.cdc.gov/places/methodology/index.html) \- PLACES methodology   
* [https\://www\.cdc.gov/places/current-release-notes/index.html](https://www.cdc.gov/places/current-release-notes/index.html) \- PLACES release notes   
* [https\://www\.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html](https://www.census.gov/geographies/mapping-files/time-series/geo/tiger-line-file.html) \- country shape files for geographical maps, TIGER/line data from census.gov 


  
Milestone 3: Q3-4 Visualization: [https\://observablehq.com/@xinyu-liu3/milestone-3-q3-4-d3-visualization](https://observablehq.com/@xinyu-liu3/milestone-3-q3-4-d3-visualization)  
Milestone 3: Q5 Visualization: [https\://observablehq.com/@nouf-aljomiha/milestone-3-q5-visualization](https://observablehq.com/@nouf-aljomiha/milestone-3-q5-visualization) 

Github: [https\://github.com/BioVisTeam/BioVis](https://github.com/BioVisTeam/BioVis)  
Live site: [biovisteam.github.io/BioVis](https://biovisteam.github.io/BioVis/)  

**Division of responsibilities/contributions:**

* Pratyush Chatterjee: Q1 and Q2.
* Xinyu Liu: Q3 and Q4.
* Nouf Aljomiha: Q5 and Q6.
* All three members collaborated on the design and everything else.

AI Use Statement:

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

Nouf: Claude Opus 5.5 assisted with converting TractScatter the D3 code to a React component and debugging its dashboard integration. All output was reviewed and edited by the author. 

Pratyush: Bullet Coding Assistance & Debugging: Claude Haiku 5.5 and Claude Sonnet 5.5 (via Claude Code) were used as collaborative coding partners to debug, troubleshoot, and refine the React components, state management, D3 chart modules, and calculation scripts.

Bullet Deployment & Operations: The GitHub Actions workflow, GitHub Pages settings, and build scripts were set up and handled entirely by AI.

Bullet Design Guidance: A third-party design guide (the "taste" frontend skill) was referenced for design tokens, typography, and spacing rules (used strictly as manual guidance; no scripts or assets were copied).

Division of Work (Human vs. AI)

Bullet Application & D3 Code: I wrote the core code myself, utilizing AI to assist with debugging, refactoring, and refining implementation details.

Bullet Writing & Documentation: All page text, question introductions, "how to read it" sections, caveats, documentation (plan.md, handoff-biovis.md), and content were written entirely by me without AI drafting.

Bullet Deployment & Operations: Handled by AI (GitHub Actions, build setup, and deployment configurations).

Bullet Project Direction & Quality Assurance: All high-level decisions were my own, including choosing questions, units, and conditions; setting scope rules (five conditions, NYC-only tract analysis, 500-adult rule); verifying numbers against source tables; reviewing screenshots; running tests; and overseeing final design and product direction.

[image1]: images/image1.png

[image2]: images/image2.png

[image3]: images/image3.png

[image4]: images/image4.png

[image5]: images/image5.png

[image6]: images/image6.png

[image7]: images/image7.png

[image8]: images/image8.png

[image9]: images/image9.png

[image10]: images/image10.png

[image11]: images/image11.png

[image12]: images/image12.png

[image13]: images/image13.png

[image14]: images/image14.png
