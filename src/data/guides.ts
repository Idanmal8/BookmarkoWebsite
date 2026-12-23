/**
 * The reading guides, one entry per page.
 *
 * One source for both the page a reader sees (`GuidePage.vue`) and the HTML crawlers get (`scripts/seo.ts`), so the
 * two cannot drift apart. Rules for editing:
 *  - Every number comes from the paper itself (abstract or full text) or its university's own
 *    summary, never from press coverage.
 *  - Reading is "linked to" an outcome unless the study was randomised. The app itself gets no health claim.
 *  - Facts about other apps come from their own site or store page, and carry the date they were checked.
 *  - No dashes in visible text; the build fails on one (`assertNoDashes` in `utils/guideHtml.ts`).
 *
 * Text may hold `[^key]` (a citation of `sources`), `[label](url)` and `**bold**`.
 */

export interface Source { key: string; text: string; url: string }
export interface Finding { figure: string; claim: string; detail: string; kind: string }

export type Block =
  | { p: string }
  | { list: string[] }
  | { steps: { title: string; text: string }[] }
  | { findings: Finding[] }
  | { table: { caption: string; head: string[]; rows: string[][] } }
  | { note: string }

export interface Section { id: string; h2: string; blocks: Block[] }

export interface Guide {
  route: string
  /** Short name and line for the menu and the footer. */
  nav: string
  navLine: string
  title: string
  description: string
  h1: string
  /** The whole answer in one paragraph: what an assistant should be able to lift. */
  answer: string
  theme: 'blue' | 'pink' | 'night' | 'sun' | 'mint'
  published: string
  updated: string
  sections: Section[]
  faq: { q: string; a: string }[]
  sources: Source[]
}

const APP_FACTS =
  'Bookmarko is a book tracker for iPhone and Android. Keeping your library, logging pages, setting a reading goal and bringing your Goodreads shelf over are free. The daily reading game, called The Quest, is a paid extra.'

