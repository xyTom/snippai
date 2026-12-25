/** Everything the homepage says, in both languages. The markup is shared. */

export type Body =
  | { kind: 'formula'; latex: string }
  | { kind: 'text'; text: string; lang?: string }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'code'; code: string; note: string }
  | { kind: 'answer'; steps: string[]; result: string }
  | { kind: 'colors'; colors: { hex: string; name: string }[] }
  | { kind: 'event'; title: string; when: string; where: string; month: string; day: string }

export interface Result {
  /** Mode shown on the chip. */
  mode: string
  body: Body
}

export type SnipId = 'menu' | 'formula' | 'code' | 'table' | 'geometry' | 'error' | 'headline'

export interface Content {
  lang: string
  home: string
  nav: { guide: string; faq: string; language: string; languageLink: string; download: string; menu: string }
  card: {
    auto: string
    analyzing: string
    reading: string
    copy: string
    copied: string
    replace: string
    retry: string
    pin: string
    unpin: string
    close: string
    nothing: string
    translateTo: [string, string]
  }
  hero: { title: string; lede: string; ask: string; askTouch: string; downloadFor: string; download: string; systems: string; region: string }
  objects: Record<Exclude<SnipId, 'headline'>, string>
  snips: Record<SnipId, Result[]>
  see: { title: string; from: string; to: string; rows: [string, string][] }
  one: { title: string; lede: string; poster: string; results: (Result & { spots: string })[] }
  long: { title: string; lede: string; auto: string; pause: string; resume: string; image: string }
  place: {
    title: string
    lede: string
    again: string
    cases: { mode: string; source: string; sourceLang?: string; result: string; replaces: boolean }[]
  }
  pin: { title: string; lede: string; sheet: string; keys: { name: string; key: string }[]; pinned: string }
  yours: { title: string; lede: string; rows: { name: string; text: string; link?: string; linkText?: string }[] }
  end: { title: string; lede: string; install: string }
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
  card: {
    auto: 'Auto',
    analyzing: 'Analyzing…',
    reading: 'Reading selection…',
    copy: 'Copy',
    copied: 'Copied',
    replace: 'Replace selection',
    retry: 'Retry',
    pin: 'Pin to screen',
    unpin: 'Unpin',
    close: 'Close',
    nothing: 'Nothing was recognized.',
    translateTo: ['Translate to ', 'English']
  },
  hero: {
    title: 'Snip anything.\nSolve everything.',
    lede: 'Snippai is a snipping tool with AI built in. Draw a box around what you see, and the answer appears right beside it.',
    ask: 'Try it: drag over anything below.',
    askTouch: 'Try it: tap anything below.',
    download: 'Download',
    downloadFor: 'Download for {os}',
    systems: 'macOS, Windows and Linux',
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
        mode: 'Translate',
        body: {
          kind: 'text',
          text: 'Mains\nVeal stewed in white sauce  24\nSole in browned butter, steamed potatoes  32\n\nDesserts\nThin apple tart  10\nFloating island: meringue on custard  9'
        }
      },
      { mode: 'Text', body: { kind: 'text', text: MENU, lang: 'fr' } }
    ],
    formula: [
      { mode: 'Formula', body: { kind: 'formula', latex: LATEX } },
      {
        mode: 'Explain',
        body: {
          kind: 'text',
          text: 'Euler’s formula. Raising e to an imaginary power walks around the unit circle: the real part is the cosine of the angle, the imaginary part is the sine.'
        }
      }
    ],
    code: [
      {
        mode: 'Code',
        body: {
          kind: 'code',
          code: FLATTEN,
          note: 'A recursive generator. It walks a nested list and yields every value in order, however deep the nesting goes.'
        }
      },
      { mode: 'Text', body: { kind: 'text', text: FLATTEN } }
    ],
    table: [
      {
        mode: 'Table',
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
        mode: 'Explain',
        body: {
          kind: 'text',
          text: 'The four inner planets compared. Venus is almost Earth’s twin in size and gravity. Mars is about half as wide as Earth, and pulls about as hard as Mercury.'
        }
      }
    ],
    geometry: [
      {
        mode: 'Solve',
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
        mode: 'Text',
        body: {
          kind: 'text',
          text: 'AB is a diameter of the circle with centre O, and ∠CAB = 32°. Find ∠ABC.'
        }
      }
    ],
    error: [
      {
        mode: 'Explain',
        body: {
          kind: 'text',
          text: 'Nothing is listening on port 5432, the default port for PostgreSQL. The database is probably not running. Start it, or check the host and port in your connection string.'
        }
      },
      { mode: 'Text', body: { kind: 'text', text: ERROR } }
    ],
    headline: [{ mode: 'Text', body: { kind: 'text', text: 'Snip anything. Solve everything.' } }]
  },
  see: {
    title: 'What you see, and what you get',
    from: 'You see',
    to: 'You get',
    rows: [
      ['A formula', 'LaTeX'],
      ['A table', 'an Excel file'],
      ['A French menu', 'your language'],
      ['A hard question', 'worked steps'],
      ['An error', 'what it means'],
      ['Code in a video', 'how it works'],
      ['A poster', 'a calendar event'],
      ['A design', 'its colors'],
      ['A locked page', 'plain text']
    ]
  },
  one: {
    title: 'One snip.\nEvery answer in it.',
    lede: 'Auto works out what you captured and answers in the right form. Then switch as often as you like. This poster is a translation, an event, a palette and plain text.',
    poster: 'A Japanese exhibition poster, captured',
    results: [
      {
        mode: 'Translate',
        spots: 'title',
        body: {
          kind: 'text',
          text: 'Light and Blank Space\nSix rooms made of light\nFri 12 March – Sun 30 May 2027\n10 am – 6 pm\nOpening talk: 12 March, 6:30 pm\nWaterside Museum, Kyoto'
        }
      },
      {
        mode: 'Calendar',
        spots: 'date',
        body: {
          kind: 'event',
          month: 'Mar',
          day: '12',
          title: 'Opening talk: Light and Blank Space',
          when: 'Friday 12 March 2027, 6:30 pm',
          where: 'Waterside Museum, Kyoto'
        }
      },
      {
        mode: 'Color',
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
      { mode: 'Text', spots: 'text', body: { kind: 'text', text: POSTER, lang: 'ja' } },
      {
        mode: 'Image',
        spots: 'image',
        body: {
          kind: 'text',
          text: 'A poster for a light installation. Nested rectangles glow from violet through crimson to pale peach, like a doorway lit from behind. The Japanese title runs down the right side in heavy brush-like type.'
        }
      }
    ]
  },
  long: {
    title: 'Keep scrolling.',
    lede: 'You are taking a long screenshot. As the page moves, Snippai stitches it into a single image.',
    auto: 'Auto-scroll',
    pause: 'Pause',
    resume: 'Resume',
    image: 'One image'
  },
  place: {
    title: 'Or just select it.',
    lede: 'For text you can already highlight, skip the screenshot. The result goes back where the words were.',
    again: 'Try another',
    cases: [
      {
        mode: 'Translate',
        sourceLang: 'ja',
        source:
          'この段落は日本語で書かれていました。選択してショートカットを押すと、訳文がそのまま原文と入れ替わります。コピーも貼り付けも、別のタブも要りません。',
        result:
          'This paragraph was written in Japanese. Select it, press the shortcut, and the translation takes its place. No copying, no pasting, no second tab.',
        replaces: true
      },
      {
        mode: 'Rewrite',
        source:
          'hey so i was thinking maybe we should probably move the meeting?? its kind of a lot this week and im not sure everyone can actually make it',
        result: 'Could we move the meeting? This week is full, and I’m not sure everyone can make it.',
        replaces: true
      },
      {
        mode: 'Explain',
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
  yours: {
    title: 'It waits for you.',
    lede: 'Snippai reads your screen or selection only when you press the keys. A capture you ask about goes to the AI you chose. Usage statistics never include it.',
    rows: [
      {
        name: 'Model',
        text: 'Works out of the box. Or connect any OpenAI-compatible provider with your own key, including one on your own machine.',
        link: '/guide/ai-providers',
        linkText: 'Use your own AI'
      },
      {
        name: 'Actions',
        text: 'Every built-in mode is a prompt. Write your own, and it takes its place beside them.',
        link: '/guide/recognition-modes#custom-actions',
        linkText: 'Add an action'
      },
      { name: 'History', text: 'Off until you turn it on. Then it is kept on your device and never uploaded.' },
      { name: 'Keys', text: 'API keys are encrypted by your system’s secure storage and stay on your device.' },
      { name: 'Account', text: 'Optional. Every capture and recognition feature works without one.' }
    ]
  },
  end: {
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
          { text: 'Recognition modes', href: '/guide/recognition-modes' },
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
    license: 'Snippai, for macOS, Windows and Linux.'
  }
}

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
  card: {
    auto: '自动',
    analyzing: '正在分析…',
    reading: '正在读取选区…',
    copy: '复制',
    copied: '已复制',
    replace: '替换选区',
    retry: '重试',
    pin: '钉在屏幕上',
    unpin: '取消钉图',
    close: '关闭',
    nothing: '没有识别到内容。',
    translateTo: ['翻译成', '简体中文']
  },
  hero: {
    title: '所截，即所得。',
    lede: 'Snippai 是内置 AI 的截图工具。框住你看到的内容，答案就出现在它旁边。',
    ask: '试一下：在下面随便拖一个框。',
    askTouch: '试一下：点一下下面任意一样东西。',
    download: '下载',
    downloadFor: '下载 {os} 版',
    systems: 'macOS、Windows、Linux',
    region: '可操作的演示。拖动框选一份材料，或在材料上按回车键截取。'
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
        mode: '翻译',
        body: {
          kind: 'text',
          text: '主菜\n传统白汁炖小牛肉  24\n黄油香煎龙利鱼配蒸土豆  32\n\n甜点\n苹果薄塔  10\n漂浮之岛（蛋奶酱配蛋白霜）  9'
        }
      },
      { mode: '文本', body: { kind: 'text', text: MENU, lang: 'fr' } }
    ],
    formula: [
      { mode: '公式', body: { kind: 'formula', latex: LATEX } },
      {
        mode: '解释',
        body: {
          kind: 'text',
          text: '欧拉公式。e 的虚数次幂相当于沿单位圆转动：实部是角度的余弦，虚部是角度的正弦。'
        }
      }
    ],
    code: [
      {
        mode: '代码',
        body: {
          kind: 'code',
          code: FLATTEN,
          note: '一个递归生成器。它遍历嵌套列表，不管嵌套多深，都会按顺序逐个产出里面的值。'
        }
      },
      { mode: '文本', body: { kind: 'text', text: FLATTEN } }
    ],
    table: [
      {
        mode: '表格',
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
        mode: '解释',
        body: {
          kind: 'text',
          text: '四颗内行星的对比。金星的大小和重力都和地球很接近。火星的直径约为地球的一半，重力和水星差不多。'
        }
      }
    ],
    geometry: [
      {
        mode: '求解',
        body: {
          kind: 'answer',
          steps: ['AB 是直径，所以 C 处的圆周角是直角：∠ACB = 90°。', '三角形内角和为 180°，所以 ∠ABC = 180° − 90° − 32°。'],
          result: '∠ABC = 58°'
        }
      },
      {
        mode: '文本',
        body: {
          kind: 'text',
          text: 'AB is a diameter of the circle with centre O, and ∠CAB = 32°. Find ∠ABC.'
        }
      }
    ],
    error: [
      {
        mode: '解释',
        body: {
          kind: 'text',
          text: '5432 端口上没有服务在监听，这是 PostgreSQL 的默认端口，多半是数据库没有启动。先启动它，或检查连接字符串里的主机和端口。'
        }
      },
      { mode: '文本', body: { kind: 'text', text: ERROR } }
    ],
    headline: [{ mode: '文本', body: { kind: 'text', text: '所截，即所得。' } }]
  },
  see: {
    title: '你看到的，和你得到的',
    from: '你看到的',
    to: '你得到的',
    rows: [
      ['一个公式', 'LaTeX'],
      ['一张表格', 'Excel 文件'],
      ['一份法语菜单', '你的语言'],
      ['一道难题', '解题过程'],
      ['一条报错', '问题出在哪'],
      ['视频里的代码', '它怎么工作'],
      ['一张海报', '日历里的日程'],
      ['一份设计稿', '它的配色'],
      ['禁止复制的页面', '纯文本']
    ]
  },
  one: {
    title: '截一次，\n答案都在里面。',
    lede: '自动模式会判断你截到了什么，用合适的形式回答，之后随时可以切换。同一张海报，可以是译文、日程、配色，也可以是纯文本。',
    poster: '一张被截取的日语展览海报',
    results: [
      {
        mode: '翻译',
        spots: 'title',
        body: {
          kind: 'text',
          text: '光与留白\n以光为材料的六个房间\n2027年3月12日（周五）– 5月30日（周日）\n上午10点 – 下午6点\n开幕讲座：3月12日 18:30\n水边美术馆，京都'
        }
      },
      {
        mode: '日历',
        spots: 'date',
        body: {
          kind: 'event',
          month: '3月',
          day: '12',
          title: '开幕讲座：光与留白',
          when: '2027年3月12日 星期五 18:30',
          where: '水边美术馆，京都'
        }
      },
      {
        mode: '颜色',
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
      { mode: '文本', spots: 'text', body: { kind: 'text', text: POSTER, lang: 'ja' } },
      {
        mode: '图像',
        spots: 'image',
        body: {
          kind: 'text',
          text: '一张灯光装置展的海报。层层嵌套的矩形从紫色、绯红渐变到浅桃色，像一扇从背后被照亮的门。日文标题以厚重的明朝体竖排在右侧。'
        }
      }
    ]
  },
  long: {
    title: '继续往下滑。',
    lede: '你正在拍一张长截图。页面一边滚动，Snippai 一边把它拼成一整张图。',
    auto: '自动滚动',
    pause: '暂停',
    resume: '继续',
    image: '一整张图'
  },
  place: {
    title: '能选中，就不用截。',
    lede: '本来就能选中的文字，不必先截图。结果会直接放回原来的位置。',
    again: '再试一个',
    cases: [
      {
        mode: '翻译',
        sourceLang: 'en',
        source: ENGLISH_SOURCE,
        result: '这段话原本是英文。选中它，按下快捷键，译文就直接换掉了原文。不用复制，不用粘贴，也不用再开一个标签页。',
        replaces: true
      },
      {
        mode: '改写',
        source: '那个我觉得吧咱们这周的会是不是可以考虑往后挪一挪，感觉大家这周都挺忙的，可能也不一定都能来',
        result: '这周大家都比较忙，不一定都能到场，会议可以往后挪一挪吗？',
        replaces: true
      },
      {
        mode: '解释',
        source: '被许可人应就其使用本作品所引起的一切索赔，向许可人作出赔偿并使其免受损害。',
        result: '如果有人因为你使用这件作品的方式提出索赔，费用由你承担，授权给你的人不用负责。',
        replaces: false
      }
    ]
  },
  pin: {
    title: '钉住它，\n它就不走了。',
    lede: '任何截图都可以浮在其他窗口上面，方便你边看边做。钉住这一张，它会一直跟着你往下读。',
    sheet: '快捷键',
    pinned: '已钉住，接着往下看。',
    keys: [
      { name: '区域截图', key: 'A' },
      { name: '全屏截图', key: 'F' },
      { name: '处理选中文字', key: 'Space' },
      { name: '钉住当前截图', key: 'P' },
      { name: '隐藏或显示钉图', key: 'H' }
    ]
  },
  yours: {
    title: '你不按，它不动。',
    lede: 'Snippai 只在你按下快捷键时读取屏幕或选中的文字。需要识别的截图会发给你选择的 AI，使用统计里不会包含它。',
    rows: [
      {
        name: '模型',
        text: '开箱即用。也可以用自己的密钥接入任何 OpenAI 兼容服务，包括跑在你自己电脑上的模型。',
        link: '/zh/guide/ai-providers',
        linkText: '使用自己的 AI'
      },
      {
        name: '动作',
        text: '每个内置模式都是一条 Prompt。写一条自己的，它就会和内置模式排在一起。',
        link: '/zh/guide/recognition-modes#自定义动作',
        linkText: '添加动作'
      },
      { name: '历史', text: '默认关闭。打开后也只保存在你的设备上，不会上传。' },
      { name: '密钥', text: 'API 密钥由系统的安全存储加密，只留在你的设备上。' },
      { name: '账户', text: '可有可无。不登录也能使用全部截图和识别功能。' }
    ]
  },
  end: {
    title: '轮到你了。',
    lede: '装好，按下快捷键，画一个框。',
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
          { text: '识别模式', href: '/zh/guide/recognition-modes' },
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
    license: 'Snippai，支持 macOS、Windows 和 Linux。'
  }
}
