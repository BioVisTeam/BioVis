export default function AiUse() {
  return (
    <article className="prose">
      <h1>AI use</h1>
      <h2>Xinyu Liu</h2>
      <p>I used OpenAI ChatGPT (GPT-6.2 Sol) and Codex (GPT-6.2 Sol) to assist with D3 implementation, interaction design, debugging, and language revision for Q3 and Q4, focusing on the following tasks:</p>
      <ul>
        <li><strong>Dynamic y-axis scaling (Q3):</strong> ChatGPT helped modify the scatterplot's y-axis to automatically determine its lower and upper bounds, with additional padding.</li>
        <li><strong>NYC county labels (Q3):</strong> ChatGPT assisted in implementing labels for NYC's five counties (BX, BK, MN, QN, SI). The labels were placed outside the plotting area on the right and connected to their corresponding diamonds using horizontal lines. When labels were too close together, their horizontal positions were adjusted to reduce overlap while preserving their original vertical coordinates.</li>
        <li><strong>Heatmap interaction (Q4):</strong> ChatGPT helped implement a thicker selection outline when a heatmap cell was clicked and synchronize the selected SVI theme and disease with the Q3 scatterplot. The implementation referred to the Observable Forum discussion <a href="https://talk.observablehq.com/t/how-to-update-an-observable-input-programmatically-in-notebook-2-0/10841"><em>How to update an Observable Input programmatically in notebook 2.0?</em></a>, particularly its approach to separating input controls from reactive values and triggering input events programmatically.</li>
        <li><strong>Dashboard integration and writing:</strong> Codex assisted in adapting the Observable D3 visualizations into the team's React dashboard. ChatGPT also helped review the grammar but did not draft the Q3/Q4 write-up.</li>
      </ul>
      <h3>Division of Work (Human vs. AI)</h3>
      <p>I wrote the core D3 code except for the adaptive horizontal label positioning for Q3 and made all the high-level decisions on my own, for example, the analytical approach, visualization design, and interaction requirements for both Q3 and Q4, while AI assisted with technical implementation for Q4, debugging, and language revision as described above. The visual restyling of Q3 and Q4 in Milestone 4 was completed by Pratyush Chatterjee.</p>
      <h3>Milestone 5 (added December 9, 2026, after the summary PDF was submitted)</h3>
      <p>I used Anthropic Claude Code (Claude Opus 5.5) to carry out the Milestone 5 changes that I decided on in response to the Milestone 4 feedback, and to prepare the final summary, focusing on the following tasks:</p>
      <ul>
        <li><strong>Dashboard changes:</strong> Following my instructions, Claude Code edited the React components and styles: the sticky question step bar, the order of the next-page tiles, the new Key findings page, the expanded "What it shows" lists, the "Built by" line on each question page, a single "Adjust" strip for the controls with fewer boxes around the results, and fonts bundled with the site. It drafted the text of the Key findings page and the "What it shows" lists and computed the new numbers in them from the dashboard data (<code>app/public/data</code>).</li>
        <li><strong>Deployment:</strong> Claude Code fixed the GitHub Pages build after the Census website refused the 2023 Iowa tract file; the build now uses the 2022 file for that state.</li>
        <li><strong>Final summary:</strong> Claude Code drafted the Milestone 5 summary (<code>docs/milestones/m5/REPORT.md</code> and its PDF), took the dashboard screenshots in it, and revised the text where I asked for changes.</li>
        <li><strong>Repository work:</strong> Claude Code made the file edits, commits and pushes to GitHub for me, which is why those commits list Claude Opus 5.5 as a co-author. It also copied Nouf's revised AI statement into the README and the AI use page, and published a separate preview copy of the dashboard for review.</li>
      </ul>
      <h3>Division of Work (Human vs. AI), Milestone 5</h3>
      <ul>
        <li><strong>Project direction:</strong> All high-level decisions were my own, including which Milestone 4 feedback to address, how each change should look and behave, and what the final summary should cover. I told Claude Code what to modify; it carried out the changes in the code and the text.</li>
        <li><strong>Implementation:</strong> The Milestone 5 code changes, the deployment fix and the repository operations listed above were carried out by Claude Code.</li>
        <li><strong>Review:</strong> I reviewed all of Claude Code's changes to the dashboard and the final summary together with my teammates before submitting them.</li>
      </ul>

      <h2>Nouf Aljomiha</h2>
        <p>I used Anthropic Claude (Claude Opus 5.5) to assist with D3 implementation, React integration, debugging, and writing for Q5, focusing on the following tasks:</p>
        <ul>
          <li><strong>Dashboard integration (Q5):</strong> Claude assisted in converting the Observable visualization into the team's React component (<code>TractScatter.jsx</code>), keeping the dashboard's shared hover and click-to-pin behavior, adding top-10% reference lines, and coloring points by borough. It also helped debug why the chart did not render, including the props passed from <code>Q5.jsx</code> and the CSV file path.</li>
          <li><strong>Writing:</strong> Claude helped edit parts of the Milestone 3 write-up.</li>
            </ul>
      <h3>Division of Work (Human vs. AI)</h3>
      <p>I made the high-level decisions including the research question, the data transformation (estimated affected adults = crude prevalence ÷ 100 × adults 18+), the visualization design, and the interaction requirements (choosing a condition and comparing boroughs). Claude assisted with adapting the D3 and React code, debugging the dashboard integration, and revising text as described above. I reviewed, tested, and edited all AI-assisted code and text before adding it to the project.</p>

      <h2>Pratyush Chatterjee</h2>
      <ul>
        <li>Coding Assistance & Debugging: Claude Haiku 5.5 and Claude Sonnet 5.5 (via Claude Code) were used as collaborative coding partners to debug, troubleshoot, and refine the React components, state management, D3 chart modules, and calculation scripts.</li>
        <li>Deployment & Operations: The GitHub Actions workflow, GitHub Pages settings, and build scripts were set up and handled entirely by AI.</li>
        <li>Design Guidance: A third-party design guide (the "taste" frontend skill) was referenced for design tokens, typography, and spacing rules (used strictly as manual guidance; no scripts or assets were copied).</li>
      </ul>
      <h3>Division of Work (Human vs. AI)</h3>
      <ul>
        <li>Application & D3 Code: I wrote the core code myself, utilizing AI to assist with debugging, refactoring, and refining implementation details.</li>
        <li>Writing & Documentation: All page text, question introductions, "how to read it" sections, caveats, documentation (plan.md, handoff-biovis.md), and content were written entirely by me without AI drafting.</li>
        <li>Deployment & Operations: Handled by AI (GitHub Actions, build setup, and deployment configurations).</li>
        <li>Project Direction & Quality Assurance: All high-level decisions were my own, including choosing questions, units, and conditions; setting scope rules (five conditions, NYC-only tract analysis, 500-adult rule); verifying numbers against source tables; reviewing screenshots; running tests; and overseeing final design and product direction.</li>
      </ul>
    </article>
  );
}
