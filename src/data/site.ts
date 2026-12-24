import counts from './package-counts.json';

// Packages published on NuGet, npm and pub.dev. One repository can publish several.
export const packageCount = counts.nuget + counts.npm + counts.pub;

export const gamesClubSlides = [
  { src: '/img/gc-home-desktop.jpg', caption: 'Home: play as a guest or sign in' },
  { src: '/img/gc-daily-desktop.jpg', caption: 'Daily puzzle: Twin Rings' },
  { src: '/img/gc-flower-desktop.jpg', caption: 'Puzzle with its target pattern' },
];

export const docsSlides = [
  { src: '/img/docs-pkg.jpg', caption: 'Package overview: subscriptions' },
  { src: '/img/docs-home.jpg', caption: 'Docs home: every package in one place' },
  { src: '/img/docs-pkg-dark.jpg', caption: 'Dark theme' },
];

export const steps = [
  { n: '01', title: 'Understand', text: 'We map the problem, your data and your constraints before proposing anything.' },
  { n: '02', title: 'Design', text: 'A written architecture and plan you can review, with the trade-offs stated.' },
  { n: '03', title: 'Build and ship', text: 'Small, working releases you can try, each with tests and documentation.' },
  { n: '04', title: 'Run', text: 'We deploy, monitor and support it, or hand it to your team fully documented.' },
];

export const contact = {
  email: 'hello@masonlab.one',
  whatsapp: 'https://wa.me/923323773111',
  whatsappLabel: '+92 332 3773111',
  github: 'https://github.com/masonlab-one',
};
