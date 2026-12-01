// "The long way home": a ready-made gift on the Sorry theme (autumn dusk),
// for saying sorry properly. Sincere, not a joke; all of it can be changed,
// moved or removed once it's started. (Its id is still 'sorry-rain', from
// when the theme was rain: saved gifts and its cover use that id.)
//
// Down the page: the apology up front, a paper crane folded for them in a gift
// box, three things I should have said, some photos of better days, a letter,
// a voice note, a promise to scratch off, and a last line on the dark hill by
// the little house. Three hidden messages lead to its lit window, and finding
// them all makes the sun break through and the tree blossom (themes/sorry.js).

const SOFT = '#4A2E2A'; // body (warm dark ink on the dusk sky)
const PALE = '#33201D'; // headings and the lines that matter most
const WINE = '#7A2E2A'; // ribbon and wax seal
const CREAM = '#F6DCC0'; // the last line, on the dark hill

const LEFT = { align: 'left' };
const text = (words, mobile, tablet, desktop, color = SOFT) => ({ type: 'text', mobile, tablet, desktop, props: { text: words, align: 'center', color } });
const heading = (words, mobile, tablet, desktop) => ({ type: 'heading', mobile, tablet, desktop, props: { text: words, align: 'center', color: PALE } });
const sticky = (front, back, color, mobile, tablet, desktop) => ({ type: 'sticky', mobile, tablet, desktop, props: { front, back, color } });
const secret = (message, mobile, tablet, desktop) => ({ type: 'secret', mobile, tablet, desktop, props: { message } });

