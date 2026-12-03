// The tracks the site's player (lib/music.ts) plays, as on tirthjivani.in, in order, round and
// round: the upbeat, groovy end of Apple's WWDC 25 and 26 keynote music,
// then the site's own "The Earth Prelude" to rest on.
//
// The WWDC songs are Apple Music's 30-second previews, streamed from Apple
// as its Search API serves them, each linked back to the song on Apple
// Music. Each carries a gain (dB) that brings it to -14 LUFS, the level
// Spotify and YouTube play at, as the Prelude is mastered: at full volume
// the music sits with the rest of what the computer plays, and the slider
// means the same on every track.

export type Track = {
  src: string;
  title: string;
  /** Left out where it isn't known. */
  artist?: string;
  /** The song on Apple Music. */
  link?: string;
  /** dB to bring it to -14 LUFS; 0 if left out. */
  gain?: number;
};

const preview = (path: string) =>
  `https://audio-ssl.itunes.apple.com/itunes-assets/${path}`;

export const TRACKS: Track[] = [
  {
    title: "Lucky U",
    artist: "TOKiMONSTA & Gavin Turek",
    src: preview("AudioPreview221/v4/a9/d0/0e/a9d00e56-af14-9fe5-bcd0-31ec57a37e1a/mzaf_8558167767052376040.plus.aac.p.m4a"),
    link: "https://music.apple.com/us/album/lucky-u/1795039608?i=1795040036",
    gain: -6.9,
  },
  {
    title: "Superbloom",
    artist: "Jessie Ware",
    src: preview("AudioPreview211/v4/b5/98/cd/b598cdee-8fe4-f6d6-8d95-dca7a543deaa/mzaf_13731710456481733538.plus.aac.p.m4a"),
    link: "https://music.apple.com/us/album/superbloom/1869414259?i=1869414264",
    gain: -6.3,
  },
  {
    title: "Tomás",
    artist: "Girl Ultra, Chromeo & Empress Of",
    src: preview("AudioPreview221/v4/40/5a/83/405a832c-d33b-7c7c-7a05-39985c9f05e0/mzaf_16928226813461879809.plus.aac.p.m4a"),
    link: "https://music.apple.com/us/album/tom%C3%A1s/1769608517?i=1769608518",
    gain: -4.4,
  },
  {
    title: "Dance on the World",
    artist: "Maribou State & North Downs",
    src: preview("AudioPreview211/v4/48/4a/f9/484af9f6-24ea-be82-af2e-082d8e798feb/mzaf_11559670180413054556.plus.aac.p.m4a"),
    link: "https://music.apple.com/us/album/dance-on-the-world/1716587925?i=1716588300",
    gain: -3.0,
  },
  {
    title: "Dance With Me",
    artist: "Grace Ives",
    src: preview("AudioPreview211/v4/77/e5/f0/77e5f0be-d30f-d62f-8a7e-e532c8fb37d0/mzaf_10526804243931147697.plus.aac.p.m4a"),
    link: "https://music.apple.com/us/album/dance-with-me/1846745719?i=1846745723",
    gain: -3.9,
  },
  {
    title: "JUMP",
    artist: "Mura Masa",
    src: preview("AudioPreview221/v4/8c/72/1a/8c721a08-47d2-eb8a-4b3e-3e8fa3778c6b/mzaf_13016671342066615226.plus.aac.p.m4a"),
    link: "https://music.apple.com/us/album/jump/1796156370?i=1796156375",
    gain: -6.5,
  },
  {
    title: "Ismanjemanje",
    artist: "Muzi",
    src: preview("AudioPreview211/v4/62/5a/79/625a79ef-9991-4713-ff59-ad444bc925a8/mzaf_3544754031399495581.plus.aac.p.m4a"),
    link: "https://music.apple.com/us/album/ismanjemanje/6767539389?i=6767540024",
    gain: -5.2,
  },
  {
    title: "Ready, Steady, Go!",
    artist: "Harry Styles",
    src: preview("AudioPreview211/v4/7f/5e/d4/7f5ed413-955a-4542-5720-3b1e220046be/mzaf_8161415601894480566.plus.aac.p.m4a"),
    link: "https://music.apple.com/us/album/ready-steady-go/1870984032?i=1870984038",
    gain: -4.8,
  },
  {
    title: "Written into Changes",
    artist: "Avalon Emerson",
    src: preview("AudioPreview221/v4/02/42/ff/0242ff40-f892-ee4f-51e8-4a9f2ba5c5d9/mzaf_681605049978770875.plus.aac.p.m4a"),
    link: "https://music.apple.com/us/album/written-into-changes/1861954566?i=1861954622",
    gain: -6.3,
  },
  {
    title: "Pink Pony Club",
    artist: "Chappell Roan",
    src: preview("AudioPreview211/v4/fc/52/be/fc52be82-306b-6da5-286b-61056757c008/mzaf_1618848737251148796.plus.aac.p.m4a"),
    link: "https://music.apple.com/us/album/pink-pony-club/1675173434?i=1675173768",
    gain: -4.6,
  },
  // Streamed from the portfolio, so every tool shares the one file.
  { src: "https://tirthjivani.in/audio/the-earth-prelude.m4a", title: "The Earth Prelude" },
];
