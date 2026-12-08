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
  // Your birthday (year-month-day). {age} in the text below is worked out from it, so it goes up by itself,
  // and on this day the site switches to birthday mode (preview it any day by adding ?birthday to the address).
  birthday: "2005-12-25",
  playerClass: "Computer Engineering / {age} yrs old · Otaku · Builder",
  bio:
    "Hello chatt 🔥 I'm Irumii! {age} yrs old, birthday on December 25 💔. " +
    "I love every kind of rhythm game (maimai since January, already 13k 🤑) and pretty much anything playable on PC and mobile. " +
    "Lately I've been visiting different branches just to play on their maimai cabs. " +
    "When I have time I read manga, watch anime and play guitar. Friendly, I promise 🙏",
  // level is out of 10. Anime/Manga levels are added live from AniList.
  stats: [
    { label: "Guitar", level: 6 },
    { label: "Gaming", level: 9 },
    { label: "Rhythm Games", level: 9 },
    { label: "Game Dev / 3D", level: 6 },
    { label: "Video Editing", level: 6 },
    { label: "Vibe-coding", level: 7 },
  ],
  likes: ["Anime binges", "Manga marathons", "Guitar riffs", "Rhythm games", "Game dev", "3D art", "Video edits", "Indie Bands and JROCK", "Weird Music Taste", "maimai", "Arcade hopping"],
  socials: [
    { label: "GitHub", url: "https://github.com/Irumii727" },
    { label: "AniList", url: "https://anilist.co/user/IrumiiCh/" },
    { label: "TikTok", url: "https://www.tiktok.com/@irumiich" },
    { label: "YouTube", url: "https://www.youtube.com/@IrumiiCh" },
    { label: "Twitch", url: "https://www.twitch.tv/irumiich" },
    { label: "Instagram", url: "https://www.instagram.com/irumiich/" },
    { label: "Facebook", url: "https://www.facebook.com/CGPT25" },
    { label: "Steam", url: "https://steamcommunity.com/id/irumiich/" },
    { label: "Re:ANIME", url: "https://reanime.to/@Irumii" },
  ],

  // ---------- Ch.3 Music & Guitar ----------
  // Track 0 is the site's own beat. Add your favourite songs below.
  //   url:   link to the song on YouTube / Spotify (opens in a new tab)
  //   cover: album art, e.g. "assets/music/song-cover.jpg" (optional)
  //   audio: ONLY for music you made yourself, e.g. "assets/music/my-song.mp3" (plays on the site)
  //   rights: optional custom credit line, e.g. "© 2024 Aniplex. Opening of Some Anime."
  // Each track: title, jp (optional original title), artist, cover (square image), audio (mp3, or an mp4 works too).
  // The track's colours are picked from its cover automatically. To choose one yourself add  color: "#e8202a"
  music: [
    { title: "Ashitamo", jp: "明日も", artist: "SHISHAMO", album: "SHISHAMO 4",
      cover: "assets/music/Ashitamo/cover.jpg", audio: "assets/music/Ashitamo/Ashitamo - 320.MP3" },
    { title: "Kimi no Kanojo", jp: "君の彼女", artist: "000 × TOKOTOKO (西沢さんP)",
      cover: "assets/music/Kimi no Kanojo/cover.jpg",
      audio: "assets/music/Kimi no Kanojo/君の彼女  kimi no kanojo - 000×TOKOTOKO（西沢さんP） - 320.MP3" },
    { title: "Unmei no Hito", jp: "運命の人", artist: "PERKERS",
      cover: "assets/music/Unmei no Hito/cover.jpg", audio: "assets/music/Unmei no Hito/運命の人 - 320.MP3" },
    // color: the green frame around the SHISHAMO 8 album art (the square crop trims it off)
    { title: "Watashi no Mamade", artist: "SHISHAMO", album: "SHISHAMO 8", color: "#14ae66",
      cover: "assets/music/Watashi no Mamade - Shishamo/cover.jpg",
      audio: "assets/music/Watashi no Mamade - Shishamo/Watashi No Mamade - 720.mp4" },
    { title: "Ah, Mou.", jp: "あぁ、もう。", artist: "Saucy Dog",
      cover: "assets/music/Ah Mou/cover.jpg", audio: "assets/music/Ah Mou/あぁ、もう。.mp3" },
    { title: "Skins", jp: "スキンズ", artist: "ASIAN KUNG-FU GENERATION",
      cover: "assets/music/Skins/cover.jpg", audio: "assets/music/Skins/ASIAN KUNG-FU GENERATION - Skins.mp3" },
    { title: "Nakaniwa no Shoujotachi", jp: "中庭の少女たち", artist: "SHISHAMO", album: "SHISHAMO 3",
      cover: "assets/music/Nakaniwa no Shoujotachi/cover.jpg",
      audio: "assets/music/Nakaniwa no Shoujotachi/SHISHAMO - Nakaniwa no Shoujotachi (Español_Romaji).mp3" },
    { title: "Nettaiya", jp: "熱帯夜", artist: "SHISHAMO", album: "SHISHAMO 3",
      cover: "assets/music/Nettaiya/cover.jpg", audio: "assets/music/Nettaiya/SHISHAMO「熱帯夜」.mp3" },
  ],
  guitar: {
    // clips: use ONE of  audio: "assets/guitar/riff.mp3"  |  video: "assets/guitar/riff.mp4"  |  url: "https://youtu.be/..."
    gear: ["Guitar: (placeholder)", "Amp / interface: (placeholder)", "Favourite pick: (placeholder)"],
    clips: [{ title: "My first riff (placeholder)", url: "" }],
  },

  // ---------- Ch.4 Game Room ----------
  // My Top 10 right now, in order. image is optional, e.g. "assets/games/my-game.jpg" (a wide 16:9 screenshot looks best)
  // by: the developer/publisher, used on the Credits page, e.g. by: "HoYoverse"
  // rank: shown on the red badge ("—" or leaving it out hides it). rankLabel: the small caption above it (default "MY RANK"),
  //   e.g. rank: "Gold", rankLabel: "VALORANT"  or  rank: "S", rankLabel: "BEST GRADE"
  // note: an optional extra line. facts: optional [label, value] pairs (the featured card shows them)
  // featured: true makes the card twice as wide
  games: [
    { title: "maimai DX", genre: "Rhythm · Arcade", status: "Playing since Jan 2026", by: "SEGA",
      rank: "13554", rankLabel: "RATING", featured: true,
      note: "Going to different branches just to visit their maimai cabs is a hobby now.",
      facts: [
        ["Dan", "七段"],
        ["Class", "B5"],
        ["Stars", "★ 188"],
        ["Total plays", "332"],
        ["Best score", "Break The Speakers · 100.7263% SSS+"],
        ["SSS+ / SSS / FC", "12 / 53 / 57"],
      ] },
    { title: "Fortnite", genre: "Battle royale", by: "Epic Games" },
    { title: "Mobile Legends: Bang Bang", genre: "MOBA · Mobile", by: "Moonton" },
    { title: "Danganronpa 1 · 2 · 3", genre: "Mystery · Visual novel", by: "Spike Chunsoft" },
    { title: "Yakuza 0", genre: "Action · Crime drama", by: "SEGA / Ryu Ga Gotoku Studio" },
    { title: "Neverness to Everness", genre: "Open-world RPG", by: "Hotta Studio / Perfect World Games" },
    { title: "Zenless Zone Zero", genre: "Action RPG", by: "HoYoverse" },
    { title: "Valorant / League of Legends", genre: "Tactical shooter · MOBA", by: "Riot Games" },
    { title: "osu!", genre: "Rhythm", by: "ppy Pty Ltd" },
    { title: "Roblox", genre: "Sandbox · Everything", by: "Roblox Corporation" },
  ],
  // Honorary games: still installed (or retired, but not forgotten). tag shows as a little stamp.
  honorary: [
    { title: "Guilty Gear -Strive-", genre: "Fighting", by: "Arc System Works" },
    { title: "Hatsune Miku: Project DIVA Mega Mix+", genre: "Rhythm", by: "SEGA. Hatsune Miku © Crypton Future Media, INC" },
    { title: "Persona 3 Reload / Persona 4 Golden / Persona 4 Arena Ultimax", genre: "JRPG · Fighting", by: "ATLUS / SEGA" },
    { title: "Strinova", genre: "Anime shooter", by: "iDreamSky" },
    { title: "Aniimo", genre: "Creature-collecting RPG" },
    { title: "Project SEKAI", genre: "Rhythm · Mobile", tag: "RETIRED", note: "still installed though",
      by: "SEGA / Colorful Palette. Hatsune Miku © Crypton Future Media, INC" },
    { title: "BanG Dream! Girls Band Party!", genre: "Rhythm · Mobile", tag: "RETIRED", note: "I miss playing Bandori", by: "Craft Egg / Bushiroad" },
    { title: "Phigros", genre: "Rhythm · Mobile", by: "Pigeon Games" },
    { title: "Geometry Dash", genre: "Rhythm platformer", by: "RobTop Games" },
    { title: "CHUNITHM / Taiko no Tatsujin", genre: "Rhythm · Arcade", by: "SEGA / Bandai Namco" },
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
