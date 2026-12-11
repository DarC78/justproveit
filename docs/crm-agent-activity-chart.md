# CRM activity chart

The Agent Report shows a five-minute histogram below the detailed table for the inclusive Date begin to Date end range, using the loaded agent filter (one agent or all agents). Every date appears separately in a continuous midnight-to-midnight timeline in Europe/Bucharest. An ordinary day has 288 five-minute intervals; daylight-saving days have 276 or 300. Bins carry a local date and unique UTC start. Successful explicitly mapped server actions with recent interaction or confirmed updates and authenticated persisted simulations count as events; browser presence, failed or replayed actions, support-account activity and simulation request duplicates are excluded. Empty intervals remain visible with no coloured bar. Day dividers and date labels show all selected days; completely empty days are labelled No activity. Bars use the available interval width without a one-pixel minimum that would overlap neighbours. Longer ranges scroll horizontally to keep day labels readable. Hover or keyboard focus shows the interval count. Historical coverage follows the existing telemetry coverage; unavailable metrics are labelled unavailable.

Recent-interaction attribution is observational: requests occurring within two seconds of input can include a coincident refresh. Counts are recorded requests, not a claim of one unique physical action per event.

Agent time is stacked below CRM activity: talking red, clerical yellow, pause black, CRM events blue. One duration unit is one elapsed minute (partial minutes are fractional); one blue unit is one CRM event. Intervals split at five-minute boundaries and clip to the selected date range and now, including overnight hours. Duplicate overlaps within an agent/state count once; selected agents add together within each dated interval; dates are never overlaid. Each day uses its own Romanian daylight-saving offset. The heading, event total and accessible chart description display the loaded start/end range; editing filters does not relabel previously loaded data before Filter completes. CRM activity remains visible even during talking, clerical or pause. The legend and hover/focus description identify each series and unit.

## Fixed-pixel stack (11 December 2026)

The stack starts at the bottom with logged red (5 CSS px when at least one
selected agent has 150 seconds of unioned Mediatel login in the five-minute slot),
then green talking, yellow clerical, black pause (5 CSS px per elapsed minute),
then blue CRM actions (1 CSS px each). The red marker stays 5 px regardless of how
many selected agents qualify. Per-agent sub-threshold logins never combine into a
qualifying marker. Durations/actions remain additive across selected agents.

SVG width and height are explicit CSS pixels, with horizontal scrolling rather
than responsive scaling. Plot height grows with the tallest stack; a large CRM
spike cannot shrink the time segments. Fractional minutes retain fractional-pixel
heights. Axis labels describe pixels; the legend and hover/focus text describe the
separate units. The existing loaded date range, Romanian DST bins, filters and
eligibility policy are retained. Backend bins add loggedMinutes and
loggedAgentCount; absent login fields do not imply a qualifying login.