export const guides: Guide[] = [
  {
    route: '/benefits-of-reading',
    nav: 'Is reading good for you?',
    navLine: 'What the studies found, and how sure they are',
    title: 'Health Benefits of Reading Books: What Studies Show',
    description:
      'Reading books is linked to better sleep, slower cognitive decline and a longer life. Here is what each study found, how big it was and how sure we can be.',
    h1: 'Is reading books good for your health?',
    answer:
      'Yes, as far as the research can tell. Reading a book in bed improved sleep in a randomised trial. In long studies of older adults, people who read regularly were less likely to decline mentally, and book readers lived longer. Most of this evidence shows a link, not proof of cause.',
    theme: 'blue',
    published: '2026-12-23',
    updated: '2026-12-23',
    sections: [
      {
        id: 'benefits',
        h2: 'What are the health benefits of reading books?',
        blocks: [
          { p: 'These are the four best supported findings we could trace back to the original paper. Each one says what kind of study it was, because a trial can show cause and a survey cannot.' },
          {
            findings: [
              { figure: '42%', claim: 'said their sleep improved after a week of reading in bed', detail: 'It was 28% among people told not to read in bed. 991 people took part.[^sleep]', kind: 'Randomised trial' },
              { figure: '46%', claim: 'lower odds of cognitive decline over 14 years', detail: 'For people aged 64 and over who read at least once a week, compared with those who read less. 1,962 people.[^decline]', kind: 'Long follow up' },
              { figure: '20%', claim: 'lower risk of dying over 12 years for book readers', detail: 'Compared with people who read no books, after adjusting for age, health, wealth and education. 3,635 people.[^longevity]', kind: 'Long follow up' },
              { figure: '70', claim: 'experiments point to a small lift in empathy from fiction', detail: 'The effect is real but small, and it showed up for understanding other people, not for every mental skill.[^fiction]', kind: 'Pooled experiments' },
            ],
          },
        ],
      },
      {
        id: 'live-longer',
        h2: 'Is it true that people who read books live longer?',
        blocks: [
          { p: 'Book readers did live longer in the best known study. Researchers followed 3,635 older Americans for up to 12 years and found a 20% lower risk of death among book readers. Books did better than newspapers and magazines.[^longevity]' },
          { p: 'You may also see the figure "23 months longer". It comes from the same paper, before the researchers adjusted for things like wealth and health, so the 20% figure is the fairer one to quote.' },
          { p: 'The picture is not settled. A later study of 19,821 people in 15 countries linked near daily reading to less depression, pain and loneliness, but it reported a lower risk of death for number and word games, not for reading.[^share]' },
        ],
      },
      {
        id: 'sleep',
        h2: 'Does reading before bed help you sleep?',
        blocks: [
          { p: 'It helped in the one randomised trial we found. For seven nights, half of 991 volunteers read a book in bed and half did not. 42% of the readers felt their sleep improved, against 28% of the others.[^sleep]' },
          { p: 'Two cautions. People rated their own sleep, and about a quarter of the reading group dropped out before the end. It is still a cheap thing to try for a week.' },
        ],
      },
      {
        id: 'mind',
        h2: 'Does reading keep your mind sharp as you age?',
        blocks: [
          { p: 'People who read tend to stay sharper. In Taiwan, 1,962 people aged 64 and over were followed for 14 years. Those who read at least once a week had about half the odds of cognitive decline, and that held at every level of education.[^decline]' },
          { p: 'The hard part is direction. Reading may protect the mind, and a healthy mind also makes reading easier. A study like this one cannot fully separate the two.' },
        ],
      },
      {
        id: 'stress',
        h2: 'Does reading reduce stress?',
        blocks: [
          { p: 'Probably, though the evidence is softer than the headlines. A review of 43 papers found that reading for pleasure gives people space away from daily stress and supports wellbeing.[^wellbeing] In the study of 15 countries, reading almost daily went with a lower risk of depression and less loneliness.[^share]' },
          { note: 'You will often read that six minutes of reading cuts stress by 68%. We looked for the original study and could not find a published paper behind it, so we do not count it as evidence.' },
        ],
      },
      {
        id: 'how-much',
        h2: 'How much should you read each day?',
        blocks: [
          { p: 'No study sets a perfect dose. The benefits above appeared in people who read at least once a week, or who read a book in bed each night for a week. A few pages most days is a sensible target, and it is far easier to keep than an hour.' },
          { p: 'More is not always better. In a study of more than 10,000 young adolescents, the best results came at around 12 hours a week, and beyond that scores slowly fell.[^children] The researchers suggest long hours of sitting may be the reason.' },
        ],
      },
      {
        id: 'bookmarko',
        h2: 'How does Bookmarko fit in?',
        blocks: [
          { p: 'All of these studies are about reading, not about any app. What they share is that regular readers did best, and regular is the part most of us lose. In the United States, the share of people who read for pleasure on a given day fell by about 3% a year from 2003 to 2023.[^fall]' },
          { p: 'That is the part we work on. Bookmarko helps you come back to your book tomorrow: it keeps your place, counts the days you read in a row, reminds you in the morning or evening if you want it to, and can turn each reading day into a step in a game.' },
          { p: `${APP_FACTS} If you want the method without the app, start with [how to build a daily reading habit](/daily-reading-habit/).` },
        ],
      },
    ],
    faq: [
      { q: 'Is it healthy to read books all day?', a: 'Reading itself is not harmful, but sitting still all day is not good for you. In a study of young adolescents, the benefits peaked at around 12 hours of reading a week. Take breaks and move between chapters.' },
      { q: 'Do audiobooks and ebooks count?', a: 'The studies on this page mostly asked about reading books in general and did not test audiobooks or ebooks separately. We do not know whether the results are the same, so pick the format you will actually finish.' },
      { q: 'Is fiction or nonfiction better for you?', a: 'For understanding other people, fiction has the edge. The pooled research found larger links for fiction than for nonfiction. For sleep and long term health, the studies did not separate the two.' },
      { q: 'Is this medical advice?', a: 'No. We make a reading app and we are not doctors. If you have trouble with sleep, mood or memory, talk to a health professional.' },
    ],
    sources: [
      { key: 'sleep', text: 'Finucane and colleagues, The Reading Trial, Trials, 2021', url: 'https://doi.org/10.1186/s13063-021-05831-3' },
      { key: 'decline', text: 'Chang, Wu and Hsiung, International Psychogeriatrics, 2021', url: 'https://doi.org/10.1017/s1041610220000812' },
      { key: 'longevity', text: 'Bavishi, Slade and Levy, A chapter a day, Social Science and Medicine, 2016', url: 'https://doi.org/10.1016/j.socscimed.2016.07.014' },
      { key: 'fiction', text: 'Wimmer and colleagues, Journal of Experimental Psychology: General, 2024', url: 'https://doi.org/10.1037/xge0001583' },
      { key: 'share', text: 'Study of 15 countries using the SHARE survey, Frontiers in Public Health, 2023', url: 'https://doi.org/10.3389/fpubh.2023.1117822' },
      { key: 'wellbeing', text: 'Sirisena and colleagues, Reading for wellbeing, Perspectives in Public Health, 2025', url: 'https://doi.org/10.1177/17579139251371961' },
      { key: 'children', text: 'University of Cambridge on Sun and colleagues, Psychological Medicine, 2023', url: 'https://www.cam.ac.uk/research/news/reading-for-pleasure-early-in-childhood-linked-to-better-cognitive-performance-and-mental-wellbeing' },
      { key: 'fall', text: 'Bone and colleagues, American Time Use Survey, iScience, 2025', url: 'https://doi.org/10.1016/j.isci.2025.113288' },
    ],
  },
  {
    route: '/daily-reading-habit',
    nav: 'Build a reading habit',
    navLine: 'Six small steps that survive a busy week',
    title: 'How to Build a Daily Reading Habit That Lasts',
    description:
      'Pick one moment, start with a few pages and log every day. Six steps for reading daily, what habit research says about how long it takes, and what helps.',
    h1: 'How do you build a daily reading habit?',
    answer:
      'Tie reading to something you already do every day, start with so little that you cannot say no, and mark each day you did it. In a study of everyday habits, reaching full habit took anywhere from 18 to 254 days, and missing one day did not undo the progress.',
    theme: 'pink',
    published: '2026-12-23',
    updated: '2026-12-23',
    sections: [
      {
        id: 'steps',
        h2: 'Six steps to reading every day',
        blocks: [
          {
            steps: [
              { title: 'Choose a moment, not a time', text: 'After breakfast. On the train. When you get into bed. Habits grow from doing the same thing in the same setting, so let something you already do be the signal.[^habit]' },
              { title: 'Start with two pages', text: 'The first goal is to open the book. Two pages on a bad day still counts, and on a good day you will not stop at two.' },
              { title: 'Read what you want to read', text: 'Not what you think you should. A thriller you finish does more for the habit than a classic you avoid.' },
              { title: 'Put the book where the phone was', text: 'On the pillow, by the kettle, in the bag. If you read on your phone, move the reading app to the spot your thumb goes to first.' },
              { title: 'Mark the day', text: 'A calendar on the fridge works. So does an app. Seeing a row of days makes the next one easier to start.' },
              { title: 'Miss one, then come back', text: 'One missed day did not harm habit forming in the research.[^habit] The day after is the one that matters.' },
            ],
          },
        ],
      },
      {
        id: 'how-long',
        h2: 'How long does it take to make reading a habit?',
        blocks: [
          { p: 'Longer than the famous 21 days for many people. Researchers asked 96 volunteers to repeat one small daily behaviour for 12 weeks. The time to reach full habit ranged from 18 to 254 days.[^habit]' },
          { p: 'The volunteers chose eating, drinking or activity habits, not reading, so treat the range as a guide. What it tells you is to expect weeks or months, and not to quit in the third week because it still takes effort.' },
        ],
      },
      {
        id: 'when',
        h2: 'When is the best time to read?',
        blocks: [
          { p: 'The best time is the one you can repeat. If you have no favourite, try bed. In a randomised trial, 42% of people who read a book in bed for a week felt they slept better, against 28% of those who did not.[^sleep]' },
        ],
      },
      {
        id: 'apps',
        h2: 'Can an app help you read every day?',
        blocks: [
          { p: 'It can help with two of the six steps: the signal and the mark. A reminder starts the moment, and a streak shows the row of days. No app can choose a book you love or put the phone down for you.' },
          { p: 'In Bookmarko, the parts made for this are:' },
          {
            list: [
              '**Reminders** in the morning or evening, only if you turn them on.',
              '**A reading streak** that grows each day you log pages. It starts again if you miss a day, so use it as a nudge and not a grade.',
              '**A yearly reading goal** you set yourself, with your progress beside it.',
              '**The Quest**, a paid game where each reading day moves you along a path with small quests, stars and badges.',
            ],
          },
          { p: `${APP_FACTS} If games are what keep you going, see [the reading apps that feel like a game](/gamified-reading-app/).` },
        ],
      },
    ],
    faq: [
      { q: 'How many pages should I read a day?', a: 'Start with two and let it grow. Ten pages a day comes to about 3,650 pages a year, which is around twelve books of 300 pages.' },
      { q: 'What if I miss a day?', a: 'Read the next day. In the habit study, missing one day did not materially affect how the habit formed.' },
      { q: 'Why can I not focus on a book anymore?', a: 'Long reading takes practice, and most of us have practised short scrolling instead. Read for a few minutes with the phone in another room and add time slowly. If a book is not working after 50 pages, swap it.' },
      { q: 'Is there a free app for a daily reading habit?', a: 'Yes. Bookmarko tracks books, pages, goals and streaks for free on iPhone and Android. Goodreads, StoryGraph and Bookly also have free versions. See also our guide to [Goodreads alternatives](/goodreads-alternatives/).' },
    ],
    sources: [
      { key: 'habit', text: 'Lally and colleagues, How are habits formed, European Journal of Social Psychology, 2010', url: 'https://doi.org/10.1002/ejsp.674' },
      { key: 'sleep', text: 'Finucane and colleagues, The Reading Trial, Trials, 2021', url: 'https://doi.org/10.1186/s13063-021-05831-3' },
    ],
  },
  {
    route: '/gamified-reading-app',
    nav: 'Reading as a game',
    navLine: 'Six apps like Duolingo, but for books',
    title: 'Is There a Duolingo for Reading Books? 6 Apps Compared',
    description:
      'Yes, several. Bookmarko, epup, FirstPage, ReadXP, Bookly and StoryGraph compared: what the game is, whether you can read inside the app and what is free.',
    h1: 'Is there a Duolingo for reading books?',
    answer:
      'Yes, there are several. Our own app, Bookmarko, turns the books you already read into a daily path with quests, stars and badges. epup lets you raise pets as you read, FirstPage locks social apps until you reach your page goal, and ReadXP levels up a character. The best one depends on what keeps you playing.',
    theme: 'night',
    published: '2026-12-23',
    updated: '2026-12-23',
    sections: [
      {
        id: 'compare',
        h2: 'Which reading apps feel like a game?',
        blocks: [
          { note: 'We make Bookmarko, so we are not neutral. The apps are listed in alphabetical order, and the facts come from each app\'s own site or store page, checked on 23 December 2026.' },
          {
            table: {
              caption: 'Reading apps with game features, December 2026',
              head: ['App', 'The game part', 'Read ebooks inside', 'Goodreads import', 'Phones', 'Cost'],
              rows: [
                ['Bookly', 'Achievements, shelf decorations and a mascot to dress up', 'No', 'Yes', 'iPhone, Android', 'Free, with a paid plan'],
                ['Bookmarko', 'A daily path with quests, stars, gems and badges', 'Yes: EPUB, PDF and CBZ comics', 'Yes', 'iPhone, Android', 'Tracking is free, the game is paid'],
                ['epup', 'Pets to raise, an island to build, mini games and guilds', 'Yes: EPUB and PDF', 'Not stated', 'iPhone, Android', 'Free to download'],
                ['FirstPage', 'XP, streaks and a mascot that changes as you read', 'Yes: EPUB and PDF', 'Not stated', 'iPhone, Android', 'One book free, then paid'],
                ['ReadXP', 'XP, character classes, quests and a room to furnish', 'Not stated', 'Not stated', 'iPhone', 'Free up to 20 books, then paid'],
                ['StoryGraph', 'Challenges and streaks, with deep stats', 'Not stated', 'Yes', 'iPhone, Android, web', 'Mostly free, with a paid plan'],
              ],
            },
          },
        ],
      },
      {
        id: 'pick',
        h2: 'Which one should you pick?',
        blocks: [
          {
            list: [
              '**You read paper books and ebooks and want a path to follow:** Bookmarko.',
              '**You want a cozy pet game around your reading:** epup.',
              '**Your real problem is social media:** FirstPage, because it locks those apps until you have read.',
              '**You love character classes and levels:** ReadXP, if you have an iPhone.',
              '**You want a simple timer with a few rewards:** Bookly.',
              '**You care about stats more than games:** StoryGraph.',
            ],
          },
        ],
      },
      {
        id: 'how-bookmarko-works',
        h2: 'How does the game in Bookmarko work?',
        blocks: [
          { p: 'You read any book, on paper or in the app, and log your pages. Each day you read moves you one step along a path. Characters on the way give you small quests, a good day earns up to three stars, and finishing a book pays out gems. Milestones earn badges.' },
          { p: `The game rewards reading days, not speed. ${APP_FACTS}` },
          { p: 'What it does not have yet: a reading timer, StoryGraph import, audiobook minutes and languages other than English.' },
        ],
      },
      {
        id: 'does-it-work',
        h2: 'Do games really help you read more?',
        blocks: [
          { p: 'We have not found good research on book tracking games, so we will not promise it. What is known is that habits form through repeating a behaviour in the same setting, and that it can take from 18 to 254 days.[^habit] A game gives you a reason to come back during that stretch.' },
          { p: 'If points make you skim, pick a plain tracker instead. The reading is the part that is [good for you](/benefits-of-reading/).' },
        ],
      },
    ],
    faq: [
      { q: 'Is Bookmarko free?', a: 'Bookmarko is free to download, and tracking your books is free. The Quest reading game is paid, on its own or as part of Premium. Current prices are on the App Store and Google Play.' },
      { q: 'Does Duolingo have an app for reading books?', a: 'Not that we know of. Duolingo is for lessons, such as languages, and it does not track the books you read. The apps on this page do.' },
      { q: 'Can I use a reading game with paper books?', a: 'Yes. In Bookmarko you log the page you reached, so paper books, library books and ebooks all count.' },
      { q: 'Is Bookmarko a bookmark manager?', a: 'No. This Bookmarko is a book tracker and reading game for iPhone and Android. Several unrelated tools that save web links share the name.' },
    ],
    sources: [
      { key: 'habit', text: 'Lally and colleagues, How are habits formed, European Journal of Social Psychology, 2010', url: 'https://doi.org/10.1002/ejsp.674' },
      { key: 'epup', text: 'epup, official site', url: 'https://epup.dev/' },
      { key: 'firstpage', text: 'FirstPage, official site', url: 'https://tryfirstpage.app/' },
      { key: 'readxp', text: 'ReadXP on the App Store', url: 'https://apps.apple.com/us/app/readxp-library-book-tracker/id6775288284' },
      { key: 'bookly', text: 'Bookly on the App Store', url: 'https://apps.apple.com/us/app/bookly-book-tracker/id1085047737' },
      { key: 'storygraph', text: 'StoryGraph, official site', url: 'https://thestorygraph.com/' },
    ],
  },
  {
    route: '/goodreads-alternatives',
    nav: 'Goodreads alternatives',
    navLine: 'Four apps, and how to bring your books along',
    title: 'Goodreads Alternatives for 2027: 4 Apps Compared',
    description:
      'Export your Goodreads library in five steps, see what the file keeps and what it loses, and compare four apps: Bookmarko, StoryGraph, Hardcover or Fable.',
    h1: 'What are the best Goodreads alternatives?',
    answer:
      'StoryGraph suits readers who love stats, Hardcover and Fable suit social readers, and Bookmarko, our own app, suits readers who want a daily game and a built in ebook reader. All four can import your Goodreads library, so your books come with you, and your Goodreads account stays as it is.',
    theme: 'sun',
    published: '2026-12-23',
    updated: '2026-12-23',
    sections: [
      {
        id: 'where',
        h2: 'Which Goodreads alternative should you pick?',
        blocks: [
          { note: 'We make Bookmarko, so we are not neutral. The apps are in alphabetical order, and the facts come from each app\'s own site or store page, checked on 23 December 2026.' },
          {
            table: {
              caption: 'Goodreads alternatives that import your library, December 2026',
              head: ['App', 'Best for', 'What it does well', 'Where it runs', 'Cost'],
              rows: [
                ['Bookmarko', 'Readers who want a push to read daily', 'A reading game, a built in reader for EPUB, PDF and CBZ, and import from your phone', 'iPhone, Android', 'Tracking is free, the game is paid'],
                ['Fable', 'Book clubs', 'Clubs and discussion around the books you read', 'iPhone, Android', 'Free, sells ebooks in the app'],
                ['Hardcover', 'Social readers who want a modern Goodreads', 'Follow readers, build lists, and import from Goodreads and StoryGraph', 'iPhone, Android, web', 'Free, with a paid plan'],
                ['StoryGraph', 'Readers who love stats', 'Mood based suggestions and deep reading charts', 'iPhone, Android, web', 'Mostly free, with a paid plan'],
              ],
            },
          },
          {
            list: [
              '**Goodreads is still a great choice** if your friends are there. It has a huge community of readers.',
              '**Pick StoryGraph** if you want to know your reading in numbers. It is stronger than Bookmarko on moods and pace.',
              '**Pick Hardcover or Fable** if you want people and clubs around your books.',
              '**Pick Bookmarko** if you want to read more often, or read your own ebooks in the same app that tracks them. It has no website version and no StoryGraph import yet.',
            ],
          },
        ],
      },
      {
        id: 'export',
        h2: 'How do you export your Goodreads library?',
        blocks: [
          { p: 'Use the Goodreads website. The Goodreads phone app has no export button.[^export]' },
          {
            steps: [
              { title: 'Sign in on the website', text: 'A computer is easiest. On a phone, open Goodreads in the browser and ask for the desktop site.' },
              { title: 'Open My Books', text: 'It is in the menu at the top of the page.' },
              { title: 'Choose Import and export', text: 'Look under Tools, in the column on the left.' },
              { title: 'Press Export Library', text: 'Wait on the page. A large library takes longer.' },
              { title: 'Download the file', text: 'A link that starts with "Your export from" appears under the button. Keep a copy and do not edit it in a spreadsheet, which can damage dates and ISBNs.' },
            ],
          },
          { note: 'Moving to Bookmarko from a phone? You can skip the computer. Choose Import from Goodreads in the app, sign in to Goodreads there and press Export Library. The app picks up the file by itself.' },
        ],
      },
      {
        id: 'keeps',
        h2: 'What comes with you, and what stays behind?',
        blocks: [
          {
            table: {
              caption: 'What the Goodreads export file holds',
              head: ['In the file', 'Not in the file'],
              rows: [
                ['Titles, authors and ISBNs', 'Friends and followers'],
                ['Your star ratings and reviews', 'Comments and likes'],
                ['Shelves, including your own', 'Groups and discussions'],
                ['The date you finished a book', 'Every date of a reread'],
                ['Private notes', 'Reading Challenge goals and results'],
              ],
            },
          },
          { p: 'The file is only half of the story: each app decides what it reads from it. Check a few books you know well after the import.[^fields]' },
        ],
      },
      {
        id: 'after',
        h2: 'How do you try a new app without losing anything?',
        blocks: [
          { p: 'Use both for a month. The import is a copy, so nothing changes on Goodreads. Log new books in the app you are trying, see how it feels, and keep the export file somewhere safe as a backup.' },
          { p: 'A new app is also a good moment for a new routine. Here is [how to build a daily reading habit](/daily-reading-habit/).' },
        ],
      },
    ],
    faq: [
      { q: 'Can I export Goodreads from my phone?', a: 'Not from the Goodreads app. Use the website in your phone browser and ask for the desktop site. If you are moving to Bookmarko, you can sign in and export from inside the app.' },
      { q: 'Will I lose my Goodreads reviews?', a: 'No. Your reviews are in the export file, and exporting does not delete anything from Goodreads. Bookmarko imports your books, ratings, reviews and shelves.' },
      { q: 'Is there a free alternative to Goodreads?', a: 'Yes. StoryGraph, Hardcover, Fable and Bookmarko are all free to start, with things to buy if you want more.' },
      { q: 'Can I use Goodreads and another app at the same time?', a: 'Yes. The export is a copy, so your Goodreads account stays as it is. New books will not sync between the two, so choose one place to log from now on.' },
    ],
    sources: [
      { key: 'export', text: 'PickUp Reader, How to export your Goodreads library in 2026', url: 'https://pickupreader.com/blog/how-to-export-goodreads-library-2026' },
      { key: 'fields', text: 'Books of Brilliance, Goodreads library export, December 2026', url: 'https://booksofbrilliance.com/2026/12/17/export-goodreads-library-csv/' },
      { key: 'fable', text: 'Fable on the App Store', url: 'https://apps.apple.com/us/app/fable-track-discuss-books/id1488170618' },
      { key: 'hardcover', text: 'Hardcover on Google Play', url: 'https://play.google.com/store/apps/details?id=hardcover.app' },
      { key: 'storygraph', text: 'StoryGraph, official site', url: 'https://www.thestorygraph.com/' },
    ],
  },
  {
    route: '/book-tracker-with-ebook-reader',
    nav: 'Track and read in one app',
    navLine: 'Your EPUBs, PDFs and manga beside your shelf',
    title: 'Book Tracker With an EPUB, PDF and Manga Reader',
    description:
      'Few apps track your books and also open your own files. Bookmarko, Leaf & Spine, PageBack and BookFusion compared by format, Goodreads import and cost.',
    h1: 'Which book tracker can also read your ebooks?',
    answer:
      'Bookmarko, our own app, does both on iPhone and Android: it tracks every book you read, imports your Goodreads library and opens your own EPUB, PDF and CBZ files. Leaf & Spine does the same on iPhone and iPad, PageBack in a web browser, and BookFusion opens more file types on iPhone, Android and the web, though its site does not mention Goodreads import.',
    theme: 'mint',
    published: '2026-12-23',
    updated: '2026-12-23',
    sections: [
      {
        id: 'compare',
        h2: 'Which apps read EPUB, PDF and manga and track your books?',
        blocks: [
          { note: 'We make Bookmarko, so we are not neutral. The apps are in alphabetical order, and the facts come from each app\'s own site or store page, checked on 23 December 2026. "Not stated" means we could not find it there.' },
          {
            table: {
              caption: 'Book trackers with a built in reader, December 2026',
              head: ['App', 'Opens', 'Goodreads import', 'Paper books', 'Where it runs', 'Cost'],
              rows: [
                ['BookFusion', 'EPUB, PDF, MOBI, CBZ, CBR', 'Not stated', 'Not stated', 'iPhone, iPad, Android, web', 'Free, with paid plans'],
                ['Bookmarko', 'EPUB, PDF, CBZ', 'Yes, free', 'Yes', 'iPhone, iPad, Android', 'Tracking and reading are free, the game is paid'],
                ['Leaf & Spine', 'EPUB, PDF, CBZ, CBR, audiobooks', 'Yes, on the paid plan', 'Yes', 'iPhone, iPad', 'Free, with a paid plan'],
                ['PageBack', 'EPUB, PDF, MOBI, AZW3, CBZ, CBR', 'Yes', 'Not stated', 'Web app', 'Free, with a paid plan'],
              ],
            },
          },
        ],
      },
      {
        id: 'pick',
        h2: 'Which one should you pick?',
        blocks: [
          {
            list: [
              '**You use Android, or read a mix of paper and files:** Bookmarko.',
              '**You are on iPhone and also want your own audiobooks:** Leaf & Spine.',
              '**You read on a computer, or have many MOBI and AZW3 files:** PageBack.',
              '**You have a very large ebook library and care most about the reader itself:** BookFusion.',
              '**Your books are Kindle purchases:** stay with the Kindle app to read and use any tracker for the log. None of these open protected Kindle files.',
            ],
          },
        ],
      },
      {
        id: 'how',
        h2: 'How do you read your own files in Bookmarko?',
        blocks: [
          {
            steps: [
              { title: 'Bring the file in', text: 'Pick an EPUB, PDF or CBZ file from your phone, Google Drive or Dropbox.' },
              { title: 'It lands on your shelf', text: 'The file sits beside your paper books, with the same progress, goals and stats.' },
              { title: 'Read and highlight', text: 'EPUB books open in a page turning reader with highlights. PDFs and comics open page by page, with a manga mode that reads from right to left.' },
              { title: 'Keep your streak', text: 'A day you read in the app counts the same as a day with a paper book.' },
            ],
          },
          { p: 'What it cannot do yet: open CBR comics (convert them to CBZ first), play audiobooks, or open files with copy protection.' },
        ],
      },
      {
        id: 'why',
        h2: 'Why keep reading and tracking in one place?',
        blocks: [
          { p: 'Because logging is the step people skip. When the reader and the tracker are the same app, your place is already saved. Paper books still need a tap or two, and that is fine.' },
          { p: 'If your books are on Goodreads, see [how to bring them along](/goodreads-alternatives/). If you want a reason to open the book each day, see [reading apps that feel like a game](/gamified-reading-app/).' },
        ],
      },
    ],
    faq: [
      { q: 'Can Goodreads open EPUB files?', a: 'Goodreads is made for tracking and reviews, not for opening your own book files. To do both in one place you need an app with a built in reader, such as the ones on this page.' },
      { q: 'Is there an Android app that tracks books and reads manga?', a: 'Yes. Bookmarko opens CBZ manga with a right to left mode and keeps it on the same shelf as your other books. It is on Android and iPhone.' },
      { q: 'Can I read Kindle books in these apps?', a: 'Not books with copy protection, which covers most Kindle purchases. You can still log them by hand in any tracker.' },
      { q: 'Is reading my own files in Bookmarko free?', a: 'Yes. Importing and reading your own EPUB, PDF and CBZ files is free. Asking the AI librarian about a passage is part of Premium.' },
    ],
    sources: [
      { key: 'bookfusion', text: 'BookFusion, features', url: 'https://www.bookfusion.com/features' },
      { key: 'leaf', text: 'Leaf & Spine on the App Store', url: 'https://apps.apple.com/us/app/leaf-spine-reader-tracker/id6758519785' },
      { key: 'pageback', text: 'PageBack, official site', url: 'https://pageback.app/' },
    ],
  },
]
