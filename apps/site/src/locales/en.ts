// English copy. id.ts must have exactly the same shape (TypeScript checks it).
// Lines with [G] brackets are real ChordCraft source and render with chords.

const en = {
  meta: {
    skip: 'Skip to content',
    switchTo: 'Bahasa Indonesia',
    switchShort: 'ID',
    switchLabel: 'Baca dalam Bahasa Indonesia',
    homeLabel: 'ChordCraft home',
    tagline: 'Chord sheets that stay lined up',
  },
  nav: {
    features: 'Features',
    how: 'How it works',
    download: 'Download',
    faq: 'Questions',
    open: 'Open menu',
    close: 'Close menu',
    contents: 'Contents',
  },
  cta: {
    primary: 'Start a chord sheet',
    short: 'Open app',
    proof: ['Free', 'Songs stay on your device', 'Web and desktop'],
  },
  hero: {
    headline: ['[G]Clean chord [C]sheets', '[Em]without lining [D]up spaces'],
    sub: 'Type each chord in brackets right before the word you sing it on. ChordCraft sets it above the lyric, keeps it there in any key, and shows you how to play it.',
    key: 'Key',
    capo: 'Capo',
    down: 'Down a semitone',
    up: 'Up a semitone',
  },
  mock: {
    label: 'Preview of the ChordCraft editor.',
    title: 'Morning Practice',
    source: 'Source',
    sheet: 'Sheet',
    swap: 'Swap for',
    play: 'Play chord',
    song: [
      'Verse 1',
      '[G]Strumming in the morning [C]light',
      '[Em]Finding out the [D]chords are right',
      '',
      'Chorus',
      '[C]This is just a [G/B]line to show',
      '[Am7]How the chords will [D]sit and [G]flow',
    ],
  },
  problem: {
    title: 'Spaces drift. Brackets stay put.',
    sub: 'Most chord sheets line chords up with spaces. That only holds in one font at one size. Paste it into a chat or open it on a phone and the chords wander off.',
    beforeTitle: 'Chords lined up with spaces',
    beforeNote: 'slid off its word',
    afterTitle: 'Chords in brackets',
    afterSource: '[G]Strumming in the morning [C]light',
    afterNote: 'tied to its syllable',
  },
  tagline: 'Write the chord where you sing it. ChordCraft keeps it there, in every key and on every screen.',
  features: {
    title: 'What it does for your song',
    sub: 'The tools sit next to the song, not in a menu. Here is the whole set.',
    items: [
      {
        id: 'paste',
        title: 'Paste a song, keep its chords',
        body: 'Copy a song from any chord site with the chords written above the lyrics. ChordCraft turns it into bracket chords in one paste.',
      },
      {
        id: 'fix',
        title: 'Fix a wrong chord in one click',
        body: 'Click any chord on the sheet to see its shape and swap it for the variation you actually play.',
      },
      {
        id: 'transpose',
        title: 'Change key without retyping',
        body: 'Move the whole song up or down a semitone, or set a capo, and every chord follows.',
      },
      {
        id: 'shapes',
        title: 'See and hear every shape',
        body: 'Each chord opens a fretboard diagram. Press play to hear it strummed or picked one string at a time.',
      },
      {
        id: 'strum',
        title: 'Practice with a strum pattern',
        body: 'Play the song back at your tempo with patterns like Pop, Ballad or Driving while each chord lights up.',
      },
    ],
    strumName: 'Pop',
    strumLabel: 'Pop pattern: down, rest, down, up, rest, up, down, up',
    alsoTitle: 'Also in the box',
    also: ['Spelling hints for section names', 'Guitar tabs with playback', 'A clean print layout', 'ChordPro and text export', 'Light and dark theme'],
  },
  how: {
    title: 'Three steps from paste to play',
    sub: 'From a pasted song to a sheet you can play from.',
    steps: [
      { title: 'Paste or type', body: 'Paste a song from a chord site, or type lyrics with chords like [G] right before the word.' },
      { title: 'Fix and transpose', body: 'Click a chord to correct it. Change the key or capo until it fits your voice.' },
      { title: 'Play, print or share', body: 'Practice with the strum player, print a clean sheet, or export to ChordPro for other apps.' },
    ],
  },
  download: {
    title: 'Use it in your browser or on your desktop',
    sub: 'Both versions have the same features and open the same files, so songs move freely between them.',
    platforms: [
      { id: 'web', name: 'Browser', body: 'Chrome, Edge, Safari or Firefox. Nothing to install.', action: 'Start a chord sheet' },
      { id: 'windows', name: 'Windows', body: 'Desktop app for Windows 10 and 11. Works offline.', action: 'Download' },
      { id: 'mac', name: 'macOS', body: 'Desktop app for Mac. Works offline.', action: 'Download' },
    ],
    soon: 'Coming soon',
    privacyTitle: 'Your songs never leave your device.',
    privacyBody: 'Your account only holds your email. Songs are never uploaded: they are saved on your computer or phone, and you can export a full backup to a .chordcraft file at any time.',
  },
  faq: {
    title: 'Questions before your first song',
    sub: 'The questions musicians ask before they paste their first song.',
    items: [
      { q: 'Is ChordCraft free?', a: 'Yes. Every feature works without paying. You only need a free account.' },
      { q: 'Do I need an account?', a: 'Yes, a free one. Sign up with your email and a password the first time you open the app. The account only holds your email; your songs stay on your device.' },
      {
        q: 'Where are my songs saved?',
        a: 'On your device. The browser version keeps them in your browser storage, and the desktop app keeps them on your computer. Nothing is uploaded. Clearing your browser data removes them, so export a .chordcraft backup now and then.',
      },
      {
        q: 'Can I paste songs from chord websites?',
        a: 'Yes. Copy a song where the chords sit on their own line above the lyrics, paste it in, and ChordCraft converts it into bracket chords. Check the result against the original, since some sites format songs in unusual ways.',
      },
      {
        q: 'Which files can it open and save?',
        a: 'ChordCraft project files (.chordcraft), ChordPro files (.cho, .chopro, .chordpro, .crd) and plain text (.txt). A project file can hold one song or your whole library.',
      },
      { q: 'Does it work on my phone?', a: 'Yes, in a mobile browser. The layout adapts to small screens and the song list moves into a drawer. The desktop app is for Windows and macOS.' },
      { q: 'Does it work offline?', a: 'The desktop app works offline once you have logged in the first time. The browser version needs a connection to open the page, and your saved songs stay on the device either way.' },
      { q: 'Is it only for guitar?', a: 'Chord diagrams and playback are for guitar in standard tuning. The chord sheets themselves work for any instrument, including piano, ukulele and bass.' },
      { q: 'Does it understand Indonesian section names?', a: 'Yes. Reff, Bait, Pembuka, Jembatan and Penutup are recognised as Chorus, Verse, Intro, Bridge and Outro.' },
      { q: 'Can I print a song?', a: 'Yes. Print gives you a clean sheet with chords above the lyrics, without the editor around it.' },
    ],
  },
  final: {
    title: 'Your next chord sheet is one paste away.',
    sub: 'Open ChordCraft in your browser and paste the song you are learning.',
  },
  footer: {
    product: 'Product',
    legal: 'Legal',
    privacy: 'Privacy',
    terms: 'Terms',
    colophon: 'Set in Geist.',
    credits: 'Chord shapes from chords-db (MIT).',
    rights: 'ChordCraft',
    language: 'Language',
  },
  legal: {
    back: 'Back to home',
    updated: 'Last updated 10 November 2026',
    privacy: {
      title: 'Privacy',
      intro: 'ChordCraft is built so your songs stay with you.',
      sections: [
        { h: 'Your songs', p: 'Songs and settings are stored on your device: in your browser storage for the web version, or on your computer for the desktop app. They are not sent to us or to anyone else.' },
        { h: 'Your account', p: 'To use ChordCraft you create an account with your email and a password. We store your email, a scrambled (hashed) form of your password that cannot be turned back into the password, when you signed up, when you last used the app, and whether you use the web or desktop version. We use this only to let you log in and to count how many people use ChordCraft. We never sell it or share it for advertising. You can delete your account at any time from Settings in the app, which removes this data.' },
        { h: 'Emails and the bot check', p: 'We email you only about your account: a link to confirm your email address, and a link to reset your password when you ask for one. We never send newsletters or ads. When you sign up or ask for a password reset, Cloudflare Turnstile checks that you are a person and not an automated program. It looks at signals from your browser for this check only, without tracking cookies.' },
        { h: 'This website', p: 'The site that serves ChordCraft may keep standard server logs, such as IP address, browser type and the time of a request, to keep the service running. These logs are not used to identify you.' },
        { h: 'Cookies', p: 'ChordCraft uses one cookie to keep you logged in on the website. It does not use tracking or advertising cookies. It remembers your language choice in your browser storage.' },
        { h: 'Contact', p: 'Questions about privacy can be sent to {{email}}.' },
      ],
    },
    terms: {
      title: 'Terms',
      intro: 'By using ChordCraft you agree to these terms.',
      sections: [
        { h: 'Using ChordCraft', p: 'You may use ChordCraft for personal, church, school or band use. Do not use it to break the law or to harm the service.' },
        { h: 'Your account', p: 'You need a free account to use ChordCraft. Keep your password to yourself, since anyone with it can log in as you. We may close accounts that are used to harm the service.' },
        { h: 'Your content', p: 'The songs you write or paste are yours. Lyrics and chords written by others belong to their authors, so respect their copyright when you share or print them.' },
        { h: 'No warranty', p: 'ChordCraft is provided as it is. We work to keep it reliable, but we cannot promise it will be free of errors. Keep backups of songs that matter to you.' },
        { h: 'Changes', p: 'We may update these terms. The date above shows the latest version.' },
        { h: 'Contact', p: 'Questions about these terms can be sent to {{email}}.' },
      ],
    },
  },
  notFound: {
    title: 'This page does not exist.',
    body: 'The link may be old or mistyped. Head back to the first page to find what you need.',
    action: 'Back to home',
  },
};

export default en;
export type Copy = typeof en;
