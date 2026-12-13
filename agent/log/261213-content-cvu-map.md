261213 | task/old-hex-colours | pr | opened as org PR 207 on 13 December 2026
261213 | task/error-page | pr | opened as org PR 208 on 13 December 2026
261213 | task/parity-a5-cyberseminars | pr | opened as org PR 209 on 13 December 2026
261213 | task/old-hex-colours | merged | PR 207 merged on 13 December 2026 with no review comments
261213 | task/error-page | merged | PR 208 merged on 13 December 2026; Jordan's comment: "Nice. Solid way to do a 404"
261213 | task/parity-a5-cyberseminars | merged | PR 209 merged on 13 December 2026 with no review comments
261213 | content/cvu-map | start | by: Jordan Read; "For CUAHSI Virtual University, can you use that cool map network graphic that was created for my town hall presentation"; opened as content-only org PR 210 (no log file then); this file starts when the branch gained code
261213 | content/cvu-map | defect | a link in content markdown to a file opens the 404 page: the map's link to its full-size picture, and 22 other content links to files (15 to annual reports, 6 to other PDFs, 1 other picture); NuxtLink routes them inside the app; predates PR 208 (PR 207's preview showed Nuxt's 404); changed: components/content/ProseA.vue (a plain <a> for a path with an extension), footgun 21 and a scenario test; caught: deploy-preview
261213 | content/cvu-map | intervention | by: Jordan Read; "Clicking on the CVU network map yields a 404."; I had checked the link's href and that the file was built, not a click
261213 | content/cvu-map | pr | org PR 210, opened content-only on 13 December 2026, now carries the file-link fix; checks on the final code below
261213 | content/cvu-map | defect | reviewer: my counts of the 23 file links were wrong (15 go to annual reports, not 21; 6 to other PDFs) and mixed images into the pattern's denominator; the footgun said the test fails without the fix before I had run it; AGENTS.md still said footguns 1 to 20; the caption's "1,143 modules" read as distinct modules; caught: reviewer
261213 | content/cvu-map | note | the new scenario test, run against a build without components/content/ProseA.vue: failed at 390 and 1280 (timed out waiting for the file's request); with it: passed
261213 | content/cvu-map | note | checks on the final code: verify.sh --build 0 FAIL 0 WARN, test:e2e 509 passed 1 skipped, visual:compare 60 of 60 the same; reviewer findings in the PR unchanged; asked Jordan in the PR whether the fix is all right, since it was built before his yes (rule 4)
