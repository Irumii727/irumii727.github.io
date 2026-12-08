// =====================================================================
//  IRUMII — site config
//  This is the file to edit when you want to change what the site says.
//  Everything marked "placeholder" is waiting for your real info.
// =====================================================================

export const SITE = {
  name: "Irumii",
  tagline: "anime · manga · guitar · games · vibe-code",
  githubUser: "Irumii727",
  anilistUser: "IrumiiCh",
  // AniList titles marked 18+ are hidden from the public site. Set to true to show them.
  showAdult: false,
  // Genres left out of the "Top genres" sound effects.
  hideGenres: ["Hentai"],

  // The beat that drives the whole site (title screen, speed lines, mascot bob)
  bpm: 120,

  // ---------- Ch.2 Player Profile ----------
  // Your own profile picture. Leave as "" to use your AniList avatar.
  // Example: avatar: "assets/profile/avatar.png",
  avatar: "",
  playerClass: "Computer Engineering / 20 yrs old · Otaku · Builder",
  bio:
    "Hey, I'm Irumii! I binge anime, read way too much manga, play guitar, game a lot, " +
    "and build stuff in game engines and 3D tools. This site is my vibe-coding playground: " +
    "every new trick I learn ships here as a patch.",
  // level is out of 10. Anime/Manga levels are added live from AniList.
  stats: [
    { label: "Guitar", level: 6 },
    { label: "Gaming", level: 9 },
    { label: "Game Dev / 3D", level: 6 },
    { label: "Video Editing", level: 6 },
    { label: "Vibe-coding", level: 7 },
  ],
  likes: ["Anime binges", "Manga marathons", "Guitar riffs", "Rhythm games", "Game dev", "3D art", "Video edits", "Indie Bands and JROCK", "Weird Music Taste"],
  socials: [
    { label: "GitHub", url: "https://github.com/Irumii727" },
    { label: "AniList", url: "https://anilist.co/user/IrumiiCh/" },
  ],

  // ---------- Ch.3 Music & Guitar ----------
  // Track 0 is the site's own beat. Add your favourite songs below.
  //   url:   link to the song on YouTube / Spotify (opens in a new tab)
  //   cover: album art, e.g. "assets/music/song-cover.jpg" (optional)
  //   audio: ONLY for music you made yourself, e.g. "assets/music/my-song.mp3" (plays on the site)
  //   rights: optional custom credit line, e.g. "© 2024 Aniplex. Opening of Some Anime."
  music: [
    { title: "Your favourite song", artist: "Artist (placeholder)", url: "" },
    { title: "That anime opening", artist: "Artist (placeholder)", url: "" },
    { title: "Late-night coding track", artist: "Artist (placeholder)", url: "" },
  ],
  guitar: {
    // clips: use ONE of  audio: "assets/guitar/riff.mp3"  |  video: "assets/guitar/riff.mp4"  |  url: "https://youtu.be/..."
    gear: ["Guitar: (placeholder)", "Amp / interface: (placeholder)", "Favourite pick: (placeholder)"],
    clips: [{ title: "My first riff (placeholder)", url: "" }],
  },

  // ---------- Ch.4 Game Room ----------
  // image is optional, e.g. "assets/games/my-game.jpg" (a wide 16:9 screenshot looks best)
  // by: the developer/publisher, used on the Credits page, e.g. by: "HoYoverse"
  // rank: shown on the red badge ("—" hides it). rankLabel: the small caption above it (default "MY RANK"),
  //   e.g. rank: "Gold", rankLabel: "VALORANT"  or  rank: "S", rankLabel: "BEST GRADE"
  games: [
    { title: "Main game (placeholder)", genre: "Rhythm", rank: "S", status: "Playing" },
    { title: "Comfort game (placeholder)", genre: "RPG", rank: "—", status: "Replaying" },
    { title: "Competitive game (placeholder)", genre: "Shooter", rank: "Gold", rankLabel: "RANKED", status: "Grinding" },
  ],
  setup: ["PC / console: (placeholder)", "Controller / keyboard: (placeholder)", "Headset: (placeholder)"],

  // ---------- Ch.5 Workshop ----------
  // type shows as the tag. url and image are optional.
  // image example: "assets/workshop/my-render.png" (shows when the card is flipped)
  // credit: optional, if the project isn't 100% yours, e.g. "Model by X, textures by Y"
  workshop: [
    { title: "Roblox project (placeholder)", type: "GAME DEV", desc: "A game I'm building. Add a screenshot and link here.", url: "" },
    { title: "Blender render (placeholder)", type: "3D", desc: "A 3D scene or model I made.", url: "" },
    { title: "Video edit (placeholder)", type: "VIDEO", desc: "An edit, AMV or clip I cut.", url: "" },
    { title: "This website", type: "VIBE-CODE", desc: "Manga-ink rhythm site, built with AI in VS Code.", url: "https://github.com/Irumii727/irumii727.github.io" },
  ],

  // ---------- Credits page: anything else you used that isn't yours ----------
  // e.g. { what: "Background art", owner: "Artist name", url: "https://...", license: "CC BY 4.0" }
  credits: [],

  // ---------- Bonus: Omake (unlocked by the Konami code) ----------
  omake: [
    "Inku, the mascot, is drawn entirely in code. No image files at all.",
    "Every sound on this site is synthesized live in your browser.",
    "The title screen keeps a real beat. Try to get a combo of 16.",
    "Open the terminal (~) and type: secret",
  ],
};
