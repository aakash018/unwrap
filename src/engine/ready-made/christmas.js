// "A snowy night for you": a ready-made gift on the Christmas theme (a
// limited-time one: only startable 1 Dec – 1 Jan, page/seasons.js). Warm and
// playful, and laid out around surprises, not like the other gifts (founder,
// 3 Dec 2026: "Christmas is about gifts and surprises"). All of it can be
// changed, moved or removed once started.
//
// Down the page: Merry Christmas up front; a gift box with a snow globe in it
// (Christmas only: shake it); two Christmas crackers to pull (Christmas only:
// a bang, a crown, and a slip with a joke, then something just for them); our
// year in photos; a letter (from me, not Santa); then a nudge to play the
// baubles at the top, which chime "Jingle Bells" (themes/christmas.js); and a
// last line in the snow by the lodge. Three hidden stars lead to Santa;
// finding them all plays the whole song and brings him back with presents.

const SOFT = '#F6DCCF'; // body (cream on the red night)
const PALE = '#FFF4E2'; // headings and the lines that matter most
const GOLD = '#F3CF86';
const BERRY = '#C8262E'; // ribbon and wax seal
const SNOWY = '#8A1622'; // the last line, on the snow

const LEFT = { align: 'left' };
const text = (words, mobile, tablet, desktop, color = SOFT) => ({ type: 'text', mobile, tablet, desktop, props: { text: words, align: 'center', color } });
const heading = (words, mobile, tablet, desktop) => ({ type: 'heading', mobile, tablet, desktop, props: { text: words, align: 'center', color: PALE } });
const cracker = (message, mobile, tablet, desktop) => ({ type: 'cracker', mobile, tablet, desktop, props: { message } });
const secret = (message, mobile, tablet, desktop) => ({ type: 'secret', mobile, tablet, desktop, props: { message } });

// `to` and `from` are names; either may be missing. Each thing has its place on a
// phone (430 wide), a tablet (640) and a desktop (1200): [x, y, w, more].
export default function christmas({ to, from }) {
  const you = to || 'you';
  const dear = to || 'you';
  return [
    // ── Merry Christmas, first ──
    text('क्रिसमसको शुभकामना', [45, 380, 340], [120, 380, 400, { size: 19 }], [195, 268, 480, { size: 24, ...LEFT }], GOLD),
    heading(`Merry Christmas, ${you}`, [25, 416, 380], [40, 420, 560, { size: 58 }], [191, 312, 640, { size: 92, ...LEFT }]),
    text('The snow’s falling, the lights are on,\nand I saved the best present for you.', [45, 548, 340], [100, 560, 440, { size: 20 }], [195, 560, 520, { size: 23, ...LEFT }]),
    text('Three little stars are hidden in here. Find them all.', [45, 650, 340], [100, 690, 440], [195, 680, 520, { size: 18, ...LEFT }]),

    // ── the present: a snow globe ──
    text('Open this first.', [45, 714, 340], [100, 790, 440, { size: 21 }], [700, 380, 400, { size: 26 }], GOLD),
    { type: 'giftbox', mobile: [65, 800, 300], tablet: [170, 840, 300], desktop: [700, 440, 400], props: { present: 'globe', src: '', tag: `for ${you}`, ribbon: BERRY, petals: 'snow' } },
    text('Now give it a shake.', [45, 1250, 340], [100, 1290, 440, { size: 21 }], [700, 1010, 400, { size: 24 }], PALE),

    // ── crackers: pull them ──
    heading('Pull a cracker', [25, 1340, 380], [40, 1380, 560, { size: 50 }], [100, 1180, 1000, { size: 68 }]),
    text('Grab both ends. On three.', [45, 1404, 340], [100, 1446, 440, { size: 20 }], [300, 1270, 600, { size: 22 }]),
    cracker('What do snowmen eat for breakfast?\nSnowflakes.', [55, 1450, 320], [160, 1500, 320], [180, 1330, 380]),
    cracker(`The real present?\nAnother year with you, ${you}.`, [55, 1780, 320], [160, 1820, 320], [640, 1330, 380]),

    // ── our year ──
    heading('Our year', [25, 2140, 380], [40, 2180, 560, { size: 50 }], [40, 1800, 540, { size: 60 }]),
    {
      type: 'polaroids',
      mobile: [75, 2200, 280],
      tablet: [175, 2250, 290],
      desktop: [100, 1900, 420, { rotation: -3 }],
      props: {
        photos: [
          { id: 'one', src: '', caption: 'the best day' },
          { id: 'two', src: '', caption: 'you, being you' },
          { id: 'three', src: '', caption: 'more of this next year' },
        ],
      },
    },

    // ── a letter ──
    text('And a letter, from me.\n(Not Santa. He’s busy.)', [45, 2600, 340], [100, 2660, 440, { size: 20 }], [660, 1830, 460, { size: 24 }]),
    {
      type: 'letter',
      mobile: [65, 2680, 300],
      tablet: [170, 2740, 300],
      desktop: [670, 1910, 440, { rotation: 2 }],
      props: {
        message: `${dear},

Merry Christmas.

Somewhere between the busy weeks and the long nights, this year turned into one of my favourites, and it’s because of you.

Thank you for the small things: the messages that came at the right time, the patience on my worst days, the way you make an ordinary evening feel like an occasion.

I hope this Christmas is slow and warm, with good food, too many sweets, and people who love you all around.

I can’t wait for the next one with you.

क्रिसमसको शुभकामना, र धेरै माया,
${from || 'me'}`,
        envelopeColor: '#F4E6D2',
        sealColor: BERRY,
      },
    },

    // ── the music, hidden in the baubles ──
    heading('One more thing', [25, 3060, 380], [40, 3120, 560, { size: 50 }], [100, 2520, 1000, { size: 64 }]),
    text('Go back to the very top and tap the baubles,\none after another. Listen.', [45, 3124, 340], [100, 3186, 440, { size: 20 }], [300, 2606, 600, { size: 22 }], GOLD),

    // ── at the end, by the lodge ──
    heading('Come in from the cold', [25, 3300, 380], [40, 3360, 560, { size: 58 }], [100, 2820, 1000, { size: 88 }]),
    text(`The fire’s lit and there’s a seat for you.\nMerry Christmas, always.${from ? `\n\n— ${from}` : ''}`, [45, 3366, 340], [100, 3450, 440, { size: 20 }], [300, 2950, 600, { size: 24 }]),
    // at the very end, in the snow in front of the lodge
    text('क्रिसमस र नयाँ वर्षको शुभकामना\nMerry Christmas and a happy new year.', [45, 4150, 340], [130, 4230, 380, { size: 19 }], [400, 3780, 400, { size: 21 }], SNOWY),

    // ── hidden ──
    secret('You found one!\n\nTwo more. One is by the lodge, at the very end.', [352, 176, 44], [560, 170, 44], [1140, 640, 48]),
    secret('Best present this year? You. Obviously.', [380, 1720, 44], [590, 1760, 44], [18, 1500, 48]),
    secret('Tap the chimney, and keep an eye on the windows.\n\nThen tap Santa when he flies by.', [366, 3290, 44], [570, 3350, 44], [1120, 2800, 48]),
  ];
}
