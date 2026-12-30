/** Everything the homepage says, in both languages. The markup is shared. */

import type { AppId } from './apps'

export type Body =
  | { kind: 'formula'; latex: string }
  | { kind: 'text'; text: string; lang?: string }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'code'; code: string; note: string }
  | { kind: 'answer'; steps: string[]; result: string }
  | { kind: 'colors'; colors: { hex: string; name: string }[] }
  | { kind: 'event'; title: string; when: string; where: string; month: string; day: string; /** For the calendar file. */ start: string }

export interface Result {
  app: AppId
  body: Body
}

/** What an app's buttons say; the first is the one Enter presses. */
export interface AppText {
  name: string
  primary: string
  secondary?: string
}

/** The marking tools, in the app's order. Those that are alike share a button. */
export const TOOLS = [
  ['rectangle', 'ellipse'], ['arrow', 'line'], ['brush', 'highlighter'], ['text'], ['counter'], ['mosaic', 'spotlight']
] as const
export type Tool = (typeof TOOLS)[number][number]
/** The rest of the toolbar: what else can be done with a capture. */
export type Extra = 'qr' | 'long' | 'record' | 'pin' | 'save' | 'more' | 'recognize'

export type SnipId = 'menu' | 'formula' | 'code' | 'table' | 'geometry' | 'error' | 'headline'

export interface Content {
  lang: string
  home: string
  nav: { guide: string; faq: string; language: string; languageLink: string; download: string; menu: string }
  apps: Record<Exclude<AppId, 'gif' | 'qr'>, AppText>
  card: {
    recognizing: string
    reading: string
    copied: string
    replace: string
    pin: string
    unpin: string
    close: string
    nothing: string
  }
  /** The frame rests around the word in brackets. */
  hero: {
    title: string
    lede: string
    download: string
    downloadFor: string
    /** Under the button: `free`, then the systems it does not name, or all of them. */
    note: { free: string; also: string; all: string }
    region: string
  }
  objects: Record<Exclude<SnipId, 'headline'>, string>
  snips: Record<SnipId, Result[]>
  tools: {
    title: string
    lede: string
    hint: string
    hintTouch: string
    toolbar: string
    names: Record<Tool, string>
    undo: string
    clear: string
    qr: string
    long: string
    record: string
    pin: string
    save: string
    more: string
    recognize: string
    /** What each of these does, and whether this page can show it. */
    about: Record<Extra, string>
    demo: string
    noDemo: string
    try: string
    back: string
    /** What the text tool writes. */
    note: string
    hide: string
    hidden: string
    /** What else there is without a model. */
    facts: { icon: 'hide' | 'copy' | 'text'; name: string; text: string }[]
    order: {
      picture: string
      title: string
      placed: string
      arrives: string
      items: { name: string; each: string; qty: string; price: string }[]
      total: [string, string]
      to: string
      name: string
      address: string
      details: { label: string; value: string }[]
    }
  }
  see: { title: string; lede: string; from: string; to: string; rows: { app: AppId; from: string; to: string }[] }
  one: { title: string; lede: string; poster: string; results: (Result & { spots: string })[] }
  place: {
    title: string
    lede: string
    cases: { app: 'translate' | 'rewrite' | 'answer'; source: string; sourceLang?: string; result: string; replaces: boolean }[]
  }
  long: {
    title: string
    lede: string
    ready: string
    capturing: string
    scrolling: string
    paused: string
    done: string
    auto: string
    pause: string
    resume: string
    image: string
  }
  rec: {
    title: string
    lede: string
    picture: string
    start: string
    pause: string
    resume: string
    finish: string
    discard: string
    saved: string
    /** The folder on macOS, and elsewhere. */
    folders: [string, string]
    gif: string
    gifSaved: string
    again: string
  }
  pin: { title: string; lede: string; sheet: string; keys: { name: string; key: string }[]; pinned: string }
  versus: {
    title: string
    lede: string
    chat: string
    rows: { name: string; chat: string; snippai: string }[]
    both: string
    link: string
  }
  yours: { title: string; lede: string; rows: { name: string; text: string; link?: string; linkText?: string }[] }
  end: { slogan: string; title: string; lede: string; install: string }
  footer: { groups: { name: string; links: { text: string; href: string }[] }[]; license: string }
}

const REPO = 'https://github.com/xyTom/snippai'
const RELEASES = `${REPO}/releases/latest`

const LATEX = 'e^{i\\varphi} = \\cos\\varphi + i\\sin\\varphi'

const FLATTEN = `def flatten(xs):
    for x in xs:
        if isinstance(x, list):
            yield from flatten(x)
        else:
            yield x`

