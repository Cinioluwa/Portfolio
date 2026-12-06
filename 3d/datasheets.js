/* ─────────────────────────────────────────────
   DATASHEETS: the in-depth case studies behind each chip.
   Every key matches a chip id on the board. Edit freely:
   strings are plain text, the page escapes them.

   fields
     part, name, tagline, role, period, status
     links    [{ label, href }]
     summary  2 or 3 sentences, shown in the side panel
     features list of strings
     body     paragraphs for "General description"
     figures  optional [{ src, cap, wide }], paths relative to /3d/
     diagram  { cols: [{ t, items: [] }], cap }
     pins     [[part, function]]
     specs    [[parameter, value]]
     bench    optional { title, intro, head, rows, note }, or a list of them
     theory   optional [{ h, eq, p }]
     notes    [{ h, p }]   application notes
     history  [[when, what]]
───────────────────────────────────────────── */
export const DATASHEETS = {
  echo: {
    part: 'U1',
    name: 'Echo Backend',
    tagline: 'Multi-tenant feedback API for university campuses',
    role: 'Co-founder, founding backend engineer',
    period: 'Oct 2025 to now',
    status: 'Live at echo-ng.com',
    links: [{ label: 'echo-ng.com', href: 'https://echo-ng.com' }],
    summary: 'Echo turns campus complaints into a ranked, trackable queue that student leaders and administrators actually act on. I co-founded it out of the Hult Prize and wrote the backend from the first commit: data model, auth, multi-tenancy, realtime and CI.',
    features: [
      'Organization-scoped multi-tenancy. Every Ping, Wave, comment and Surge belongs to one institution, and the tenant comes from the token, not the request body.',
      'Four-tier access control (User, Representative, Admin, Super Admin) with JWT, Google sign-in and TOTP two-factor.',
      'Claim and verification flow for preseeded Nigerian institutions, plus join policies that decide who gets in.',
      'Anonymous posting with an alias frozen onto each post, so renaming yourself later does not rewrite history.',
      'Status workflow: Pings move from posted to acknowledged to resolved, and Waves go through review, approval and progress, worked from an admin Follow Up queue.',
      'Realtime updates over Socket.IO, fanned out across server instances through Redis.',
      'Redis response caching keyed per organization, with targeted invalidation when that organization changes.',
      'Redis-backed rate limits: 500 requests per 15 minutes overall, 5 login attempts, 30 writes.',
      'In-app, email and web push notifications, plus weekly and monthly digests on a schedule.',
      'Admin analytics: response times, trending categories, sentiment on Pings, and a streamed CSV export of the issue log.',
      'A daily retention job that deletes expired tokens, stale notifications and rejected content on fixed windows.',
      'Guest access with one-time email codes. Swagger docs at /docs.',
    ],
    body: [
      'Students post a Ping when something on campus is broken. Other students Surge it to show how many people it affects, propose fixes as Waves, and the most pressing issues rise to the top of a ranked Soundboard. Student representatives and administrators acknowledge, respond to and resolve them in the open, and because every step is timestamped, response time stops being a matter of opinion.',
      'Echo started at Covenant University as a Hult Prize entry (campus finals, 4th place) and kept going after the competition ended. I co-founded it and wrote this backend from the first commit. The product now runs as four codebases: this API, the student web app, a super-admin console, and Reverb, a spin-off for open voice boards.',
    ],
    figures: [
      { src: 'img/echo-soundboard.jpg', cap: "The student Soundboard on top of this API: categories, an institution announcement, a Ping with 373 Surges and 13 proposed Waves, and the week's top Pings. Other students' names are blurred.", wide: true },
      { src: 'img/echo-followup.jpg', cap: 'The admin Follow Up queue: acknowledged Pings, Waves under review and in progress, and a Community Pick waiting on Approve or Reject.', wide: true },
    ],
    diagram: {
      cols: [
        { t: 'Clients', items: ['Student web app', 'Admin console', 'Super-admin console'] },
        { t: 'Edge', items: ['Express 5', 'Helmet + CORS', 'Zod validation', 'Rate limits'] },
        { t: 'Core', items: ['Auth + RBAC', 'Tenancy middleware', 'Pings, Waves, Surges', 'Moderation', 'Analytics'] },
        { t: 'Async', items: ['Socket.IO', 'Email + web push', 'Retention cron', 'Digests'] },
        { t: 'Data', items: ['PostgreSQL via Prisma', 'Redis', 'Cloudinary'] },
      ],
      cap: 'Request path, client to storage. Redis sits on three paths at once: cache, rate limits and the Socket.IO adapter.',
    },
    pins: [
      ['Node.js + TypeScript', 'Runtime, ES modules'],
      ['Express 5', 'HTTP API'],
      ['PostgreSQL + Prisma', 'System of record, hosted on Neon'],
      ['Redis', 'Cache, rate limits, realtime fan-out'],
      ['Socket.IO', 'Realtime updates'],
      ['Zod', 'Request validation'],
      ['JWT, Google OAuth, TOTP', 'Authentication'],
      ['Resend or SMTP, web-push', 'Email and push notifications'],
      ['Cloudinary', 'Media uploads'],
      ['Vitest, Supertest, Playwright', 'Integration and end-to-end tests'],
      ['Docker, GitHub Actions', 'Builds, CI, scheduled digests'],
    ],
    specs: [
      ['Data model', '36 Prisma models'],
      ['Migrations', '45, from Oct 2025 to Nov 2026'],
      ['Source', '121 TypeScript files, about 32,600 lines'],
      ['HTTP surface', '32 controllers, 22 route modules, 16 middleware'],
      ['Test suites', '36: 32 integration, 4 end-to-end'],
      ['Rate limits', '500 / 15 min overall, 5 logins, 30 writes'],
      ['Retention job', 'Daily at 03:00 UTC'],
    ],
    notes: [
      { h: 'Tenancy lives in the token', p: 'The organization ID rides inside the JWT and middleware pins it to every request. A route cannot forget to scope a query, because it never gets to choose the scope. Cross-organization isolation has its own integration and end-to-end tests.' },
      { h: 'Two Redis clients, on purpose', p: 'The Socket.IO Redis adapter normally duplicates one client for publish and subscribe. Upstash does not support duplicate(), so the backend builds two independent clients from the same URL. A small fix, and the difference between realtime working on one server and on several.' },
      { h: 'Anonymous, not unaccountable', p: 'Aliases are snapshotted onto each post when it is created. Changing your alias later does not re-attribute old posts, and moderation still applies to the account behind them.' },
      { h: 'Deleting data is a feature', p: "A daily job purges expired tokens, one-time-code sessions, old notifications and rejected content on windows aligned with Nigeria's data protection rules. Each category runs on its own, so one failure does not block the rest." },
    ],
    history: [
      ['Oct 2025', 'First commit: users, auth, Pings and Waves. Multi-tenancy by month end.'],
      ['Nov 2025', 'Google sign-in, production indexes'],
      ['Jan 2026', 'v1.0.0: notifications, analytics, CSV export, end-to-end tests in CI'],
      ['Mar 2026', 'Institution claim flow, join policies, academic identifiers'],
      ['Sep to Nov 2026', 'Audit log, guest access, leadership workspace, student roster'],
    ],
  },

  flight: {
    part: 'U2',
    name: 'Flight Computer',
    tagline: 'Wheel-level density altitude, on a screen and over Wi-Fi',
    role: 'Hardware + firmware',
    period: '',
    status: 'Working prototype',
    links: [{ label: 'Demo video', href: 'https://lnkd.in/p/e5JgyciJ' }],
    summary: 'An ESP32 rig that reads temperature, pressure and humidity where the wheels roll, turns them into density altitude, and ends the screen with one word: SAFE or not. It joins Wi-Fi and logs the readings over the network.',
    features: [
      'ESP32 with built-in Wi-Fi. It joins the network and shows its IP on the display.',
      'Temperature, pressure and humidity, measured at wheel level',
      'Density altitude computed on the device, shown as "Base" in feet',
      'A one-word status line at the bottom of the screen: SAFE in both readings below',
      'I2C OLED readout: T, H, P, density altitude, status',
      'Logs readings over Wi-Fi',
      'Firmware in C++',
    ],
    body: [
      'An aircraft does not care about the altitude printed on the chart. It cares about how thick the air is. Hot, high or humid air is thinner, so the engine makes less power, the propeller bites less air and the wings need more speed before they lift. Pilots fold all of that into one number: density altitude.',
      'That number is usually worked out from the airport report, measured at one station that may sit far from the runway. This rig measures at wheel level, where the takeoff roll actually happens. An ESP32 reads the air, works out density altitude, puts it on a small OLED with a status line, and logs it over Wi-Fi. In the readings below, 29.8 °C at 1006 hPa came out at 1,981 ft: a field near sea level, behaving like one almost 2,000 ft up.',
    ],
    figures: [
      { src: 'img/flight-oled.jpg', cap: 'The prototype in its cardboard enclosure. 29.8 °C, 81% humidity, 1006 hPa: density altitude 1,981 ft, SAFE.' },
      { src: 'img/flight-ip.jpg', cap: 'On Wi-Fi, IP on the top line. 30.1 °C, 56%, 975 hPa: 3,066 ft, SAFE.' },
    ],
    theory: [
      { h: 'Pressure altitude', eq: 'PA = 145,366 × (1 − (P ÷ 1013.25)^0.190284) ft', p: 'P is station pressure in hPa. This is the height in the standard atmosphere that has the same pressure.' },
      { h: 'Standard temperature', eq: 'T_ISA = 15 − 1.98 × PA ÷ 1000 °C', p: 'What the temperature would be at that height on a textbook day.' },
      { h: 'Density altitude', eq: 'DA ≈ PA + 120 × (OAT − T_ISA) ft', p: 'Every degree above standard adds about 120 ft. Humidity pushes it higher still, because water vapour is lighter than dry air.' },
      { h: 'Checked against the rig', eq: '1006 hPa → PA ≈ 200 ft; 29.8 °C vs T_ISA 14.6 °C → DA ≈ 2,020 ft', p: 'The rig read 1,981 ft for the same air, within 2% of the rule of thumb.' },
    ],
    diagram: {
      cols: [
        { t: 'Air at wheel level', items: ['Temperature', 'Pressure', 'Humidity'] },
        { t: 'ESP32', items: ['Density altitude', 'Status check'] },
        { t: 'Outputs', items: ['I2C OLED', 'Wi-Fi log'] },
      ],
      cap: 'Signal path. Density altitude depends on all three inputs.',
    },
    pins: [
      ['ESP32', 'Microcontroller and Wi-Fi'],
      ['Temperature, pressure, humidity', 'The air at wheel level'],
      ['I2C OLED', 'Readout and status'],
      ['C++', 'Firmware'],
    ],
    specs: [
      ['Screen fields', 'T (°C), H (%), P (hPa), Base (density altitude, ft), Stat'],
      ['Reading 1', '29.8 °C, 81%, 1006 hPa → 1,981 ft, SAFE'],
      ['Reading 2', '30.1 °C, 56%, 975 hPa → 3,066 ft, SAFE'],
      ['Network', 'Wi-Fi, IP shown on screen'],
      ['Enclosure', 'Cardboard. It is a prototype.'],
    ],
    notes: [
      { h: 'Why wheel level', p: 'Official temperatures come from a shaded screen 1.25 to 2 m above grass. On a sunny day, air just above dark tarmac can run hotter than the report, and hotter air is thinner air.' },
      { h: 'A verdict, not just numbers', p: 'The screen lists the inputs and ends on a single status word, so a reading works at a glance.' },
    ],
    history: [],
  },

  gemjudge: {
    part: 'U3',
    name: 'GemJudge',
    tagline: 'Deterministic judging for Python competition rounds, with a Gemini review',
    role: 'Built it for the Ascension coding competition',
    period: '2025',
    status: 'Windows release on GitHub',
    links: [{ label: 'GitHub', href: 'https://github.com/Cinioluwa/GemJudge' }],
    summary: 'A judge for coding competitions. Every submission runs against the same tests, timings and output snapshots, gets a weighted score and lands on a leaderboard, and a Gemini review explains what each team did. A two-day judging cycle became about two hours.',
    features: [
      'Deterministic judge: the same test suite, snapshot inputs and weights for every team',
      'Semantic snapshots: output checked at fixed inputs, and a mismatch drops the status to Partial',
      'Flags risky patterns, such as recursion that may hurt performance',
      'Timed runs and an automatic leaderboard',
      'Desktop app: problem statement, optional reference solution, team files from a folder or a ZIP',
      'Gemini 1.5 Flash review, streamed into a markdown report you can copy or save',
      'Light and dark themes. API key saved in the app.',
      'Ships as a single Windows .exe built with PyInstaller',
    ],
    body: [
      'Competition rounds produce a pile of Python files that all claim to solve the same problem. Reading, running and ranking them by hand took about two days per cycle.',
      'GemJudge brings that down to about two hours. The deterministic judge runs every submission against the same test suite, times it, checks its output at fixed inputs, scores it, and builds the leaderboard. The desktop app adds the part tests cannot: load the problem, an optional reference solution and the team files, and Gemini returns written feedback and a ranked markdown report.',
    ],
    figures: [
      { src: 'img/gemjudge-app.jpg', cap: 'The desktop app with the sample round loaded. Model: gemini-1.5-flash-latest.', wide: true },
      { src: 'img/gemjudge-judge.jpg', cap: 'The deterministic judge: per-team status, snapshots, score breakdown, final leaderboard.' },
      { src: 'img/gemjudge-round.jpg', cap: 'Competition day: teams coding against the clock.' },
    ],
    diagram: {
      cols: [
        { t: 'Inputs', items: ['Problem statement', 'Reference solution (optional)', 'Team files or ZIP'] },
        { t: 'Deterministic judge', items: ['Test suite', 'Timing', 'Semantic snapshots', 'Pattern checks'] },
        { t: 'Gemini review', items: ['Gemini 1.5 Flash', 'Worker thread'] },
        { t: 'Outputs', items: ['Score + status', 'Leaderboard', 'Markdown feedback'] },
      ],
      cap: 'Both stages read the same inputs. The judge produces the numbers, Gemini the explanation.',
    },
    pins: [
      ['Python', 'Judge and desktop app'],
      ['Gemini 1.5 Flash', 'Written review'],
      ['CustomTkinter', 'Desktop UI'],
      ['markdown', 'Report rendering'],
      ['python-dotenv', 'API key config'],
      ['PyInstaller', 'Single-file Windows build'],
      ['GitHub Actions + flake8', 'Lint and package check on every push'],
    ],
    specs: [
      ['Judging cycle', 'About 2 days by hand, about 2 hours with GemJudge'],
      ['Score', 'Weighted parts: C + P + S + H, for example 55 + 20 + 0 + 2.5 = 77.5'],
      ['Ranking', 'Status first, then tests passed, then time'],
      ['Model', 'Gemini 1.5 Flash'],
      ['Platform', 'Windows .exe, or from source with Python 3.8+'],
    ],
    bench: [
      {
        title: 'A real round',
        intro: 'Leaderboard from a real run of the deterministic judge, six submissions.',
        head: ['Rank', 'Submission', 'Status', 'Tests', 'Time'],
        rows: [
          ['1', 'TeamAlpha.py', 'Partial', '5/5', '1.789 s'],
          ['2', 'TeamZeta.py', 'Partial', '5/5', '2.729 s'],
          ['3', 'TeamGamma.py', 'Partial', '5/5', '3.409 s'],
          ['4', 'TeamDelta.py', 'Partial', '4/5', '6.057 s'],
          ['5', 'TeamEpsilon.py', 'Partial', '4/5', '6.866 s'],
          ['6', 'TeamBeta.py', 'Fail', '0/5', '1.123 s'],
        ],
        note: 'Third place in detail: all 5 tests passed, but the snapshots at n = 10, 18 and 20 did not match and recursion was flagged. Score 77.5 (C 55, P 20, S 0, H 2.5), downgraded to Partial. Passing the tests is not the same as being right.',
      },
      {
        title: 'Sample round',
        intro: 'The repo also ships a sample round: the Minion Game problem with two team submissions. I ran both against three inputs.',
        head: ['Input', 'Correct', 'Team 1 (loops)', 'Team 2 (count)'],
        rows: [
          ['BANANA', 'Stuart 12', 'Kevin 19 ✗', 'Stuart 12 ✓'],
          ['ABCDE', 'Stuart 9', 'Stuart 9 ✓', 'Stuart 9 ✓'],
          ['AAAA', 'Kevin 10', 'Kevin 30 ✗', 'Kevin 10 ✓'],
        ],
        note: 'Team 1 runs in roughly n⁴ steps and double-counts repeated substrings. Team 2 is linear. Both run without errors and only one is right, which is exactly the gap a judge has to catch.',
      },
    ],
    notes: [
      { h: 'Same rubric, every team', p: 'Every submission meets the same tests, the same snapshot inputs and the same weights, so a score comes from one rubric instead of whoever happened to read the file.' },
      { h: 'Tests are not enough', p: 'A submission can pass every test and still be wrong at inputs the tests never tried. Snapshots at fixed sizes catch that, and the status says so.' },
      { h: 'Keep the window alive', p: 'The Gemini review runs off the UI thread and streams into the report pane, so a long round never freezes the app.' },
      { h: 'Ship it like an app', p: 'Judges are not developers. The release is a single .exe: paste a Gemini key and go.' },
    ],
    history: [
      ['Jun 2025', 'First public version'],
      ['Aug 2025', 'Windows release, README rewrite'],
    ],
  },

  bookrec: {
    part: 'U4, U5',
    name: 'Semantic Book Recommender',
    tagline: 'Recommendations by meaning, not by matching words',
    role: 'Solo project',
    period: 'Mar 2025',
    status: 'Open source',
    links: [{ label: 'GitHub', href: 'https://github.com/Cinioluwa/semantic-book-recommender' }],
    summary: 'A Flask app that recommends books by what they are about. Every title and description becomes a 384-dimensional vector, and the nearest vectors win, even when two books share no words at all.',
    features: [
      'Embeds title and description together for richer context',
      'all-MiniLM-L6-v2 from Sentence Transformers, 384 dimensions',
      'Similarity precomputed at startup: no model call in the request path',
      'Search by title and browse the catalog with pagination',
      '/recommend API returns the top 5 with similarity scores',
    ],
    body: [
      'Keyword search matches spelling. Readers think in topics, moods and genres. This recommender embeds every book with a Sentence Transformers model, so books about the same thing land close together in vector space whether or not they share a single word.',
      'The catalog holds 1,000 books. Embeddings are computed once, offline, and stored with the dataset. At startup the app builds the full 1,000 by 1,000 cosine similarity matrix, so a recommendation is a row lookup and a sort, not a model call.',
    ],
    figures: [{ src: 'img/bookrec-ui.jpg', cap: 'The web UI with the real top 5 for the query in section 6.' }],
    diagram: {
      cols: [
        { t: 'Offline', items: ['1,000 books (CSV)', 'MiniLM embedder', 'Embeddings CSV'] },
        { t: 'Startup', items: ['Parse vectors', 'Cosine matrix 1000 × 1000'] },
        { t: 'Request', items: ['GET /recommend', 'Row lookup + sort'] },
        { t: 'UI', items: ['Search', 'Browse', 'Top 5'] },
      ],
      cap: 'The slow step, encoding text, never runs while a user waits.',
    },
    pins: [
      ['Python', 'Application'],
      ['Sentence Transformers', 'Embeddings, all-MiniLM-L6-v2'],
      ['NumPy, pandas', 'Vectors and catalog data'],
      ['scikit-learn', 'Cosine similarity'],
      ['Flask', 'Web app and /recommend API'],
    ],
    specs: [
      ['Catalog', '1,000 books'],
      ['Embedding size', '384 dimensions'],
      ['Similarity', 'Cosine, precomputed 1,000 × 1,000'],
      ['Results per query', 'Top 5'],
      ['Model calls per request', '0'],
    ],
    bench: {
      title: 'Typical output',
      intro: 'Real output from the shipped dataset and embeddings. Query: Triathloning for Ordinary Mortals.',
      head: ['Rank', 'Recommendation', 'Cosine', 'Title words shared'],
      rows: [
        ['1', 'The Exer-Trail Way to Total Fitness', '0.418', 'none'],
        ['2', 'Aerobic Dancing', '0.371', 'none'],
        ['3', 'Running for Health and Beauty', '0.350', 'none'],
        ['4', 'The World Series: the Great Contests', '0.339', 'none'],
        ['5', 'Lore of Running', '0.337', 'none'],
      ],
      note: 'Four of five are about fitness and share no title words with the query. Number 4 is about baseball. Embeddings are good, not psychic.',
    },
    notes: [
      { h: 'Precompute the expensive part', p: 'Encoding text is the slow step, so it happens once, offline. Serving only does arithmetic on numbers that are already in memory.' },
      { h: 'Title plus description', p: 'Titles alone are too short to carry meaning. Joining title and description gives the model enough context to place a book.' },
      { h: 'Where it stops scaling', p: 'A full similarity matrix grows with the square of the catalog: fine at 1,000 books, not at a million. At that size an approximate nearest-neighbor index replaces it.' },
    ],
    history: [['Mar 2025', 'First release']],
  },

  orangecart: {
    part: 'U6',
    name: 'Orange Cart',
    tagline: 'A JavaFX shop that never freezes its own UI',
    role: 'Side project, built as a coding duel',
    period: 'Sep 2025',
    status: 'Open source',
    links: [{ label: 'GitHub', href: 'https://github.com/Cinioluwa/orange-cart' }],
    summary: 'A desktop shopping cart that started as a duel: a friend built his in Python, so I built mine in Java. Products load from MySQL through a connection pool, and every slow operation runs off the UI thread.',
    features: [
      'FXML views: catalog, product cards, cart, customer, payment',
      'MVC packages: model, view, controller, db, util',
      'MySQL catalog behind a HikariCP pool with prepared-statement caching',
      'Products load on background Tasks and stream into the UI',
      'Simulated payment gateway that runs off the UI thread',
      'Prices in naira, formatted with the en-NG locale',
      'PulseMonitor, a heartbeat that shows when the UI thread is blocked',
    ],
    body: [
      'Orange Cart began as a friendly duel. A friend set out to build a Jumia-style shopping cart in Python, so I built mine in Java, with JavaFX for the interface and MySQL behind it.',
      'The goal was a desktop app that stays responsive. Browsing, the cart and checkout never block the window, prices come out in naira, and a small heartbeat utility proves the UI thread is alive while the work happens in the background.',
    ],
    figures: [{ src: 'img/orangecart-ui.jpg', cap: 'The catalog: product cards priced in naira, with Added! on items already in the cart.', wide: true }],
    diagram: {
      cols: [
        { t: 'View', items: ['FXML screens', 'CSS theme'] },
        { t: 'Controllers', items: ['Main, Customer', 'Cart, Payment', 'Product card'] },
        { t: 'Workers', items: ['Named JavaFX Tasks'] },
        { t: 'Data', items: ['HikariCP pool', 'MySQL'] },
      ],
      cap: 'Slow work leaves the UI thread on a Task and comes back through Platform.runLater.',
    },
    pins: [
      ['Java 17+', 'Application'],
      ['JavaFX + FXML', 'UI'],
      ['MySQL', 'Product catalog'],
      ['HikariCP', 'Connection pool'],
      ['Maven', 'Build'],
    ],
    specs: [
      ['Source', 'About 800 lines of Java'],
      ['Screens', '5 FXML views'],
      ['Concurrency', 'Background Tasks for loading and payment'],
      ['Currency', 'NGN, en-NG locale'],
    ],
    notes: [
      { h: 'The UI thread is sacred', p: 'Database reads and the payment step run as JavaFX Tasks on named threads. Results come back through Platform.runLater, so the window never locks while MySQL thinks.' },
      { h: 'Pool your connections', p: 'HikariCP keeps connections warm and caches prepared statements, so loading the catalog does not pay for a new connection on every query.' },
      { h: 'Measure the freeze', p: 'PulseMonitor prints a heartbeat about once a second from an AnimationTimer. If it stops while the app looks frozen, something is blocking the UI thread, and now you know where to look.' },
    ],
    history: [['Sep 2025', 'First release']],
  },

  tripledots: {
    part: 'U7',
    name: 'Tripledots Website',
    tagline: 'A company site redesign, shipped by a team of eight',
    role: 'Team lead, software engineering intern',
    period: 'Aug to Sep 2025',
    status: 'Shipped',
    links: [{ label: 'GitHub', href: 'https://github.com/Cinioluwa/tripledots-website' }],
    summary: 'The Tripledots Technologies website redesign, built during my SIWES internship. I led a team of 7 to 8 developers: split the site into workstreams, set up the branch and review flow, merged everything into one production build, and wrote most of the commits.',
    features: [
      'Protected main branch, dev for integration, one feature branch per developer and task',
      'Pull request template and lead review before anything reached dev',
      'Written task breakdown with priorities and estimates for 8 workstreams',
      'Scroll reveals on IntersectionObserver, counters and progress bars on requestAnimationFrame',
      'Separate mobile crops for the image-heavy sections',
    ],
    body: [
      'Tripledots needed a new company site and the interns needed real work. I took the lead: broke the redesign into eight workstreams (hero, navigation, services, about, courses, contact, footer, performance), gave each developer a folder of their own, and ran the reviews.',
      'Each section was built in isolation under src/ and merged into a single production build in dist/: plain HTML, CSS and JavaScript, scroll-driven reveals, animated counters, and separate image crops for phones. From Figma to production, on time.',
    ],
    figures: [{ src: 'img/tripledots-hero.jpg', cap: 'The production build, hero section.' }],
    diagram: {
      cols: [
        { t: 'Team', items: ['8 workstreams', 'feature/name/task'] },
        { t: 'Review', items: ['PR template', 'Lead review', 'dev branch'] },
        { t: 'Build', items: ['Sections in src/', 'Merged in dist/'] },
        { t: 'Ship', items: ['main, lead only', 'Production site'] },
      ],
      cap: 'Eight people, one repo, no merge fights.',
    },
    pins: [
      ['HTML, CSS, JavaScript', 'The site, no framework'],
      ['Figma', 'Design'],
      ['Git + GitHub', 'Branches, pull requests, reviews'],
      ['IntersectionObserver', 'Scroll effects'],
    ],
    specs: [
      ['Team', '7 to 8 developers'],
      ['Commits', '52 total, 47 mine'],
      ['Duration', 'Aug 11 to Sep 10, 2025'],
      ['Sections', 'Hero, services, courses, about, contact, footer'],
    ],
    notes: [
      { h: 'Let the branch rules manage', p: 'With eight people in one repo, the rules did most of the managing: nobody pushes to main, everything goes through dev, every change arrives as a reviewed pull request.' },
      { h: 'Isolate, then integrate', p: 'Each section lived in its own folder with its own HTML, CSS and JavaScript, so people worked in parallel without stepping on each other. Integration happened once, on purpose, in dist/.' },
    ],
    history: [
      ['Aug 2025', 'Repo, team guidelines and task breakdown'],
      ['Sep 2025', 'Sections merged into the production build'],
    ],
  },
};
