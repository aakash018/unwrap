# Unwrap (the real project)

Read `README.md` for setup and the folder map.

- **Name:** "Unwrap कोसेली" (कोसेली, koseli: "a gift" in Nepali; founder, 29
  Nov 2026). The logo (`components/Logo.tsx`) is "unwrap" then कोसेली,
  lighter. On every page load (refreshes too, not when moving between pages), a
  little gift box pops in, its
  lid flies off, the letters leap out one at a time, last first (p … u), each
  landing in its place, then the box shrinks away and कोसेली settles in (`.logo-intro` in
  app/(site)/globals.css; `data-logo-seen`, set by the site layout when कोसेली's animation ends
  (not a timer: Home's logo arrives late, after Supabase, and a 3.2 s timer
  cut कोसेली off on phones, 1 Dec 2026), stops replays between pages; still with reduced
  motion; a looping glint and a looping lid were tried and not liked);
  page titles end
  "· Unwrap कोसेली"; in plain ASCII, "Unwrap Koseli".

- **Founder:** Aakash. Code must stay easy for him to read: plain names, one
  component per file, a short comment at the top of every file.
- **Stack:** Next.js (App Router) + TypeScript + Tailwind v4 + Supabase.
  Expect 100–200 senders at most: keep it simple.
- **Next.js 16:** `middleware` is now called `proxy` (`src/proxy.ts`). The
  docs for this version are in `node_modules/next/dist/docs`.
- **Sign-in:** Google through Supabase, server-side only (httpOnly cookies,
  no Supabase client in the browser). Private pages call `requireUser()`;
  proxy.ts is only the quick check.
- **Return addresses** always go through `safePath()`.
- **Port 4321**, because 3000 and 3100 are used by other things on this Mac.
- **Two stylesheets:** the site's (`app/(site)/globals.css`) and the engine's
  (`engine/index.css`, editor and opened links), which only builds classes
  for the files it lists with `@source`. A component shared with the editor
  (the Publish box from components/home) must be listed there, with any
  colours it uses. If a style change doesn't show in `npm run dev`, restart
  it: its Tailwind step can get stuck on an old stylesheet (27 Nov 2026).
- **Invitations and gifts are separate things** (founder, 25 Nov 2026:
  "templates and themes are different"). An **invitation** is made from a
  template (`garden-wedding`, `hindu-wedding`) and has only its chapters. A
  **gift** is made by the sender on a theme (`love`, `birthday`,
  `anniversary`, `sorry`, `plain`), with basics and surprises. Never mix them: an
  invitation has no theme and no surprises ("No, gifts only"); a gift has no
  template, chapters, guests or RSVP. Names and addresses: `lib/projects.ts`.
- **Three ways to start a gift** (founder, 25 Nov 2026): a ready-made one
  (surprises and words in place, then changed freely), a theme, or plain.
  Ready-made gifts are in `engine/ready-made`; their names (and theme) for
  people in `engine/ready-made/names.js`, which Home reads through READY_MADE. Once started it's a gift like any other: which
  one it came from isn't saved. "Template" stays the word for invitations. Four so
  far: Love, "A sky for you"; Birthday, "A garden for you" (for anyone, not
  only a partner); Anniversary, "A lake for two" (a paper crane in the box:
  cranes pair for life); and Sorry, "The long way home" (1 Dec 2026). The first
  three are sweet and a little funny; Sorry is sincere, not a joke. All have
  Nepali accents, and easter eggs that lead to each other.