const MENU = `Les plats
Blanquette de veau à l’ancienne  24
Sole meunière, pommes vapeur  32

Les desserts
Tarte fine aux pommes  10
Île flottante  9`

const POSTER = `光と余白
光を素材とする六つの部屋
2027年3月12日（金）–5月30日（日）
午前10時–午後6時
オープニングトーク 3月12日 18:30
水辺の美術館 京都`

const ERROR = 'connect ECONNREFUSED 127.0.0.1:5432'

const ENGLISH_SOURCE =
  'This paragraph was written in English. Select it, press the shortcut, and the translation takes its place. No copying, no pasting, no second tab.'

export const en: Content = {
  lang: 'en',
  home: '/',
  nav: {
    guide: 'Guide',
    faq: 'FAQ',
    language: '中文',
    languageLink: '/zh/',
    download: 'Download',
    menu: 'Main'
  },
  apps: {
    answer: { name: 'Answer', primary: 'Copy answer', secondary: 'Save as .md' },
    text: { name: 'Text', primary: 'Copy text', secondary: 'Save as .txt' },
    translate: { name: 'Translate', primary: 'Copy translation' },
    table: { name: 'Table', primary: 'Copy table', secondary: 'Save for Excel' },
    formula: { name: 'Formula', primary: 'Copy LaTeX', secondary: 'Save as SVG' },
    code: { name: 'Code', primary: 'Copy code', secondary: 'Save as file' },
    color: { name: 'Color', primary: 'Copy all colors', secondary: 'Copy as CSS' },
    calendar: { name: 'Calendar', primary: 'Add to calendar', secondary: 'Copy event' },
    rewrite: { name: 'Rewrite', primary: 'Copy rewrite' }
  },
  card: {
    recognizing: 'Recognizing…',
    reading: 'Reading the selection…',
    copied: 'Copied',
    replace: 'Replace selection',
    pin: 'Pin to screen',
    unpin: 'Unpin',
    close: 'Close',
    nothing: 'Nothing was recognized.'
  },
  hero: {
    title: 'A screenshot tool,\n[with answers built in.]',
    lede: 'Anything on your screen, ready to use in one snip.',
    download: 'Free download',
    downloadFor: 'Free download for {os}',
    note: { free: 'Free to use', also: 'Also for', all: 'For' },
    region: 'Live demo. Drag over a document, or press Enter on one, to capture it.'
  },
  objects: {
    menu: 'Snip the French menu',
    formula: 'Snip the formula in the textbook',
    code: 'Snip the code in the paused video',
    table: 'Snip the scanned table',
    geometry: 'Snip the geometry problem',
    error: 'Snip the error message'
  },
  snips: {
    menu: [
      {
        app: 'translate',
        body: {
          kind: 'text',
          text: 'Mains\nVeal stewed in white sauce  24\nSole in browned butter, steamed potatoes  32\n\nDesserts\nThin apple tart  10\nFloating island: meringue on custard  9'
        }
      },
      { app: 'text', body: { kind: 'text', text: MENU, lang: 'fr' } }
    ],
    formula: [
      { app: 'formula', body: { kind: 'formula', latex: LATEX } },
      {
        app: 'answer',
        body: {
          kind: 'text',
          text: 'Euler’s formula. Raising e to an imaginary power walks around the unit circle: the real part is the cosine of the angle, the imaginary part is the sine.'
        }
      }
    ],
    code: [
      {
        app: 'code',
        body: {
          kind: 'code',
          code: FLATTEN,
          note: 'A recursive generator. It walks a nested list and yields every value in order, however deep the nesting goes.'
        }
      },
      { app: 'text', body: { kind: 'text', text: FLATTEN } }
    ],
    table: [
      {
        app: 'table',
        body: {
          kind: 'table',
          head: ['Planet', 'Diameter, km', 'Gravity, m/s²', 'Moons'],
          rows: [
            ['Mercury', '4,879', '3.7', '0'],
            ['Venus', '12,104', '8.9', '0'],
            ['Earth', '12,756', '9.8', '1'],
            ['Mars', '6,792', '3.7', '2']
          ]
        }
      },
      {
        app: 'answer',
        body: {
          kind: 'text',
          text: 'The four inner planets compared. Venus is almost Earth’s twin in size and gravity. Mars is about half as wide as Earth, and pulls about as hard as Mercury.'
        }
      }
    ],
    geometry: [
      {
        app: 'answer',
        body: {
          kind: 'answer',
          steps: [
            'AB is a diameter, so the angle at C is a right angle: ∠ACB = 90°.',
            'The angles of a triangle add up to 180°, so ∠ABC is 180° − 90° − 32°.'
          ],
          result: '∠ABC = 58°'
        }
      },
      {
        app: 'text',
        body: {
          kind: 'text',
          text: 'AB is a diameter of the circle with center O, and ∠CAB = 32°. Find ∠ABC.'
        }
      }
    ],
    error: [
      {
        app: 'answer',
        body: {
          kind: 'text',
          text: 'Nothing is listening on port 5432, the default port for PostgreSQL. The database is probably not running. Start it, or check the host and port in your connection string.'
        }
      },
      { app: 'text', body: { kind: 'text', text: ERROR } }
    ],
    headline: [{ app: 'text', body: { kind: 'text', text: 'A screenshot tool, with answers built in.' } }]
  },
  tools: {
    title: 'A great screenshot\ntool first.',
    lede: 'Draw arrows, number steps, and hide private info. Ready out of the box, no account needed.',
    hint: 'Pick a tool and draw on the capture.',
    hintTouch: 'Tap a tool to see what it does.',
    toolbar: 'Capture tools',
    names: {
      rectangle: 'Rectangle',
      ellipse: 'Ellipse',
      line: 'Line',
      arrow: 'Arrow',
      brush: 'Brush',
      highlighter: 'Highlighter',
      text: 'Text',
      counter: 'Counter',
      spotlight: 'Spotlight',
      mosaic: 'Mosaic'
    },
    undo: 'Undo',
    clear: 'Clear',
    qr: 'QR code',
    long: 'Long screenshot',
    record: 'Record screen',
    pin: 'Pin to screen',
    save: 'Save',
    more: 'More',
    recognize: 'Recognize',
    about: {
      qr: 'Reads QR codes, even offline.',
      long: 'Stitches a scrolling page into one image.',
      record: 'Records the area. A short clip can become a GIF.',
      pin: 'Keeps the capture above your other windows.',
      save: 'Saves the capture as an image.',
      more: 'Redo, Capture only and Edit are in here.',
      recognize: 'Turns the capture into a result you can use.'
    },
    demo: 'Live demo further down.',
    noDemo: 'No live demo. Try it in the app.',
    try: 'Try it',
    back: 'Back to the toolbar',
    note: 'I ordered one',
    hide: 'Hide private info',
    hidden: '{n} hidden. Check for anything missed.',
    facts: [
      {
        icon: 'hide',
        name: 'Private info, covered in one click',
        text: 'Phone numbers, email addresses, ID and card numbers and API keys are found on your own computer. The image is not uploaded.'
      },
      {
        icon: 'copy',
        name: 'Just the picture, if that’s all you want',
        text: 'Choose Capture only. The picture is on your clipboard, and nothing is sent to AI.'
      },
      {
        icon: 'text',
        name: 'Text and QR codes, offline',
        text: 'Read English, Chinese, Japanese, most Latin-script text, and QR codes right on your computer.'
      }
    ],
    order: {
      picture: 'A captured order page with a mistake in it',
      title: 'Order 20418',
      placed: 'Placed on March 14',
      arrives: 'Arrives March 18 to 20',
      items: [
        { name: 'Desk lamp', each: '$48.00 each', qty: '× 2', price: '$96.00' },
        { name: 'Dotted notebook', each: '$14.00 each', qty: '× 1', price: '$14.00' }
      ],
      total: ['Total', '$110.00'],
      to: 'Deliver to',
      name: 'Maya Lindqvist',
      address: '18 Harbor Street',
      details: [
        { label: 'Phone', value: '(212) 555-0147' },
        { label: 'Email', value: 'maya@example.com' },
        { label: 'Paid with', value: '4000 1234 5678 9010' }
      ]
    }
  },
  see: {
    title: 'Need an answer?\nPress Enter.',
    lede: 'Snippai looks at what you captured and gives it back in a form you can use. One more Enter copies it.',
    from: 'You see',
    to: 'You get',
    rows: [
      { app: 'formula', from: 'A formula', to: 'LaTeX' },
      { app: 'table', from: 'A table', to: 'an Excel file' },
      { app: 'translate', from: 'A French menu', to: 'your language' },
      { app: 'answer', from: 'A hard question', to: 'worked steps' },
      { app: 'code', from: 'Code in a video', to: 'code you can paste' },
      { app: 'calendar', from: 'A poster', to: 'a calendar event' },
      { app: 'color', from: 'A design', to: 'its colors' },
      { app: 'qr', from: 'A QR code', to: 'the link in it' },
      { app: 'text', from: 'Unselectable text', to: 'plain text' }
    ]
  },
  one: {
    title: 'One snip.\nEvery answer in it.',
    lede: 'Snippai picks the right app for what you captured. Then switch as often as you like. This poster is a translation, an event, a palette and plain text.',
    poster: 'A Japanese exhibition poster, captured',
    results: [
      {
        app: 'translate',
        spots: 'title',
        body: {
          kind: 'text',
          text: 'Light and Negative Space\nSix rooms made of light\nMarch 12 – May 30, 2027\n10 am – 6 pm\nOpening talk: March 12, 6:30 pm\nWaterside Museum, Kyoto'
        }
      },
      {
        app: 'calendar',
        spots: 'date',
        body: {
          kind: 'event',
          month: 'Mar',
          day: '12',
          start: '20270312T183000',
          title: 'Opening talk: Light and Negative Space',
          when: 'Friday, March 12, 2027, 6:30 pm',
          where: 'Waterside Museum, Kyoto'
        }
      },
      {
        app: 'color',
        spots: 'color',
        body: {
          kind: 'colors',
          colors: [
            { hex: '#17104A', name: 'Wall' },
            { hex: '#6D1F8C', name: 'Outer frame' },
            { hex: '#E0356B', name: 'Middle frame' },
            { hex: '#FF8A4C', name: 'Inner frame' },
            { hex: '#FFC47E', name: 'Threshold' },
            { hex: '#FFE3B8', name: 'Opening' }
          ]
        }
      },
      { app: 'text', spots: 'text', body: { kind: 'text', text: POSTER, lang: 'ja' } },
      {
        app: 'answer',
        spots: 'image',
        body: {
          kind: 'text',
          text: 'A poster for a light installation. Nested rectangles glow from violet through crimson to pale peach, like a doorway lit from behind. The Japanese title runs down the left side in heavy brush-like type.'
        }
      }
    ]
  },
  long: {
    title: 'Keep scrolling.',
    lede: 'As the page moves, Snippai stitches it into one long screenshot.',
    ready: 'Scroll the page to start',
    capturing: 'Capturing',
    scrolling: 'Auto-scrolling',
    paused: 'Paused · scroll manually',
    done: 'One image, start to end',
    auto: 'Auto-scroll',
    pause: 'Pause',
    resume: 'Resume',
    image: 'Done'
  },
  rec: {
    title: 'If it moves,\nrecord it.',
    lede: 'Record an area, a window or the whole screen, with your microphone if you want it. A clip of up to 60 seconds can become a GIF.',
    picture: 'A sunset over the sea, playing in a loop',
    start: 'Start recording',
    pause: 'Pause',
    resume: 'Resume',
    finish: 'Finish',
    discard: 'Discard recording',
    saved: 'Saved to {folder}/Snippai',
    folders: ['Movies', 'Videos'],
    gif: 'Convert to GIF',
    gifSaved: 'GIF saved next to it',
    again: 'Record again'
  },
  place: {
    title: 'Or just select it.',
    lede: 'For text you can already highlight, skip the screenshot. Press a shortcut, then replace the original in place.',
    cases: [
      {
        app: 'translate',
        sourceLang: 'ja',
        source:
          'この段落は日本語で書かれていました。選択してショートカットを押すと、訳文がそのまま原文と入れ替わります。コピーも貼り付けも、別のタブも要りません。',
        result:
          'This paragraph was written in Japanese. Select it, press the shortcut, and the translation takes its place. No copying, no pasting, no second tab.',
        replaces: true
      },
      {
        app: 'rewrite',
        source:
          'hey so i was thinking maybe we should probably move the meeting?? its kind of a lot this week and im not sure everyone can actually make it',
        result: 'Could we move the meeting? This week is full, and I’m not sure everyone can make it.',
        replaces: true
      },
      {
        app: 'answer',
        source:
          'The Licensee shall indemnify and hold harmless the Licensor from and against any and all claims arising out of the Licensee’s use of the Work.',
        result:
          'If someone sues over how you use the work, you pay for it. The person who licensed it to you is protected from those costs.',
        replaces: false
      }
    ]
  },
  pin: {
    title: 'Pin it.\nIt stays put.',
    lede: 'Any capture can float above your other windows while you work. Pin this one and it will follow you down the page.',
    sheet: 'Shortcuts',
    pinned: 'Pinned. Keep going.',
    keys: [
      { name: 'Snip an area', key: 'A' },
      { name: 'Snip the whole screen', key: 'F' },
      { name: 'Use selected text', key: 'Space' },
      { name: 'Pin the capture', key: 'P' },
      { name: 'Hide or show pins', key: 'H' }
    ]
  },
  versus: {
    title: 'Can’t I just drag it\ninto ChatGPT?',
    lede: 'You can. If you ask about a picture now and then, that is all you need. Snippai is for people who take screenshots all day.',
    chat: 'In a chat',
    rows: [
      {
        name: 'What you capture',
        chat: 'The window in front, or a picture you drag in',
        snippai: 'Any area, a window, the whole screen, or a page as long as you can scroll'
      },
      {
        name: 'Where the result goes',
        chat: 'Into the conversation. You carry it back.',
        snippai: 'Beside the capture. Copy it, export it to Excel, add it to your calendar, or let it replace the text you selected.'
      },
      {
        name: 'Private info',
        chat: 'Sent as it is, unless you cover it first',
        snippai: 'Found and covered in one click before you send. Text and QR codes can be read on your own computer.'
      },
      {
        name: 'Model',
        chat: 'OpenAI’s',
        snippai: 'ChatGPT, Claude, Gemini, DeepSeek and more, or one on your own computer'
      },
      {
        name: 'When you don’t need AI',
        chat: 'Not what it’s for',
        snippai: 'Arrows, numbered steps, long screenshots, recordings, GIFs and pins'
      }
    ],
    both: 'You don’t have to choose. Snippai can run on the ChatGPT plan you already have.',
    link: 'Connect ChatGPT'
  },
  yours: {
    title: 'It waits for you.',
    lede: 'Snippai reads your screen or selection only when you press the keys. A capture you ask about goes to the AI you chose. Usage statistics never include it.',
    rows: [
      {
        name: 'Model',
        text: 'Sign in with ChatGPT, or use a key from almost any provider. A model on your own machine works too.',
        link: '/guide/ai-providers',
        linkText: 'Use your own AI'
      },
      {
        name: 'Apps',
        text: 'Every kind of result comes from an app. Describe the one you are missing, and AI builds it.',
        link: '/guide/make-apps',
        linkText: 'Make an app'
      },
      {
        name: 'Private info',
        text: 'Phone numbers, email addresses, card numbers and API keys can be covered on your computer before a capture is sent.',
        link: '/guide/capture#hide-private-information',
        linkText: 'How it works'
      },
      { name: 'Records', text: 'Off until you turn it on. Then it is kept on your device and never uploaded.' },
      { name: 'Keys', text: 'API keys are encrypted by your system’s secure storage and stay on your device.' },
      { name: 'Account', text: 'Optional. Every capture and recognition feature works without one.' }
    ]
  },
  end: {
    slogan: 'Snip anything.\nSolve everything.',
    title: 'Your turn.',
    lede: 'Install it, press the keys, draw a box.',
    install: 'How to install'
  },
  footer: {
    groups: [
      {
        name: 'Snippai',
        links: [
          { text: 'Download', href: RELEASES },
          { text: 'Installation', href: '/guide/installation' },
          { text: 'Getting started', href: '/guide/getting-started' }
        ]
      },
      {
        name: 'Learn',
        links: [
          { text: 'Taking screenshots', href: '/guide/capture' },
          { text: 'Apps', href: '/guide/recognition-modes' },
          { text: 'Settings', href: '/guide/settings' }
        ]
      },
      {
        name: 'Help',
        links: [
          { text: 'FAQ', href: '/guide/faq' },
          { text: 'Report an issue', href: `${REPO}/issues/new` },
          { text: 'GitHub', href: REPO }
        ]
      }
    ],
    license: 'Snippai for macOS, Windows and Linux'
  }
}

