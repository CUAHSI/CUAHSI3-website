261212 | task/open-water-support | start | by: Jordan Read; Open Water: a Support CUAHSI link beside search on desktop (his answer to PR 197 question 1)
261212 | task/open-water-support | note | merged: PR 197 (Open Water step 1), 13 December 2026 (12 December, local time)
261212 | task/open-water-support | note | Jordan, 12 December 2026: keep Support beside search on desktop; the answer came as 197 merged, so it gets its own PR
261212 | task/open-water-support | defect | with Support beside search, the header overflowed at 1080 to 1159px (search past the edge); the phone menu now starts below 1160px; caught: self-check
261212 | task/open-water-support | defect | the Support link marked the current page by colour only, the same colour as hover, and the 1160px cut-off left no spare width; added aria-current, the pill's pool colour for the current page, label and address from footerLinks, cut-off moved to 1200px (40px spare); caught: reviewer
261212 | task/open-water-support | pr | opened CUAHSI/CUAHSI3-website#198