- **Easter eggs:** the Hidden message block (`blocks/secret`) is a tiny star;
  finding all of them on a page fires `unwrap:celebrate`, which ThemeLayer hands
  to the theme (`scene.celebrate`, else a few bursts). Love's own: the moon, and
  the rooftops. Birthday's own: the branches (flowers fall), the presents on the
  grass (a balloon comes out), the cake (its candles go out) and the tall grass
  in front of the table (sways; tap or brush it, `scene.brush` from ThemeLayer).
  The table's garland is greenery, jasmine, jacaranda and roses (no vases): the
  founder found marigolds out of place at this garden party (26 Nov 2026). Its
  falling jacaranda flowers are `upright` pieces (themes/particles.js, drawn with
  `pose()`): cup up, gliding side to side and leaning into it, each a little
  heavier or lighter, instead of tumbling (the founder: they "seem like paper").
  Birthday's easter eggs (founder, 26 Nov 2026: one moment to see, one to
  feel, one to hear; spelling the name happens once, not in every egg): tap a
  flag and the middle swag of bunting turns over flag by flag, spelling the
  receiver's first name in gold (`name()`: ThemeLayer's `name` prop, from the
  gift's `opening.name`; GiftPage and Canvas pass it; no name → "Hurray");
  tap the bulbs and each chimes the next note of "Happy Birthday" with a gold
  note floating off it (`themes/chime.js`: Web Audio, no files, quiet, only
  ever from a tap; no mute button yet); a dandelion clock in the grass between
  the presents (`themes/dandelion.js`): tap or brush it and its seeds float
  away up the page, a new head grows in 16 s. The finale plays the whole song
  with the bulbs lighting in time, spells the name, blows the dandelion, and
  sends balloons up. The ready-made's hidden messages lead to each.
  Anniversary's own,
  each about the two of them (founder, 26 Nov 2026: Love's eggs make people
  feel special, the others didn't): a lamp set afloat gets a second one that
  comes to join it and stays beside it; tapping a candle joins the first stars
  into a gold heart; tapping the boat shows two people sitting close in it;
  every star found gathers the lamps into a heart on the water. A grabbable
  thing tapped without moving calls `scene.tapHeld(point)` (ThemeLayer).
- **Each surprise has its own job** (founder, 25 Nov 2026: "gift box and letter
  have the same use case"). Letter = long words. Gift box = a present to unwrap,
  never words: roses, butterflies, a paper crane or a framed photo (`blocks/giftbox/presents.js`;
  the founder turned down momo, a teddy bear, a music box and a ring). Scratch card =
  a promise or prize. Sticky note = flip. Hidden message = find.
- **Presents are rendered, not drawn** (25 Nov 2026: the drawn roses and a ring
  "look so cheap" beside the themes). The box, roses, petals, butterflies' wings and crane are 3D
  models path-traced by `tools/presents` (its own small renderer, C++) into
  `public/presents`; run `bash tools/presents/bake.sh` after changing a model.
  Every rose in front is its own picture on a spring, to brush, tap and pick
  (Roses.jsx; the founder didn't want them to turn). Butterflies and the crane
  leave the box: they live on a sheet over the page (`pageLayer.js`), moved
  directly, not by React, and are put away when the box closes. The silk is rendered grey and
  tinted the sender's colour in the browser.
  **The box opens on film** (25 Nov 2026: the opening "looks very cheap" when the
  bow squashed and the lid slid off): the ribbon's fall is simulated
  (`tools/presents/ribbon.h`) and, with the lid swinging open, rendered frame by
  frame; `opening.js` plays the films on two canvases (`film.js`, `films.js` is
  made by sheets.mjs), `burst.js` throws the petals. The films (~800 KB) are
  fetched as the box comes near the screen. Phones (touch screens) get the
  `-small` films and less sharp canvases: the full set crashed phone browsers
  (founder, 26 Nov 2026). Keep canvases few and reused there: never make one a
  frame, and set a finished one's size to 0 so its memory comes back at once.
- **Between pages: a thin line at the top** (`components/PageProgress.tsx`, in
  the site's and the editor's layouts; founder, 26 Nov 2026). It starts when a
  link to another page here is clicked (caught first, as Next.js's links stop
  the click), when a form marked `data-progress` is sent (signing in and out),
  or when code calls `startProgress()` before `router.push` (right at the
  click, even when there's work first, like making a new draft;
  `stopProgress()` if it fails; rows in Yours call it too). 3 px; dark, light
  gold over Home's plum band (`body:has([data-band]) .page-progress` in the
  site's globals.css; founder, 1 Dec 2026: "way too small to notice"). It shows only after
  150 ms, creeps towards 92%, and fills and fades when the new page is there.
  Most moves cross between the site and the editor, which reload the whole
  page: the line stays on the old one until the new one has loaded.
- **The wedding openings on cheap phones** (founder, 26 Nov 2026: the garden
  hero lagged). Measured with a weak graphics chip (`--use-angle=swiftshader`):
  8 frames a second, nearly all of it the tall grass (thousands of curved
  strokes redrawn as they sway). On touch screens now: the grass has 40% of
  its blades, a little thicker, plain ends (`grass.js`); layers redrawn every
  frame are drawn every other frame and at most 1 canvas px per page px, still
  ones at most 1.25 (`StoryScene.jsx`); still layers can be painted as one on
  phones (`phoneGroup`, with `phoneLook`), or left out (`phone: false`): in the
  garden, sky + sun, the three hills, lawn + stone + altar; no vignette. The
  names' shadows are a copy of the words with a text-shadow, not a CSS
  drop-shadow filter (worked out again every frame as they move). Result: 52
  frames a second with the weak chip. Measure a layer's cost by stopping its
  drawing, not by guessing.
  Then the founder still saw lag and the background colour while scrolling on
  the phone: the address bar sliding in and out changed the window's height,
  and an invitation's opening repainted all its pictures each time (gifts
  already ignored it). Now `page/Viewer.jsx` gives phones the full screen
  height (100lvh) and keeps it while the width stays the same. The phone
  simulation can't show an address bar: test it by changing the emulated
  height mid-scroll and counting repaints.
- **A gift opens with its loader** (founder, 26 Nov 2026: opening a gift froze,
  and the box's pictures weren't ready). `engine/page/Loader.jsx`: a fine gold bow
  draws itself over the theme's deep colour, then a line of words (default
  "मायाको कोसेली, हजुरको लागि"), the receiver's name in large italic, a gold
  hairline that fills as things load, and "unwrap कोसेली" small at the bottom
  (the site's logo font, Hanken Grotesk, `--f6`). With no name: तिम्रो लागि over
  a large कोसेली. It's markup + CSS (index.css, `.gift-loader`), so it's in the
  first HTML. Behind it everything loads: anything slow says so with
  `holdOpen(promise)` (`page/ready.js`): the theme's still pictures, each gift
  box's pictures, films and petals. It always stays at least 4 s after the
  link was opened (founder, 26 Nov 2026: "no matter what"), then until all are
  done; something that fails counts as done, and only something stuck opens it
  at 20 s anyway. While the bow draws (2.3 s, `DRAW`) nothing heavy runs:
  its drawing is a main-thread animation and stuttered on first open (founder,
  26 Nov 2026). So the gift is only built then (`built` in Loader; its code
  still downloads from the start, Open.tsx), and the theme's stills and the
  box's petals wait for `whenQuiet()` (ready.js). The bow starts once the
  page has hydrated (`.is-drawing`; until then every loader animation is
  paused and only the deep colour shows): it used to start at a fixed 0.45 s,
  which was after the page's code on localhost but in the middle of the draw
  on a real connection, so it was smooth locally and stuttered in production
  (founder, 30 Nov 2026). Measured with a production build (`next start`),
  CPU 4× slower, 150–300 ms network delay, in a visible Chrome window
  (headless Chrome stops drawing frames after ~1 s, so its numbers are wrong):
  before, 60–130 ms stalls from hydration during the draw; after, none. The
  cost: the gift opens ~0.6–1.3 s later on slow connections. A box tapped before its films are here wiggles until they are. The
  bow comes undone, the words drift up, the gift shows through. The name and
  words are saved with the gift (`opening: { name, words }`), set in the editor's
  "Opening" section with one-tap suggestions; the editor's Preview shows the
  loader too. Invitations still show their first words (components/open).
- **Phones: test with phone specs, not just a phone-sized window** (founder,
  26 Nov 2026: a long gift froze, its background never showed). The cause was
  the theme: its still pictures are page-tall, ~34 million pixels on a long
  gift, painted all at once. On touch screens ThemeLayer now gives them a pixel
  budget (`PHONE_BACKDROP`, `PHONE_LAYERS`, `PHONE_LIVE`) and paints one picture
  per turn. To check, run Chrome with its processor slowed 6× and
  `--enable-low-end-device-mode` (and once with software graphics,
  `--use-angle=swiftshader`), as a phone with touch, and measure long tasks
  and frame rate: before, a 14 s freeze on /g/demo; after, under 0.5 s. Anything else meant to look like a
  real thing should be made this way, never as flat SVG.
- **Reading:** letters and hidden messages open in `blocks/shared/Reader.jsx`
  (a portal on the body). Receivers don't see a voice note with no recording.
- **Saved shape** (format 1, `engine/page/format.js`): content, never layout.
  - invitation `{ format, kind, template, chapters: [{ id, type, props }] }`
  - gift `{ format, kind, theme, background, elements: [{ id, type, frame, frames?, props }] }`
  - Every ceremony has its own `id` (RSVP will need it). Photos are still
    data URLs until there's Storage.
  - Old drafts (`page`) are upgraded by `upToDate` in `lib/drafts.ts`; an old
    invitation's extra elements are dropped.
- **The engine** is in `src/engine`, JavaScript, moved from `../enginev1` on
  25 Nov 2026 (that folder is frozen; its CLAUDE.md has the founder's taste
  and how every scene was built). Keep it JavaScript. It has its own root
  layouts and CSS (`app/(open)`, `app/(editor)`, `engine/index.css`), because
  it uses the same Tailwind names as the site for different fonts and colours.
  - The server can't import blocks (`Path2D` at load). `page/format.js` and
    `page/info.js` are safe anywhere.
  - Guests must not load editor code: settings panels are only in
    `blocks/settings.js`. At phone size `/i/demo` is ~200 KB of JS and
    ~106 MB of canvas (2x screen), 120 fps on a Mac. The founder found the
    engine's Netlify version fine on a Nothing Phone (3a), a mid-range
    Android (25 Nov 2026); Unwrap's copy, iPhones and cheaper phones untried.
    Test phones through a hosted address, not over Wi-Fi.
  - New ids come from `utils/newId.js` (crypto.randomUUID is missing on http).
  - ESLint has lighter rules there, but `no-undef` is an error.
- **Editor's page length:** a gift's theme is drawn only as long as the gift
  really is (`giftHeight` in Canvas.jsx: GiftPage's rule, 80 px under the last
  element), so a theme's last scene sits where the receiver will see it
  (founder, 4 Dec 2026: the last line was on the snow in the gift but over the
  trees in the editor). The spare room under it, for dragging things lower, is
  hatched and says "The gift ends here".
- **Editor:** private, computers only. `engine/Editor.jsx` loads and saves
  nothing itself; `components/editor/Edit.tsx` gives it a page and saves every
  change half a second later, through a server action (`app/projects/actions.ts`
  → `lib/project-store.ts`, the only code that touches the `projects` table).
  The edit and preview pages load the draft on the server (404 if it isn't
  yours). Photos are still kept inside the draft, made small when added
  (`engine/utils/readFileAsDataURL.js`: 1600 px, WebP); a save may be up to
  10 MB (`bodySizeLimit` in next.config, `MOST_BYTES`, the database's
  check). Drafts made before 26 Nov 2026 were in the browser (IndexedDB):
  Home moves them into the account once (`MoveDrafts.tsx`) and deletes each
  from the browser when it's saved. The editor's actions sit at the top right
  (`components/Actions.jsx`; founder, 27 Nov 2026): the save status, ▶ Preview
  and Publish (Share once it's live and unchanged), in the right panel's header,
  or floating over the canvas when there's no right panel (an invitation with
  nothing selected); the left header is just ‹ Home. Publish opens the same box as Home's menu (`home/Publish.tsx`) and
  saves the latest changes first (`beforePublish`), so it never publishes an
  older version. The left side is a rail of tabs like Figma's
  (`components/Toolbar/Toolbar.jsx`, founder 27 Nov 2026): Home, then for a
  gift Layers · Basics · Surprises · Themes (the big theme pictures), for an
  invitation Chapters; one panel at a time (the editor keeps which: `leftTab`).
  With nothing selected the right panel is a gift's own settings, short
  enough to see at once (`GiftSettings` in Inspector.jsx): the theme as one
  line ("Theme & ready-made": clicking it opens, under it, that theme's
  ready-made gifts, `ReadyMades.jsx`; choosing one asks, then starts the page
  again from it, keeping who it's for: `START_FROM`; "Change theme" opens the
  Theme tab), a Plain page's colour (five swatches
  and any colour: the rainbow circle with a +, our own picker in
  `shared/ColorInput.jsx`, used for every colour in the editor; the browser's
  own can't be styled), and Opening (who it's for; the words, typed or picked from
  the ▾; its help is an ⓘ tooltip). Surprises and Basics are tiles with a small picture of each element
  (`public/elements/{type}.webp`, ~5–15 KB): click one to add it in the middle
  of the view, or drag it onto the page (it lands where it's let go: `DROP_TYPE`
  in Canvas.jsx). The pictures were made (27 Nov 2026) by rendering each real
  element alone with its defaults (hints hidden; the basics and voice note as
  the editor shows them) in headless Chrome, cropped and saved as WebP; if an
  element's look changes, make its picture again the same way. A gift's Layers list (top-most first): drag a
  row up or down to put it in front of or behind others (`PLACE_LAYER`; the
  rows slide aside while dragging); a press without moving selects it. The
  canvas has two tools, at the start of the zoom bar: Move (V, the default:
  elements and the theme's balloons don't react to the pointer, so anything,
  even a scratch card, can be picked up and dragged; double-click still types)
  and Try it (the pointer, I: they work as on the gift); Move is the hand. A
  gift with something on it also has Clear all (🗑, at the end of that bar):
  it warns how many elements go, that there's no undo, and keeps the theme
  and who it's for (`CLEAR_ALL`). Two
  tabs editing one draft overwrite each other
  (last one wins); the preview passes over pages older than the saved draft. Removing a chapter asks first; putting it back restores
  its place and its first words. Text typed on the page keeps its letters
  (`readText` in EditableText).
- **Screens:** an invitation fills a wide screen, its words in the 430 px column
  in the middle. A **gift has three layouts** (founder, 25 Nov 2026: "so that
  everything is not in middle"): phone, tablet (640) and desktop (1200), in
  `page/layouts.js`. `frame` is the phone's place, `frames.tablet/desktop` the
  others; where there's none, `arrange` works one out from the phone's. Moving
  anything in a wide layout gives everything its own place there (`settle` in
  the reducer). Words and settings are shared; only place, size of words and
  alignment differ. The editor passes `shown` (blocks placed for the chosen
  device) to the canvas and panels, and adds `layout` to UPDATE_FRAME/ADD_BLOCK.
  Ready-made gifts place everything by hand in all three, and keep those wide
  places as `first` on each element: "Arrange again" (on the device switch,
  shown only once something has moved there: `movedSinceStart`) puts them back
  (founder, 27 Nov 2026: it used to re-derive everything from Mobile); things
  added since, and gifts started from a theme, are worked out from the phone's.
  Gifts started before 27 Nov 2026 have no `first`. A gift's theme is
  drawn as wide as the page, so decorations are placed from `world.width`.
- **Themes made of scenes:** Love (a night of lanterns; "looks really good"),
  Birthday (a party under the jacarandas) and Anniversary (lamps on Phewa Lake)
  have a top scene, a calm middle and an ending, each a real place at one time
  of day with its own colours (plum, lilac, teal). The founder picks the scene
  from a few ideas (25 Nov 2026). Sorry · माफ गर (1 Dec 2026, in Marigold's
  place; `themes/sorry.js`): "autumn dusk", a feeling rather than a place
  (founder, 1 Dec 2026: "a sad warm feel", someone who knows they were wrong).
  Rain (a night, a grey sky, a room with a window) was tried and rejected as
  too dark, then flat, then not premium; the dusk was mocked on the design
  canvas first ("Unwrap dashboard" › Sorry theme). A dusky mauve-rose sky
  warming to peach and gold down the page, long clouds lit from below; a dark
  tree leaning in from the left edge with a crown of amber, rust and gold
  leaves (a near layer); leaves falling past the words all the way down (live,
  a few big and out of focus); at the end the sun low over rolling rust hills,
  a small house with one lit window, a path up to it, its tree with the last
  leaves, piles of leaves in front. Text stays dark brown on the sky; the last
  line is cream on the dark hill. Easter eggs: catch a falling leaf (it glows
  and floats off), tap the tree for a flurry, tap or sweep a pile and it flies
  up, drag across the sky and the leaves swirl, tap the window and a second
  light comes on; all hidden messages found and the sun breaks through and the
  tree blossoms. Its ready-made is "The long way home" (id still
  `sorry-rain`; `ready-made/sorry.js`: a paper crane in the box, autumn-leaf
  petals, what I should have said, a sincere letter, a promise). Marigold was removed: a
  gift saved on it shows as plain in its cream (`RETIRED` in themes/index.js,
  used by page/saved.js). Christmas · क्रिसमस (3 Dec 2026; `themes/christmas.js`) is
  the first SEASONAL theme: a Christmas-card crimson night (founder: "more
  red, like Christmas cards"; a flat SVG mock was "bland", so it was painted
  in the engine instead, reusing Anniversary's `snowRange`/`hillRange` and
  Birthday's `wrappedGift`/`lawnLantern`). Top: a cream moon that Santa's
  sleigh and four reindeer cross in silhouette (now and then, or tap the
  moon), snowy pine boughs from the corners hung with glass baubles and live
  fairy lights (drawn in the backdrop, not a parallax layer, so the lights
  sit on them). Snow falls all the way down. End: snowy peaks under the red
  sky, a forest, a snowfield, the big decorated tree (tap: lights run up it)
  with presents (tap: the bow bursts gold), a timber lodge with lit windows,
  wreath, eave lights and chimney smoke, lanterns, sleigh tracks, a Santa hat
  on the lamp post, prayer flags. Easter eggs (founder: "not interactable at
  all… no fun easter eggs"): the corner baubles are live and each tap swings
  one and chimes the next note of Jingle Bells (`chime.js` JINGLE, like
  Birthday's bulbs); tap Santa for a present on a parachute (tap it: gold);
  the chimney (his boots go down it, then the windows light); the lodge
  (founder, 4 Dec 2026: it looked tappable but wasn't): its door swings open,
  firelight spills on the snow and a bell rings; someone waves from a window;
  the roof's snow slides off the eave, leaving that side bare (staggered
  shingles) until new snow settles over it again, in about half a minute; the star ("22 sleeps till Christmas",
  Nepal's date); open snow (three taps build a snowman in a Dhaka topi; never
  on the lodge, tree, lamp post or lanterns); catch ten snowflakes (gold snow). All secrets
  found: the whole song with the lights in time, Santa low over the lodge,
  presents on parachutes. Its ready-made is "A snowy night for you"
  (`ready-made/christmas.js`, id `christmas-night`), laid out around surprises
  (not the usual notes/scratch card): a gift box with a SNOW GLOBE, two
  CRACKERS to pull, photos, a letter, a nudge to play the baubles.
- **Christmas-only surprises** (`season: 'christmas'` on a present or block:
  only offered in season; one already on a page stays): the snow globe
  (`giftbox/SnowGlobe.jsx`: a render, no snow baked in; once out of the box
  it's on the page sheet and can be dragged anywhere, tap to shake. The snow
  is real physics, `giftbox/globeSnow.js`: a 28×28 stable-fluids water grid
  (shoved by the globe's jerks, left behind when it turns, through the tree,
  around the cottage), flakes that sink at their size, flutter, lag, and land
  on the mound, tree tiers and roof until a current lifts them; gravity
  follows the tilt; glitter sparkles. It sleeps once everything rests;
  ~0.2 ms a frame while moving) and the cracker (`blocks/cracker`: pull both ends or
  tap; it snaps with `bang()`, the torn halves fly, a gold crown pops up, the
  sender's line unfolds on a slip). Both are rendered by the gift box's path
  tracer: `tools/presents/christmas.h`, `bake-christmas.sh` (a few minutes),
  `sheets-christmas.mjs` → `public/presents/snow-globe.webp`, `cracker*.webp`.
- **Limited-time banners on Home** (`components/home/limited`; founder,
  4 Dec 2026: more limited-time things are coming, and each banner must be
  easy to pull and replace): a card under the greeting, above the cards,
  showing the first banner on the list in `limited/index.ts` whose season is
  on (`seasons.js`; `daysLeft` gives "29 days left"). No banner in season →
  no card, Home as before. Add one: a component in that folder (gets the
  first name and days left) + a line; pull one: delete its line. See one
  before its season: `/home?banner=<id>`. The Christmas one
  (`ChristmasBanner.tsx`) is painted live with the Christmas theme's own art
  (`engine/themes/christmasBanner.js`, using christmas.js's exported `art`):
  red night, Himalaya, the tree and lodge on a snowy hill, boughs whose
  baubles swing and chime Jingle Bells, falling snow; a fine gold frame;
  "Make a Christmas gift" opens New gift on the Christmas ready-made. Words
  beside the scene from 1024 px, above it below that. Kept small (founder,
  5 Dec 2026: Home "feels like it's only made for gifts"): 240 px on a
  laptop, just the "Limited edition · N days left" line, the title and the
  buttons. And Home's start card ("What would you like to make?", Mood.tsx)
  offers both: "A gift" (the ready-made covers) and "A wedding invitation"
  (the two weddings as cards just like the gifts', each opening New
  invitation with it chosen: `preset` on NewInvitation; wide crops of the
  covers looked blurry and were dropped). (Making the नमस्ते band
  itself the Christmas night was tried the same day; the founder found it
  "way too much" and kept the card.) An entry may also give Home's top band a
  look for its season (`Band`, same heights as Banner.tsx, drawn instead of
  the lanterns; founder: "a custom theme for special occasions"); an entry can
  have a banner, a band, or both. Christmas's band (`ChristmasBand.tsx`,
  `engine/themes/christmasBand.js`) is only a touch: a deep wine-red painted
  night on lokta paper, soft out-of-focus fairy lights where the lanterns
  are, and a sparse snowfall. In Home's ready-made row (Mood.tsx), an
  in-season ready-made's end date hangs from its cover as an ornament
  (`limited/SeasonOrnament.tsx`: a cream gift tag on a gold thread, holly at
  Christmas) that swings back and forth all the time, as if in a breeze
  (`ornament-sway` in globals.css). (A gold glow behind the cover was tried and removed.)
- **Seasons** (`engine/page/seasons.js`): a theme or ready-made with
  `season: 'christmas'` can only be STARTED in its window (Christmas: 1 Dec –
  1 Jan, Nepal time), comes back each year, is listed first, with its end
  date as a swinging gift-tag ornament on its cover on Home and in New gift
  (`limited/SeasonOrnament.tsx`) and on its tile in the editor's Themes
  (`engine/components/shared/SeasonTag.jsx`, the engine's own copy, with
  `season-tag-sway` in engine/index.css); gifts made on it keep working for ever.
  `startableNow(list)` filters New gift, Home's ready-mades and the editor's
  Themes (which keeps the page's own theme).
- **New gift** (`components/home/NewGift.tsx`; founder, 4 Dec 2026: "with more
  themes it looks cluttered"): one row of ready-mades, each named by its
  occasion (Christmas, Love…), nothing more (the row scrolls sideways once
  more than fit). The themes are folded
  away under "Or start blank on a theme ›" (every theme but Plain has a
  ready-made on it), open already when New gift is opened with a theme chosen.
- **Song** (`blocks/song`, founder 3 Dec 2026): a wooden music box; tap to
  play (lid lifts, brass tree turns). One player for the page
  (`page/music.js`), so it plays while scrolling, with a round pause button
  in the corner (`page/FloatingPlayer.jsx`). Browsers play sound only after a
  tap and gifts open by themselves, so "start when they open the gift box"
  (on by default) has the gift box's first tap start it. Songs upload to
  Supabase Storage (`songs` bucket, the sender's own folder, 15 MB; migration
  `20261203120000_songs.sql`) through a one-time link from
  `app/projects/songs.ts`; the page keeps only the address. The engine gets
  the uploader as `<Editor uploads={{ song }}>` (`state/uploads.js`). If a
  theme's text colours change, list the old ones in its `oldInks`. Light painted
  on a half-clear canvas goes dull when printed on paper: paint it afterwards,
  underneath (`destination-over`), as `afterglow` and `lowSun` do.
- **Theme layer:** the live canvas is only as tall as the screen and follows the
  scroll (`ThemeLayer.jsx`): whole-page
  drawing every frame isn't possible there. Swiping scrolls; tapping bursts.
- **Home (`/home`)** (rebuilt 27 Nov 2026; the founder: used once in a while,
  a gift for an occasion, a wedding once in a lifetime, so no wall of
  numbers; then "childish, like a school project": redesigned on a Claude
  Design canvas, "Unwrap dashboard", https://claude.ai/artifact/5CPRBsnSjC7g65W6ZtVgP1).
  Look 4 from the canvas's "Premium Home" page (founder, 29 Nov 2026, after
  grey ("bland"), colour washes ("too much"), a Canva-like panel, ivory &
  plum, two columns ("offsetting") and an artwork hero; gradient glows "look
  AI generated"; fonts stay Hanken Grotesk only): a band across the top of
  deep plum with the wedding's painted lanterns, softened, and a paper grain
  (`home/Banner.tsx`; on Home it's short, `HOME_BAND`, and the cards start
  below it on the off-white, 30 Nov 2026, "not professional": cards cut by
  the band's edge, too many text sizes (now `PAGE_TITLE`, `CARD_TITLE`,
  `HEADING` in home/styles.ts), the numbers boxed, two reds, and "Start
  something new" repeating the buttons at the top, now gone), an edge-to-edge frosted glass bar on it with just the
  name and your initial (`home/GlassBar.tsx`), the greeting and Wedding
  invitation / New gift in white (`ON_DARK`, `ON_DARK_MAIN`), then white
  cards (`CARD`) on off-white (`bg-canvas`) rising over the band's edge: on
  the left what's happening (`Mood.tsx`: the cover, a coloured status line,
  the title, a sentence, 2–3 numbers in a boxed row, the buttons) and Yours
  (`Yours.tsx`); on the right Coming up. The Replies page has the same band and bar. Which
  card: a live wedding (pulsing Live; opens, coming, veg · non-veg, See
  replies), else a gift opened this week (sweet: "Soni opened your gift"),
  else one sent this week and not opened ("Sent · not opened yet"), else a
  special day within 30 days ("Soni's birthday is in 9 days" → the right
  ready-made, name filled in), else "Who deserves a little
  surprise?": every ready-made gift's cover in one row (two a row on a phone)
  is a button that opens New gift with it chosen, and under them "Remember a
  birthday or anniversary" (`AddDay.tsx`, also Coming up's "+ Add"); no
  buttons of its own (founder, 1 Dec 2026: they repeated the band's).
  Premium touches (1 Dec 2026): your Google photo in the corner
  (`home/Avatar.tsx`, from Supabase's avatar_url, only from
  *.googleusercontent.com, next.config's images; your initial if none), one
  card padding (`CARD_PAD`) and two picture shadows (`PICTURE`,
  `PICTURE_SMALL`) in home/styles.ts, buttons give a little when pressed,
  titles break into balanced lines, numbers with quiet words ("48 · 5 today",
  "20 veg · 11 non-veg"), Home's cards settle in one after another
  (`.settle-in`, `--i`, in the site's globals.css), and dialogs fade and grow
  in with the page behind blurred (`OPENING` in Dialog.tsx). A special day that is today sits at the
  top of Coming up as its own row (`home/TodayDay.tsx`, 30 Nov 2026): the
  cover of the ready-made that fits it (`READY_MADE_FOR` in lib/projects.ts,
  also used by Mood), "Today", whose day, and a full-width "Make a gift for
  Soni" that opens New gift with the name and that ready-made chosen. Once a
  gift for them exists (same "For" name, edited in the last 30 days:
  `giftsForToday` in home/page.tsx) the row follows it: Draft → "Publish and
  send" (the Publish box), changed since → "Publish changes", sent → "Copy the
  link again", opened → Details. Yours: a table (29 Nov 2026:
  a wall of covers "doesn't mean anything"): a small cover, the name and what
  it is ("Gift for Prabin", "Wedding invitation · Hindu Wedding"), a status
  (StatusMark: green live/opened, amber not opened yet, grey draft/ended), opens,
  edited, and the ··· menu (`YoursMenu.tsx`: Edit, Preview, Replies, Publish,
  Share link, Delete; also `statusOf`); a row opens its own page (below); sort by the headers;
  8 rows, then "Show all"; All · Gifts · Invitations tabs when there are
  both. Each row has a tick box (the header's ticks all in the tab; founder,
  5 Dec 2026: "delete multiple at once"); while any are ticked, "N selected ·
  Delete · Clear" takes the tabs' place, and Delete asks once (saying if any
  are live) and removes them together (`removeProjects` in
  app/projects/actions.ts → `deleteProjects`). The tick box is the site's own
  (`Tick` in Yours.tsx, all Tailwind but its `tick-pop` in globals.css: a
  soft rounded square that fills with ink, pops and draws its tick). The rows reach the card's edges
  (hover and ticked tints go edge to edge; DataTable's `edge`). On a phone
  only the tick box, the name and the menu show. The table is
  `components/DataTable.tsx`, reusable: TanStack Table (`@tanstack/react-table`)
  with the site's look; columns are TanStack `ColumnDef`s with
  `meta.className` (widths, "hidden sm:table-cell") and `meta.label`.
- **A gift's or invitation's own page** (`/gifts/[id]`, `/invitations/[id]`,
  `components/details/DetailsPage.tsx`, data from `lib/project-details.ts`;
  29 Nov 2026): same band and glass bar as Home; on the band how it is
  (StatusMark), its name, what it is, and Copy link / Publish, Publish
  changes, Edit, Preview, ··· (Share link, Delete) (`DetailActions.tsx`); a
  card with the cover and facts; one "How it's going" card: the numbers in a
  plain row (gift: opened, last, first; invitation: opened, replied, coming,
  blessings), the opens chart only with 5+ opens on 3+ days
  (`OpensChart.tsx`), and "What happened" (opens grouped by day, replies,
  blessings); for an invitation the blessings right under it (founder, 30 Nov 2026: they
  were "way down below") and the RSVP card full width below (`Replies.tsx` at `#replies`:
  coming per ceremony, every reply on the shared DataTable, CSV download;
  `/invitations/[id]/replies` redirects there). Before it's
  published: a line saying what will show. Blessings are kept for the couple:
  BlessingForm calls `bless` on RsvpContext → `sendBlessing`
  (app/projects/rsvp.ts) → `send_blessing`; hidden ones aren't listed.
- **Not looking AI-made** (founder, 29 Nov 2026, after
  https://blog.interfacekit.io/what-makes-a-website-look-ai-generated): no
  colour-glow gradients, small corners (30 Nov 2026, "the border radius is
  too much": 12 px cards and dialogs, 8 px buttons, fields and pictures; only
  the avatar and dots are round, home/styles.ts), no pills for labels (status is `components/StatusMark.tsx`:
  a dot and words, one colour per meaning everywhere: live green, waiting
  amber, quiet grey; lighter shades on the band), no tiles of numbers, no
  chart of nothing, fewer cards (Home's right column is one card, Coming up), one
  heading size (`HEADING` in home/styles.ts), shared components (DataTable,
  StatusMark), and loading screens (`home/LoadingPage.tsx`, `loading.tsx` on
  Home and the details pages).
- **RSVP** (27 Nov 2026). On the invitation itself: the gold RSVP button at
  the end of "Things to know" opens a sheet (`sections/details/RsvpForm.jsx`:
  plain and clean, one simple font in the invitation's night blue and soft
  gold; a fancy reply card with foil capitals was tried and rejected,
  founder 27 Nov 2026), Coming / Can't come: their name, how many are coming to
  each ceremony (0 = can't come), meals veg / non-veg (they follow the
  number of people), phone and a note (optional). Sent with `send_rsvp` (the
  database checks the ceremonies and the counts; at most 10 a reply on the
  open link) through `app/projects/rsvp.ts` → `lib/rsvp-store.ts`. The phone
  keeps the reply and its edit key (localStorage), so a guest who comes back
  sees "See you there" and can change it (the same row is updated). How the
  form gets what it needs: `CeremoniesContext` (GiftPage, from the events
  chapter; `ceremonies.js` for the server) and `RsvpContext` (only on a
  published link, `OpenPublished`); in a preview it says replies are
  collected once published. The couple: Home's live-wedding card shows
  opens, people coming, veg · non-veg and See replies; every invitation's
  ··· menu has Replies, which goes to the invitation's own page (`#replies`:
  `components/home/Replies.tsx`, the totals, each ceremony, every reply in a
  table and a CSV download).
  In the editor (Things to know): RSVP "On the invitation" (default,
  `rsvpMode: 'form'`) or "My own link" (`rsvpLink`, WhatsApp etc.; older
  invitations with a link keep it). Not yet: personal guest links (`guests`,
  `?to=`), closing the RSVP on a date (`rsvp_by` exists), reminders.
- **Links:** `/g/…` (gifts) and `/i/…` (invitations) open the built-in demos
  (`lib/demos.ts`) or else the published page (`open_page`), with a link
  preview worked out from it (`previewOf` in link-preview.ts).
- **Look** (founder, 25 Nov 2026: the first dashboard was "very very bad", the
  second "childish and trash"): Hanken Grotesk only, ink, plum (`wine`)
  for accents and what's in focus, `leaf` for live. No badges or
  boxes in boxes. Since 29 Nov 2026 Home is canvas look 4 (see Home above).
- **Database** (`supabase/migrations/20261126120000_first_tables.sql`, 26 Nov
  2026; applied to Supabase the same day; `projects` and publishing are used by
  the app, the rest (guests, RSVP, blessings, opens, media) not yet. Later
  files in supabase/migrations: drafts up to 10 MB; a code stays used even if
  its project is deleted (it used to be freed, so one code could be reused).
  House codes (`…_house_codes.sql`, 29 Nov 2026): a publish code that never
  runs out, tied to one account (`house_codes`, added by hand with psql,
  never written in this repository); publish() then records a used
  `HOUSE-…` activation code for that project.
  The database is reached through the IPv4 pooler: host
  `aws-1-ap-southeast-2.pooler.supabase.com`, port 5432, user
  `postgres.<project ref>`, password `SUPABASE_DB_PASSWORD` in .env.local (the
  direct `db.<ref>.supabase.co` is IPv6 only, unreachable from this Mac). Run
  new migrations with psql `--single-transaction`; there's no Supabase CLI
  here): `projects` (the page as one JSON document:
  `draft`, and `published`, the frozen copy people see), `activation_codes`
  (sold by hand; the first publish needs one of the right kind, after that the
  project keeps it), `media`, `guests` (personal links, `seats`), `rsvps` (one
  a household: phone, veg / non-veg counts, `edit_key` to change it) +
  `rsvp_events` (each ceremony: coming, how many), `blessings`, `opens`.
  Row-level security on everything: senders read and change only their own;
  `published`/`slug` only through `publish()`. Guests are never signed in and
  never touch a table: the server calls `open_page`, `note_open`, `send_rsvp`
  and `send_blessing` (security definer functions that check everything) with
  the publishable key, so there is no secret key in the app. RSVP happens on
  the invitation itself (founder: "no need to go to Viber or WhatsApp"): a
  "Reply by" date replaces the WhatsApp link; ceremonies need an `id` each in
  the events chapter for it (not added yet).
- **Planned:** photo uploads (Storage), guest links and RSVP, taking a link
  offline. No payment gateway. Database writes go through the
  server only.

Keep `README.md` and this file up to date.