/**
 * House style for the Chinese homepage: no full stops (。), and headlines without
 * line breaks. Clauses are joined with commas; `Say` wraps lines after them.
 */
export const zh: Content = {
  lang: 'zh-CN',
  home: '/zh/',
  nav: {
    guide: '使用指南',
    faq: '常见问题',
    language: 'English',
    languageLink: '/',
    download: '下载',
    menu: '主导航'
  },
  apps: {
    answer: { name: '回答', primary: '复制回答', secondary: '保存为 .md' },
    text: { name: '文本', primary: '复制文字', secondary: '保存为 .txt' },
    translate: { name: '翻译', primary: '复制译文' },
    table: { name: '表格', primary: '复制表格', secondary: '保存为 Excel' },
    formula: { name: '公式', primary: '复制 LaTeX', secondary: '保存为 SVG' },
    code: { name: '代码', primary: '复制代码', secondary: '保存为文件' },
    color: { name: '颜色', primary: '复制全部颜色', secondary: '复制为 CSS' },
    calendar: { name: '日程', primary: '添加到日历', secondary: '复制日程' },
    rewrite: { name: '改写', primary: '复制改写结果' }
  },
  card: {
    recognizing: '正在识别……',
    reading: '正在读取选中文字……',
    copied: '已复制',
    replace: '替换选中文字',
    pin: '固定到屏幕',
    unpin: '取消固定',
    close: '关闭',
    nothing: '没有识别到内容'
  },
  hero: {
    title: '截图，[自带答案]',
    lede: '屏幕上的任何内容，框一下就能用',
    download: '免费下载',
    downloadFor: '免费下载 {os} 版',
    note: { free: '免费使用', also: '也支持', all: '支持' },
    region: '可操作的演示：拖动框选一份材料，或在材料上按回车键截取'
  },
  objects: {
    menu: '截取法语菜单',
    formula: '截取课本里的公式',
    code: '截取暂停视频里的代码',
    table: '截取扫描的表格',
    geometry: '截取几何题',
    error: '截取报错信息'
  },
  snips: {
    menu: [
      {
        app: 'translate',
        body: {
          kind: 'text',
          text: '主菜\n传统白汁炖小牛肉  24\n黄油香煎龙利鱼配蒸土豆  32\n\n甜点\n苹果薄塔  10\n漂浮之岛（蛋奶酱配蛋白霜）  9'
        }
      },
      { app: 'text', body: { kind: 'text', text: MENU, lang: 'fr' } }
    ],
    formula: [
      { app: 'formula', body: { kind: 'formula', latex: LATEX } },
      {
        app: 'answer',
        body: {
          kind: 'text',
          text: '欧拉公式：e 的虚数次幂相当于沿单位圆转动，实部是角度的余弦，虚部是角度的正弦'
        }
      }
    ],
    code: [
      {
        app: 'code',
        body: {
          kind: 'code',
          code: FLATTEN,
          note: '一个递归生成器，遍历嵌套列表，不管嵌套多深，都会按顺序逐个产出里面的值'
        }
      },
      { app: 'text', body: { kind: 'text', text: FLATTEN } }
    ],
    table: [
      {
        app: 'table',
        body: {
          kind: 'table',
          head: ['Planet', 'Diameter, km', 'Gravity, m/s²', 'Moons'],
          rows: [
            ['Mercury', '4,879', '3.7', '0'],
            ['Venus', '12,104', '8.9', '0'],
            ['Earth', '12,756', '9.8', '1'],
            ['Mars', '6,792', '3.7', '2']
          ]
        }
      },
      {
        app: 'answer',
        body: {
          kind: 'text',
          text: '四颗内行星的对比：金星的大小和重力都和地球很接近，火星的直径约为地球的一半，重力和水星差不多'
        }
      }
    ],
    geometry: [
      {
        app: 'answer',
        body: {
          kind: 'answer',
          steps: ['AB 是直径，所以 C 处的圆周角是直角：∠ACB = 90°', '三角形内角和为 180°，所以 ∠ABC = 180° − 90° − 32°'],
          result: '∠ABC = 58°'
        }
      },
      {
        app: 'text',
        body: {
          kind: 'text',
          text: 'AB is a diameter of the circle with center O, and ∠CAB = 32°. Find ∠ABC.'
        }
      }
    ],
    error: [
      {
        app: 'answer',
        body: {
          kind: 'text',
          text: '5432 端口上没有服务在监听，这是 PostgreSQL 的默认端口，多半是数据库没有启动，先启动它，或检查连接字符串里的主机和端口'
        }
      },
      { app: 'text', body: { kind: 'text', text: ERROR } }
    ],
    headline: [{ app: 'text', body: { kind: 'text', text: '截图，自带答案' } }]
  },
  tools: {
    title: '好用，从截图本身开始',
    lede: '画箭头、标序号、一键打码，日常截图开箱就能用',
    hint: '选一个工具，直接在图上画',
    hintTouch: '点一个工具，看看它的效果',
    toolbar: '截图工具',
    names: {
      rectangle: '矩形',
      ellipse: '椭圆',
      line: '直线',
      arrow: '箭头',
      brush: '画笔',
      highlighter: '荧光笔',
      text: '文字',
      counter: '序号',
      spotlight: '聚光灯',
      mosaic: '马赛克'
    },
    undo: '撤销',
    clear: '清除',
    qr: '二维码',
    long: '长截图',
    record: '录屏',
    pin: '固定到屏幕',
    save: '保存',
    more: '更多',
    recognize: '识别',
    about: {
      qr: '识别截图里的二维码，不联网也能用',
      long: '滚动页面，自动拼成一张长图',
      record: '录下选中的区域，还能转成 GIF',
      pin: '让截图一直浮在其他窗口前面',
      save: '把截图保存为图片文件',
      more: '重做、仅截图和编辑都在这里',
      recognize: '认出截到的内容，直接给出能用的结果'
    },
    demo: '下方有在线演示，可以动手试',
    noDemo: '没有在线演示，下载后就能体验',
    try: '去试试',
    back: '回到截图工具',
    note: '我只买了一盏',
    hide: '自动打码',
    hidden: '已遮住 {n} 处，请检查有无遗漏',
    facts: [
      {
        icon: 'hide',
        name: '隐私信息，一键打码',
        text: '手机号、卡号、密钥等在本机识别，不上传'
      },
      {
        icon: 'copy',
        name: '纯截图模式，直接进剪贴板',
        text: '选“仅截图”，截完即复制，不经过任何云端'
      },
      {
        icon: 'text',
        name: '文字和二维码，离线也能读',
        text: '中、英、日文都能认，不联网也能在本机直接识别'
      }
    ],
    order: {
      picture: '一张截取的订单页面，数量有误',
      title: '订单 20418',
      placed: '3月14日下单',
      arrives: '预计 3月18日至20日送达',
      items: [
        { name: '黄铜台灯', each: '单价 ¥268', qty: '× 2', price: '¥536' },
        { name: '点阵笔记本', each: '单价 ¥32', qty: '× 1', price: '¥32' }
      ],
      total: ['合计', '¥568'],
      to: '收货信息',
      name: '林一',
      address: '海港路 18 号',
      details: [
        { label: '手机', value: '138 0000 0147' },
        { label: '邮箱', value: 'linyi@example.com' },
        { label: '付款卡', value: '6222 0000 0000 0147' }
      ]
    }
  },
  see: {
    title: '想知道答案，按回车',
    lede: '它会认出你截的是什么，结果出来后按回车就能复制',
    from: '截到',
    to: '得到',
    rows: [
      { app: 'formula', from: '公式', to: 'LaTeX' },
      { app: 'table', from: '表格', to: 'Excel 文件' },
      { app: 'translate', from: '法语菜单', to: '中文译文' },
      { app: 'answer', from: '不会的题', to: '解题过程' },
      { app: 'code', from: '视频里的代码', to: '能粘贴的代码' },
      { app: 'calendar', from: '海报', to: '日程' },
      { app: 'color', from: '设计稿', to: '配色方案' },
      { app: 'qr', from: '二维码', to: '里面的链接' },
      { app: 'text', from: '不让复制的网页', to: '纯文本' }
    ]
  },
  one: {
    title: '截一次，全都有',
    lede: '同一张海报，译文、日程、配色、文本随时切换',
    poster: '一张被截取的日语展览海报',
    results: [
      {
        app: 'translate',
        spots: 'title',
        body: {
          kind: 'text',
          text: '光与留白\n以光为材料的六个房间\n2027年3月12日（周五）– 5月30日（周日）\n上午10点 – 下午6点\n开幕讲座：3月12日 18:30\n水边美术馆，京都'
        }
      },
      {
        app: 'calendar',
        spots: 'date',
        body: {
          kind: 'event',
          month: '3月',
          day: '12',
          start: '20270312T183000',
          title: '开幕讲座：光与留白',
          when: '2027年3月12日 星期五 18:30',
          where: '水边美术馆，京都'
        }
      },
      {
        app: 'color',
        spots: 'color',
        body: {
          kind: 'colors',
          colors: [
            { hex: '#17104A', name: '墙面' },
            { hex: '#6D1F8C', name: '外框' },
            { hex: '#E0356B', name: '中框' },
            { hex: '#FF8A4C', name: '内框' },
            { hex: '#FFC47E', name: '门槛' },
            { hex: '#FFE3B8', name: '开口' }
          ]
        }
      },
      { app: 'text', spots: 'text', body: { kind: 'text', text: POSTER, lang: 'ja' } },
      {
        app: 'answer',
        spots: 'image',
        body: {
          kind: 'text',
          text: '一张灯光装置展的海报：层层嵌套的矩形从紫色、绯红渐变到浅桃色，像一扇从背后被照亮的门，日文标题以厚重的明朝体竖排在左侧'
        }
      }
    ]
  },
  long: {
    title: '继续往下滑',
    lede: '滚动页面，自动拼成一张长图',
    ready: '滚动页面，开始截取',
    capturing: '正在截取',
    scrolling: '正在自动滚动',
    paused: '已暂停 · 可手动滚动',
    done: '从头到尾，一整张图',
    auto: '自动滚动',
    pause: '暂停',
    resume: '继续',
    image: '完成'
  },
  rec: {
    title: '会动的，就录下来',
    lede: '区域、窗口、全屏都能录，60 秒以内还能转成 GIF',
    picture: '循环播放的海上日落',
    start: '开始录制',
    pause: '暂停',
    resume: '继续',
    finish: '完成',
    discard: '放弃录制',
    saved: '已保存到 {folder}/Snippai',
    folders: ['影片', '视频'],
    gif: '转为 GIF',
    gifSaved: 'GIF 已保存在录屏旁边',
    again: '再录一次'
  },
  place: {
    title: '选中文字，直接处理',
    lede: '不用截图、不用来回复制，按下快捷键就地替换',
    cases: [
      {
        app: 'translate',
        sourceLang: 'en',
        source: ENGLISH_SOURCE,
        result: '这段话原本是英文，选中它，按下快捷键，译文就直接换掉了原文，不用复制，不用粘贴，也不用再开一个标签页',
        replaces: true
      },
      {
        app: 'rewrite',
        source: '那个我觉得吧咱们这周的会是不是可以考虑往后挪一挪，感觉大家这周都挺忙的，可能也不一定都能来',
        result: '这周大家都比较忙，不一定都能到场，会议可以往后挪一挪吗？',
        replaces: true
      },
      {
        app: 'answer',
        source: '被许可人应就其使用本作品所引起的一切索赔，向许可人作出赔偿并使其免受损害',
        result: '如果有人因为你使用这件作品的方式提出索赔，费用由你承担，授权给你的人不用负责',
        replaces: false
      }
    ]
  },
  pin: {
    title: '钉在眼前，随时能看',
    lede: '截图一直浮在最前面，边看边做。试试固定这一张',
    sheet: '快捷键',
    pinned: '已固定，接着往下看',
    keys: [
      { name: '区域截图', key: 'A' },
      { name: '全屏截图', key: 'F' },
      { name: '处理选中文字', key: 'Space' },
      { name: '固定当前截图', key: 'P' },
      { name: '隐藏或显示固定的截图', key: 'H' }
    ]
  },
  versus: {
    title: '直接把截图拖进 ChatGPT\u00a0不行吗？',
    lede: '偶尔问一张图，用它就够了。每天都要截，Snippai 省事得多',
    chat: '聊天窗口',
    rows: [
      {
        name: '能截什么',
        chat: '最前面的那个窗口，或你拖进去的图片',
        snippai: '任意区域、窗口、整个屏幕，或一整页滚动长图'
      },
      {
        name: '结果在哪',
        chat: '在对话里，要自己复制回来',
        snippai: '就在截图旁边，可复制、存 Excel、加日历、替换原文'
      },
      {
        name: '隐私信息',
        chat: '原样发出去，除非你先自己打码',
        snippai: '发送前一键打码，文字和二维码还能在本机识别'
      },
      {
        name: '用哪个模型',
        chat: 'OpenAI 的模型',
        snippai: 'ChatGPT、Claude、Gemini、DeepSeek 等，或本机模型'
      },
      {
        name: '不需要 AI 时',
        chat: '要另外找工具',
        snippai: '标注、长截图、录屏、GIF、固定到屏幕，照样能用'
      }
    ],
    both: '不用二选一：Snippai 能直接用你现有的 ChatGPT 订阅',
    link: '连接 ChatGPT'
  },
  yours: {
    title: '你不按，它不动',
    lede: '只有按下快捷键，才读取屏幕或选中文字；只有需要识别，才发给你选的 AI',
    rows: [
      {
        name: '模型',
        text: '登录 ChatGPT 就能用，也可以填入其他服务商的密钥，或连接本机模型',
        link: '/zh/guide/ai-providers',
        linkText: '使用自己的 AI'
      },
      {
        name: '应用',
        text: '翻译、表格、公式都是 Snippai 里的应用，缺什么就描述一下，让 AI 做一个',
        link: '/zh/guide/make-apps',
        linkText: '创建应用'
      },
      {
        name: '隐私信息',
        text: '截图发送前，可以先在本机给手机号、邮箱、卡号和密钥打码',
        link: '/zh/guide/capture#隐藏隐私信息',
        linkText: '了解详情'
      },
      { name: '记录', text: '默认关闭，打开后也只保存在本机，不会上传' },
      { name: '密钥', text: 'API 密钥加密保存在你自己电脑上' },
      { name: '账户', text: '不登录，也能用全部截图和识别功能' }
    ]
  },
  end: {
    slogan: '万物可截，万事有解',
    title: '换你试试',
    lede: '装好，按下快捷键，框一下',
    install: '安装方法'
  },
  footer: {
    groups: [
      {
        name: 'Snippai',
        links: [
          { text: '下载', href: RELEASES },
          { text: '安装', href: '/zh/guide/installation' },
          { text: '快速开始', href: '/zh/guide/getting-started' }
        ]
      },
      {
        name: '使用',
        links: [
          { text: '截图', href: '/zh/guide/capture' },
          { text: '应用', href: '/zh/guide/recognition-modes' },
          { text: '设置', href: '/zh/guide/settings' }
        ]
      },
      {
        name: '帮助',
        links: [
          { text: '常见问题', href: '/zh/guide/faq' },
          { text: '反馈问题', href: `${REPO}/issues/new` },
          { text: 'GitHub', href: REPO }
        ]
      }
    ],
    license: '支持 macOS、Windows 和 Linux'
  }
}
