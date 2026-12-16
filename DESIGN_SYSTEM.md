# Portfolio design system

## Prioritized audit

1. **Access to work.** At 375 px the primary button ended at y=803, leaving secondary actions against the viewport edge. The name occupied two lines and the underlined positioning statement resembled a link. Set the name on one line where it fits, use weight for emphasis and reserve underlines for actions. The button now ends at y=644. At 1440 px it moved from 806 to 630.
2. **Case navigation.** Header padding, story margin and internal padding stacked above cases. The back bar started at y=208 on 320 px. It now lands near 68. Narrow case footers exceeded the grid. Give All work a separate row. Remove closed-panel and inactive-slide links from keyboard traversal.
3. **Project comparison.** Desktop hid the explicit case action. Tablet stranded the third project in a two-column grid. Show the button consistently, use three horizontal rows on tablet and stack on phones. Keep project status adjacent to ownership.
4. **Technical evidence.** Scaling 960-unit diagrams to 720 reduced 12-unit notes to 9 px. Keep native scale or larger, scroll inside the figure, and preserve table columns. Replace the heavy user-story frame with one rule. Stack Given, When and Then labels above narrow text.
5. **Reading order.** The source used sans throughout. Georgia now distinguishes identity, section titles, case titles and headline numbers. The existing sans keeps long product explanations readable.

## Implementation rules

Use site.css for tokens and layout, then content-components.css for evidence. No additional font downloads. Instrument Sans uses 400 for prose, 500 for actions and 600 for emphasis. IBM Plex Mono labels use 13 px at default settings. Body is 16 px with 1.55 leading and a 68ch measure. Use the existing rem scale for headings and clamp display size at 56–96 px.

Use 4 px increments, usually 8 or 16 within groups and 24, 32 or 48 between them. The 12-column canvas stops at 1152 px. Reading panels cap at 55rem. Use 1 px rules and 4 px corners. Keep technical descriptions beside the evidence they qualify.

| CSS boundary | Layout switch |
|---|---|
| 480 px | Inline facts and two-column pillars |
| 640 px | Gutters grow from 16 to 24 px, full navigation and three-part case footer |
| 700 px | Horizontal project previews and three-part method |
| 900 px | Three project columns, four metrics, two-part case introduction and canvas |
| 1024 px | 32 px gutters, 72 px header and five skill columns |

Media queries use literal thresholds because CSS variables cannot supply media conditions. Keep complementary ranges synchronized.

Use ink on warm white, muted text for supporting detail and cobalt for interactions and indexes. Green, amber and red supplement explicit status text. Preserve projected and target labels. Use a 2 px focus ring, 44 px primary targets and reduced-motion styles. Never require hover to enter a case.

## Integration details

At 900–1023 px use three skills columns. At 1024 px use five. A single evidence link spans the grid up to the reading measure. Keep contact prose within 68ch. Use the same accent for keyboard and pointer feedback, with a separate outline on keyboard focus.

Release tables retain semantic columns and local horizontal scrolling. Alternate warm rows guide the eye from scenario to status. Keep the caption within the viewport on phones. Preserve the case panel open and settled states, active screenshot class and focusable case titles when integrating routing changes.