// `to` and `from` are names; either may be missing. Each thing has its place on a
// phone (430 wide), a tablet (640) and a desktop (1200): [x, y, w, more].
export default function sorry({ to, from }) {
  const you = to || 'you';
  const dear = to || 'you';
  return [
    // ── the apology, first ──
    text('माफ गर', [45, 380, 340], [120, 380, 400, { size: 19 }], [195, 268, 480, { size: 24, ...LEFT }]),
    heading(`I’m sorry, ${you}`, [25, 416, 380], [40, 420, 560, { size: 58 }], [191, 312, 640, { size: 92, ...LEFT }]),
    text('I’ve started this a dozen times.\nThis time I’m not going to stop halfway.', [45, 502, 340], [100, 514, 440, { size: 20 }], [195, 440, 520, { size: 23, ...LEFT }]),
    text('Three small lights are hidden in here. Take your time.', [45, 614, 340], [100, 654, 440], [195, 600, 520, { size: 18, ...LEFT }]),

    // ── a paper crane, folded for them ──
    text('I folded this for you. Slowly.', [45, 684, 340], [44, 860, 230, { size: 21, ...LEFT }], [90, 1130, 480, { size: 26, ...LEFT }]),
    { type: 'giftbox', mobile: [65, 790, 300], tablet: [276, 750, 340], desktop: [640, 880, 470], props: { present: 'crane', src: '', tag: `for ${you}`, ribbon: WINE, petals: 'autumn' } },
    text('With every fold,\nsomething I should have said.', [45, 1238, 340], [44, 930, 230, { size: 25, ...LEFT }], [90, 1196, 560, { size: 32, ...LEFT }], PALE),

    // ── three things I should have said ──
    heading('What I should have said', [25, 1306, 380], [40, 1320, 560, { size: 50 }], [100, 1690, 1000, { size: 68 }]),
    sticky('You were right to be hurt…', '…and I should have listened before I explained.', '#F3E3C8', [28, 1386, 226, { rotation: -4 }], [40, 1432, 250, { rotation: -4 }], [50, 1850, 300, { rotation: -5 }]),
    sticky('I’m not asking you to forget it…', '…only to let me show you it won’t happen again.', '#ECC9B0', [178, 1622, 226, { rotation: 3 }], [346, 1500, 250, { rotation: 3 }], [450, 1910, 300, { rotation: 2 }]),
    sticky('I miss us…', '…the easy way we were. I want to earn it back.', '#E9D3B4', [30, 1866, 226, { rotation: -2 }], [130, 1762, 250, { rotation: -2 }], [850, 1840, 300, { rotation: -3 }]),

    // ── photos of better days, with the letter beside them on a desktop ──
    heading('Us, on better days', [25, 2180, 380], [30, 2130, 330, { size: 44 }], [40, 2400, 540, { size: 58 }]),
    {
      type: 'polaroids',
      mobile: [75, 2240, 280],
      tablet: [40, 2240, 310, { rotation: -2 }],
      desktop: [100, 2500, 420, { rotation: -3 }],
      props: {
        photos: [
          { id: 'one', src: '', caption: 'you, mid-laugh' },
          { id: 'two', src: '', caption: 'the easy days' },
          { id: 'three', src: '', caption: 'I want more of these' },
        ],
      },
    },

    // ── the letter ──
    text('The rest is in here.', [45, 2640, 340], [330, 2556, 280, { size: 20 }], [660, 2470, 460, { size: 26 }]),
    {
      type: 'letter',
      mobile: [65, 2680, 300],
      tablet: [310, 2600, 310, { rotation: 2 }],
      desktop: [670, 2520, 440, { rotation: 2 }],
      props: {
        message: `${dear},

I’m sorry. Not “sorry, but”. Just sorry.

I hurt you, and I spent too long explaining myself when I should have been listening. You deserved better from me, and I knew it even while I was doing it.

I keep thinking about how you looked when I said it. I don’t want to be the reason you feel like that, not ever.

I’m not writing this to make it go away quickly. Take whatever time you need. I would rather wait than rush you.

What I can promise is this: I’ll listen first. I’ll say sorry sooner. And I’ll show you, not only tell you.

Whenever you’re ready, I’m here.

माफ गर, र मायासहित,
${from || 'me'}`,
        envelopeColor: '#F1DCC0',
        sealColor: WINE,
      },
    },

    // ── a voice note (receivers don’t see it until something’s recorded) ──
    { type: 'voice', mobile: [70, 3030, 290, { rotation: -1 }], tablet: [376, 3200, 240, { rotation: 3 }], desktop: [120, 3300, 340, { rotation: -3 }], props: { src: '', label: 'if you’d rather hear it in my voice' } },

    // ── a promise ──
    heading('A promise', [25, 3380, 380], [30, 3010, 330, { size: 46 }], [60, 3130, 540, { size: 60, ...LEFT }]),
    text('Hold me to it.', [45, 3438, 340], [30, 3072, 330], [62, 3206, 520, { size: 21, ...LEFT }]),
    {
      type: 'scratch',
      mobile: [55, 3480, 320],
      tablet: [30, 3140, 330, { rotation: -1 }],
      desktop: [630, 3110, 500, { rotation: 1 }],
      props: { hiddenText: 'From now on: I listen first,\nand I say sorry sooner.', coverText: 'scratch gently', resetKey: 0 },
    },

    // ── at the end, by the little house ──
    heading('When you’re ready', [25, 3790, 380], [40, 3540, 560, { size: 60 }], [100, 3720, 1000, { size: 92 }]),
    text(`Take all the time you need.\nI’ll be right here, with the light on.${from ? `\n\n— ${from}` : ''}`, [45, 3856, 340], [100, 3630, 440, { size: 20 }], [300, 3850, 600, { size: 24 }]),
    // at the very end, on the dark hill in front of the house
    text('पात झर्छ, फेरि पालुवा आउँछ\nLeaves fall. Spring comes back.', [45, 4540, 340], [150, 4330, 340, { size: 19 }], [430, 4580, 340, { size: 21 }], CREAM),

    // ── hidden ──
    secret('You found one.\n\nThere are two more. The last waits by the little house, at the very end.', [352, 176, 44], [560, 170, 44], [1140, 640, 48]),
    secret('I’m sorry I made you feel alone in it.\n\nYou weren’t. You won’t be.', [382, 3140, 44], [590, 2060, 44], [18, 2320, 48]),
    secret('Tap the lit window of the little house below.\n\nSomeone left a light on for you.', [366, 3790, 44], [570, 3040, 44], [1120, 3660, 48]),
  ];
}
