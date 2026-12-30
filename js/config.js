// =====================================================================
//  IRUMII — site config
//  This is the file to edit when you want to change what the site says.
//  Everything marked "placeholder" is waiting for your real info.
// =====================================================================

// maimai numbers, used on the Top 10 card AND in the maimai corner. Once maimai/SETUP.md is done they update by
// themselves and these are only the fallback; until then, update them here.
const MAIMAI_RATING = 13694;
const MAIMAI_PLAYS = 369;

export const SITE = {
  name: "Irumii",
  tagline: "anime · manga · guitar · games · vibe-code",
  discordId: "851462743064051712",
  // Games outside the two Game Room lists that may appear in Discord presence.
  discordGames: ["Minecraft", "Minecraft: Java Edition", "Counter-Strike 2", "Terraria",
    "Genshin Impact", "Honkai: Star Rail", "Dead by Daylight", "TEKKEN 8",
    "Marvel Rivals", "Muse Dash", "Hell Let Loose", "Rainbow Six Siege", "Persona 5 Royal",
    "Dying Light", "Hogwarts Legacy", "Ghostrunner", "Ghostrunner 2", "Umamusume: Pretty Derby"],
  // Ch.8 guestbook: the web app link from guestbook/SETUP.md (ends in /exec). Empty = the mailbox shows as closed.
  guestbookUrl: "https://script.google.com/macros/s/AKfycbwL7de2Z5UqpR0wtzgRGp-dUqGNVZcUrh_rWK7UMPvi6HfZgpq-AR703R5pkj1UQCs/exec",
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
    { label: "Re:ANIME", url: "https://reanime.cz/@Irumii/activity" },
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
    //   Videos show as story cards under the fretboard (newest first). Optional: poster (a .jpg), date,
    //   original + from (the song's artist / the anime or game it's from, also used on the Credits page),
    //   hint: a clue instead of the song name (a "guess the song" clip). Add answer: "..." to reveal it.
    // gear: hidden while empty. e.g. ["Guitar: ...", "Amp / interface: ...", "Favourite pick: ..."]
    gear: [],
    clips: [
      { title: "Watashi no Koi wa Hotchkiss", jp: "私の恋はホッチキス", tag: "SOLO", original: "Houkago Tea Time", from: "K-ON!",
        date: "2023-08-24", video: "assets/guitar/2023-08-24-hotchkiss.mp4", poster: "assets/guitar/2023-08-24-hotchkiss.jpg" },
      { title: "Centimeter", jp: "センチメートル", original: "the peggies", from: "Rent-A-Girlfriend",
        date: "2024-11-14", video: "assets/guitar/2024-11-14-centimeter.mp4", poster: "assets/guitar/2024-11-14-centimeter.jpg" },
      { title: "Guess the BGM?", hint: "Childhood game / nasa GBA nilalaro", answer: "",
        date: "2024-12-14", video: "assets/guitar/2024-12-14-guess-the-bgm.mp4", poster: "assets/guitar/2024-12-14-guess-the-bgm.jpg" },
    ],
  },

  // ---------- Ch.4 Game Room ----------
  // My Top 10 right now, in order. image is optional: a wide banner (460x215 shape) across the top of the card
  // art: for official art, the page(s) it came from (shown on the Credits page). Leave it out for my own screenshots
  // by: the developer/publisher, used on the Credits page, e.g. by: "HoYoverse"
  // rank: shown on the red badge ("—" or leaving it out hides it). rankLabel: the small caption above it (default "MY RANK"),
  //   e.g. rank: "Gold", rankLabel: "VALORANT"  or  rank: "S", rankLabel: "BEST GRADE"
  // note: an optional extra line. facts: optional [label, value] pairs (the featured card shows them)
  // featured: true makes the card twice as wide
  games: [
    { title: "maimai DX", genre: "Rhythm · Arcade", status: "Playing since Jan 2026", by: "SEGA",
      image: "assets/games/top10/maimai.webp", art: ["https://maimai.sega.com/"],
      rank: String(MAIMAI_RATING), rankLabel: "RATING", featured: true,
      note: "Going to different branches just to visit their maimai cabs is a hobby now.",
      facts: [
        ["Dan", "七段"],
        ["Class", "B5"],
        ["Stars", "★ 217"],
        ["Total plays", String(MAIMAI_PLAYS)],
        ["Best score", "Break The Speakers · 100.8898% SSS+"],
        ["SSS+ / SSS / FC", "19 / 63 / 68"],
      ] },
    { title: "Fortnite", genre: "Battle royale", by: "Epic Games",
      image: "assets/games/top10/fortnite.webp", art: ["https://www.fortnite.com/"] },
    { title: "Mobile Legends: Bang Bang", genre: "MOBA · Mobile", by: "Moonton",
      image: "assets/games/top10/mobile-legends.webp", art: ["https://www.mobilelegends.com/"] },
    { title: "Danganronpa 1 · 2 · 3", genre: "Mystery · Visual novel", by: "Spike Chunsoft",
      image: "assets/games/top10/danganronpa.webp", art: ["https://store.steampowered.com/app/413410/", "https://store.steampowered.com/app/413420/", "https://store.steampowered.com/app/567640/"] },
    { title: "Yakuza 0", genre: "Action · Crime drama", by: "SEGA / Ryu Ga Gotoku Studio",
      image: "assets/games/top10/yakuza-0.webp", art: ["https://store.steampowered.com/app/638970/"] },
    { title: "Neverness to Everness", genre: "Open-world RPG", by: "Hotta Studio / Perfect World Games",
      image: "assets/games/top10/neverness-to-everness.webp", art: ["https://store.steampowered.com/app/4508340/"] },
    { title: "Zenless Zone Zero", genre: "Action RPG", by: "HoYoverse",
      image: "assets/games/top10/zenless-zone-zero.webp", art: ["https://store.steampowered.com/app/4162040/"] },
    { title: "Valorant / League of Legends", genre: "Tactical shooter · MOBA", by: "Riot Games",
      image: "assets/games/top10/valorant-league.webp", art: ["https://playvalorant.com/en-us/media/", "https://www.leagueoflegends.com/en-us/how-to-play/"] },
    { title: "osu!", genre: "Rhythm", by: "ppy Pty Ltd",
      image: "assets/games/top10/osu.webp", art: ["https://github.com/ppy/osu-resources"], license: "CC BY-NC 4.0" },
    { title: "Roblox", genre: "Sandbox · Everything", by: "Roblox Corporation",
      image: "assets/games/top10/roblox.webp", art: ["https://www.roblox.com/"] },
  ],
  // ---------- maimai corner (in Ch.4, under the Top 10) ----------
  // firstCredit: the day of my first maimai credit (2nd week of January 2026).
  // branches: every arcade I've played maimai at, in the order I visited. aime: true marks the special one.
  // photo: optional picture for the stamp. Use your own photos, or freely licensed ones (credit them: by + license + link).
  //   Current mall photos are from Wikimedia Commons; the Credits page lists them automatically.
  maimai: {
    rating: MAIMAI_RATING,
    plays: MAIMAI_PLAYS,
    firstCredit: "2026-01-08",
    branches: [
      { name: "Timezone SM Mall of Asia", area: "Pasay",
        photo: { src: "assets/maimai/moa.jpg", by: "Ralff Nestor Nacor", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:SM_Mall_of_Asia,_Pasay,_Sep_2025_(1).jpg" } },
      { name: "SM Megamall", area: "Mandaluyong",
        photo: { src: "assets/maimai/megamall.jpg", by: "Ralff Nestor Nacor", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:SM_Megamall,_Ortigas_Center,_Apr_2025.jpg" } },
      { name: "SM Sta. Mesa", area: "Manila",
        photo: { src: "assets/maimai/stamesa.jpg", by: "Ralff Nestor Nacor", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:SM_City_Sta._Mesa,_Q.C.,_Jul_2026_(1).jpg" } },
      { name: "SM San Lazaro", area: "Manila", aime: true, note: "where I bought my Aime card",
        photo: { src: "assets/maimai/sanlazaro.jpg", by: "SuperFranztendo 64", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:SM_CITY_SAN_LAZARO_2023.jpg" } },
      { name: "SM Marikina", area: "Marikina",
        photo: { src: "assets/maimai/marikina.jpg", by: "Ralff Nestor Nacor", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:SM_City_Marikina,_Dec_2023.jpg" } },
      { name: "SM Grand Central", area: "Caloocan",
        photo: { src: "assets/maimai/grandcentral.jpg", by: "Ralff Nestor Nacor", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:SM_City_Grand_Central,_Caloocan,_June_2025.jpg" } },
      { name: "SM North EDSA", area: "Quezon City",
        photo: { src: "assets/maimai/northedsa.jpg", by: "Ralff Nestor Nacor", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:SM_City_North_EDSA,_Q.C.,_Aug_2025.jpg" } },
      { name: "Timezone Glorietta 4", area: "Makati",
        photo: { src: "assets/maimai/glorietta.jpg", by: "ScarletViolet", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:Glorietta_2024.jpg" } },
      { name: "Timezone Gateway 2", area: "Cubao",
        photo: { src: "assets/maimai/gateway.jpg", by: "Ralff Nestor Nacor", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:Gateway_Mall_2,_Araneta_City,_Cubao,_Q.C.,_Sep_2026_(3).jpg" } },
      { name: "Timezone Robinsons Magnolia", area: "Quezon City",
        photo: { src: "assets/maimai/magnolia.jpg", by: "Judgefloro", license: "Public domain", link: "https://commons.wikimedia.org/wiki/File:09789jfAurora_Boulevard_Landmarks_Magnolia_Kaunlaran_Robinsons_Quezon_Cityfvf_18.jpg" } },
      { name: "QPower Station, Power Plant Mall", area: "Rockwell",
        photo: { src: "assets/maimai/powerplant.jpg", by: "RFNirmala", license: "CC0", link: "https://commons.wikimedia.org/wiki/File:Rockwell_Power_Plant_Mall_C_(Dec_6,_2024).jpg" } },
    ],
    // My Best 50: the charts that make up the rating. Each row is
    //   [song, difficulty, "DX" or "STD", chart constant, achievement %, rating points, "FC" / "FC+" / "",
    //    jacket file name in assets/maimai/jackets/ (without .webp), artist as credited in the game]
    //   fresh: the 15 best from the current version · past: the 35 best from older versions. Together they add up to MAIMAI_RATING.
    best50: {
      date: "2026-12-30",
      fresh: [
        ["Break The Speakers", "EXPERT", "DX", 12.9, 100.8898, 290, "FC+", "cd7cdd7115f1ff5f", "DJ Myosuke"],
        ["ZEUS", "EXPERT", "DX", 12.8, 100.6476, 288, "", "1b7f907d0295f73b", "DÉ DÉ MOUSE & KAJI"],
        ["うたかたよいかないで", "MASTER", "DX", 13.2, 100.3643, 286, "", "17b2fa631b0824d7", "HIMEHINA"],
        ["Aegisfortia", "EXPERT", "DX", 12.7, 100.6952, 285, "FC+", "774cf029bb5a3469", "お月さま交響曲"],
        ["Let's ミクササイズ！！", "EXPERT", "DX", 12.4, 100.8275, 279, "FC+", "08cbc4bd3390930d", "cosMo＠暴走P「Fit Boxing feat. 初音ミク -ミクといっしょにエクササイズ-」"],
        ["LEMON MELON COOKIE", "Re:MASTER", "DX", 13.3, 99.7205, 279, "", "4231978adaae3582", "TAK"],
        ["デンデラパーティーナイト", "MASTER", "DX", 13.4, 99.1694, 276, "", "d352008e0f49d5d9", "森羅万象"],
        ["RE Aoharu", "MASTER", "DX", 13.7, 98.9399, 275, "", "21e5f789b15956f9", "Nor「ブルーアーカイブ -Blue Archive-」"],
        ["サイエンス", "MASTER", "DX", 13.0, 99.9497, 274, "", "6ceb98c44af7be68", "MIMI"],
        ["ヤミナベ!!!!", "EXPERT", "DX", 12.6, 100.2028, 272, "", "48b784c73d0cba6b", "cosMo＠暴走P"],
        ["テトリス", "MASTER", "DX", 12.0, 100.8699, 270, "FC+", "9bba8b74ff4eab24", "柊マグネタイト"],
        ["テトリス", "Re:MASTER", "DX", 13.7, 97.9492, 268, "", "9bba8b74ff4eab24", "柊マグネタイト"],
        ["色彩過剰のダイアリーミュージック", "EXPERT", "DX", 12.7, 99.8941, 267, "FC", "e983556daa1209a7", "イロドリミドリ"],
        ["愛♡スクリ～ム！", "Re:MASTER", "DX", 13.4, 98.3047, 267, "", "069d0198272b463e", "AiScReam[黒澤ルビィ(CV.降幡 愛)、上原歩夢(CV.大西亜玖璃)、若菜四季(CV.大熊和奏)]"],
        ["殿ッ！？ご乱心！？", "EXPERT", "DX", 12.7, 99.6296, 266, "", "8b1d4ada02babe00", "Shu feat. 天羽しろっぷ"],
      ],
      past: [
        ["FREEDOM DiVE (tpz Overcute Remix)", "EXPERT", "STD", 12.8, 100.8773, 288, "FC+", "cd0737f073f7c32c", "t+pazolite"],
        ["ATLAS RUSH", "EXPERT", "DX", 12.6, 100.6081, 283, "FC", "499800c520a31d54", "kanone"],
        ["氷滅の135小節", "EXPERT", "DX", 13.4, 99.8483, 282, "FC", "b28c21f0d14c6e26", "大国奏音"],
        ["Xaleid◆scopiX", "EXPERT", "DX", 13.7, 99.0289, 282, "", "7bf12d9c7382a32c", "xi"],
        ["ENERGY SYNERGY MATRIX", "EXPERT", "STD", 13.0, 100.3224, 281, "", "ad29b9d9b5fe0220", "Tanchiky"],
        ["Xevel", "EXPERT", "STD", 12.9, 100.3094, 279, "FC", "a1a92cb034053e70", "Tatsh"],
        ["空回りライブラリ", "MASTER", "DX", 12.8, 100.4529, 277, "", "143a62b2d78eca40", "雪乃イト"],
        ["ヒバリ", "MASTER", "DX", 13.4, 99.0398, 276, "", "fed4dfdcc7c7554f", "HIMEHINA"],
        ["Elemental Ethnic", "EXPERT", "DX", 12.7, 100.3611, 275, "FC", "d24d81a72fa103e9", "Yooh"],
        ["エゴロック", "MASTER", "DX", 13.8, 98.4286, 275, "", "a0d49a6de0c2951d", "すりぃ"],
        ["#狂った民族２ PRAVARGYAZOOQA", "EXPERT", "DX", 12.7, 100.191, 274, "FC", "1bde84ebe909f8bc", "DJ Raisei"],
        ["きゅうくらりん", "MASTER", "DX", 13.7, 98.5746, 274, "", "89a9a20b498524c9", "いよわ"],
        ["超最終鬼畜妹フランドール・S", "EXPERT", "DX", 12.6, 100.3626, 273, "FC", "6cf3e3f842e52194", "ビートまりお×まろん"],
        ["バカ通信", "MASTER", "DX", 13.6, 98.9249, 273, "", "5826cc96ab759012", "isonosuke"],
        ["Ref:rain (for 7th Heaven)", "MASTER", "DX", 14.0, 97.8533, 273, "", "3012b0903feb6e15", "カモメサノエレクトリックオーケストラ include Limonène"],
        ["MarbleBlue.", "EXPERT", "DX", 12.9, 99.9987, 272, "FC", "297d6d7da385d698", "MisoilePunch♪"],
        ["Λzure Vixen", "EXPERT", "DX", 13.2, 99.1909, 272, "", "52844a4b40958122", "かめりあ"],
        ["エイプリルスター", "MASTER", "DX", 13.2, 99.3318, 272, "", "3a6c5504f3f68c11", "OSTER project"],
        ["MYTH Re：LEASE", "EXPERT", "DX", 12.9, 99.8788, 271, "", "bf9cd35017832f93", "打打だいず Vs. Tanchiky Vs. uma Vs. モリモリあつし"],
        ["きゅびずむ", "MASTER", "DX", 12.9, 99.9088, 271, "FC", "d4f287d89b9d0f60", "超てんちゃん"],
        ["初音ミクの消失", "EXPERT", "DX", 12.0, 100.5561, 270, "FC", "1a02c2684d829331", "cosMo＠暴走P"],
        ["Last Kingdom", "EXPERT", "DX", 12.5, 100.3242, 270, "FC+", "0f5e140d7b059b50", "USAO"],
        ["愛包ダンスホール", "MASTER", "DX", 13.1, 99.1341, 270, "", "264d51b84676ad67", "HIMEHINA"],
        ["Don't Fight The Music", "EXPERT", "DX", 12.8, 99.9169, 269, "", "2e9da84e3e523f2f", "黒魔"],
        ["シカ色デイズ", "MASTER", "DX", 12.8, 99.6811, 269, "", "e4740daf60ccd1dc", "シカ部 [鹿乃子のこ (CV.潘めぐみ)、虎視虎子 (CV.藤田 咲)、虎視餡子 (CV.田辺留依)、馬車芽めめ (CV.和泉風花)]"],
        ["オーバーライド", "MASTER", "DX", 13.4, 98.8921, 269, "", "7fc9d2db1826507b", "吉田夜世"],
        ["ライアーダンサー", "MASTER", "DX", 13.1, 99.0464, 269, "", "3ecd712a72f9b81a", "マサラダ"],
        ["スカーレット警察のゲットーパトロール24時", "MASTER", "DX", 13.5, 98.2108, 269, "", "5f9f0619083ebab0", "七条レタスグループ"],
        ["OMAKENO Stroke", "MASTER", "DX", 13.8, 97.6616, 269, "", "d944767a84263966", "t+pazolite"],
        ["Session High⤴", "MASTER", "STD", 12.8, 99.7579, 269, "", "e5e9134fbae3c1da", "イロドリミドリ「CHUNITHM」"],
        ["BREaK! BREaK! BREaK!", "EXPERT", "DX", 12.8, 99.5252, 268, "", "91737a421106e7ca", "HiTECH NINJA vs Cranky"],
        ["系ぎて", "EXPERT", "DX", 13.8, 97.0729, 267, "", "1ace9e4612c5e020", "rintaro soma"],
        ["エータ・ベータ・イータ", "EXPERT", "DX", 12.4, 100.048, 267, "FC", "241ef09441315f33", "ルゼ"],
        ["㋰責任集合体", "MASTER", "DX", 13.4, 98.4552, 267, "", "a53cf82eedd35750", "マサラダ"],
        ["春嵐", "MASTER", "DX", 13.4, 98.2575, 267, "", "59ae73d58c1962d3", "john"],
      ],
    },
    // Auto-added photos (maimai/SETUP.md): only ones taken on this day or later, minus the ids listed in hidePhotos
    autoPhotosFrom: "2026-12-31",
    hidePhotos: [],
    // album: my maimai photo album (the cab's end-of-song photo). Newest at the end; the site shows newest first.
    //   img: the file name in assets/maimai/album/ (without .webp; a "-sm" thumbnail sits next to it)
    //   diff: BASIC / ADVANCED / EXPERT / MASTER / Re:MASTER · score: my achievement % · place: 1 or 2 (in the 2-player sync; leave it out for a solo play)
    //   rating: my DX rating shown on the photo · fc: true, "FC" or "FC+" for a full combo
    album: [
      { date: "2026-10-21", song: "RE Aoharu", diff: "MASTER", level: "13+", score: 98.7772, place: 1, rating: 13361, img: "2026-10-21-re-aoharu" },
      { date: "2026-10-22", song: "うたかたよいかないで", diff: "MASTER", level: "13", score: 100.1117, place: 1, rating: 13382, img: "2026-10-22-utakata" },
      { date: "2026-10-23", song: "愛包ダンスホール", diff: "MASTER", level: "13", score: 98.4868, place: 1, rating: 13414, img: "2026-10-23-aikurusu" },
      { date: "2026-10-29", song: "Let's ミクササイズ！！", diff: "EXPERT", level: "12", score: 100.7273, place: 1, rating: 13455, img: "2026-10-29-mixercise" },
      { date: "2026-11-19", song: "Xevel", diff: "EXPERT", level: "12+", score: 99.2936, place: 2, fc: true, rating: 13486, img: "2026-11-19-xevel" },
      { date: "2026-11-19", song: "World's end BLACKBOX", diff: "EXPERT", level: "13", score: 98.6430, place: 2, rating: 13487, img: "2026-11-19-blackbox" },
      { date: "2026-11-24", song: "KONNANじゃないっ！", diff: "MASTER", level: "13", score: 97.6421, place: 2, rating: 13521, img: "2026-11-24-konnan" },
      { date: "2026-11-27", song: "Cryogenic", diff: "MASTER", level: "13+", score: 93.1428, place: 2, rating: 13542, img: "2026-11-27-cryogenic" },
      { date: "2026-11-28", song: "スカーレット警察のゲットーパトロール24時", diff: "MASTER", level: "13", score: 98.2108, place: 2, rating: 13551, img: "2026-11-28-scarlet" },
      { date: "2026-12-03", song: "殿ッ！？ご乱心！？", diff: "EXPERT", level: "12+", score: 99.6296, place: 1, rating: 13554, img: "2026-12-03-tono" },
      { date: "2026-12-09", song: "Break The Speakers", diff: "MASTER", level: "14+", score: 92.8959, place: 2, rating: 13558, img: "2026-12-09-break-the-speakers" },
      { date: "2026-12-09", song: "セカイ", diff: "MASTER", level: "12+", score: 98.5247, place: 1, rating: 13558, img: "2026-12-09-sekai" },
      { date: "2026-12-09", song: "LEMON MELON COOKIE", diff: "Re:MASTER", level: "13", score: 99.7205, place: 2, rating: 13558, img: "2026-12-09-lemon-melon-cookie" },
      { date: "2026-12-11", song: "ヤミナベ!!!!", diff: "EXPERT", level: "12+", score: 99.5927, rating: 13559, img: "2026-12-11-yaminabe" },
      { date: "2026-12-11", song: "エイプリルスター", diff: "MASTER", level: "13", score: 98.6814, place: 1, rating: 13567, img: "2026-12-11-april-star" },
      { date: "2026-12-11", song: "Transcend Lights", diff: "MASTER", level: "13", score: 91.6767, place: 2, rating: 13572, img: "2026-12-11-transcend-lights" },
      { date: "2026-12-29", song: "Ref:rain (for 7th Heaven)", diff: "MASTER", level: "14", score: 97.8533, place: 2, rating: 13601, img: "2026-12-29-refrain" },
      { date: "2026-12-29", song: "Break The Speakers", diff: "EXPERT", level: "12+", score: 100.8898, fc: "FC+", rating: 13602, img: "2026-12-29-break-the-speakers" },
      { date: "2026-12-29", song: "#狂った民族２ PRAVARGYAZOOQA", diff: "EXPERT", level: "12+", score: 99.6166, place: 1, rating: 13618, img: "2026-12-29-pravargyazooqa" },
      { date: "2026-12-29", song: "Destr0yer", diff: "MASTER", level: "12+", score: 98.3012, place: 1, rating: 13624, img: "2026-12-29-destr0yer" },
      { date: "2026-12-30", song: "INTJINTPENTJENTPINFJENFJINFPENFPISTJISFJESTJESFJESTPISTPISFPESFP", diff: "MASTER", level: "13", score: 96.7889, place: 2, rating: 13625, img: "2026-12-30-intj" },
      { date: "2026-12-30", song: "デンデラパーティーナイト", diff: "MASTER", level: "13", score: 99.1694, rating: 13661, img: "2026-12-30-dendera" },
      { date: "2026-12-30", song: "tape/stop/night", diff: "MASTER", level: "12+", score: 99.1372, place: 1, rating: 13661, img: "2026-12-30-tape-stop-night" },
      { date: "2026-12-30", song: "Elemental Ethnic", diff: "EXPERT", level: "12+", score: 100.0556, place: 1, rating: 13678, img: "2026-12-30-elemental-ethnic" },
      { date: "2026-12-30", song: "氷滅の135小節", diff: "EXPERT", level: "13", score: 99.6960, fc: "FC", rating: 13682, img: "2026-12-30-hyometsu" },
      { date: "2026-12-30", song: "FREEDOM DiVE (tpz Overcute Remix)", diff: "EXPERT", level: "12+", score: 100.8773, fc: "FC+", rating: 13694, img: "2026-12-30-freedom-dive" },
    ],
  },

  // Honorary games: still installed (or retired, but not forgotten). tag shows as a little stamp.
  // image: a wide banner (460x215 shape). art: the page(s) it came from, listed on the Credits page.
  honorary: [
    { title: "Guilty Gear -Strive-", genre: "Fighting", by: "Arc System Works",
      image: "assets/games/honorary/guilty-gear-strive.webp", art: ["https://store.steampowered.com/app/1384160/"] },
    { title: "Hatsune Miku: Project DIVA Mega Mix+", genre: "Rhythm", by: "SEGA. Hatsune Miku © Crypton Future Media, INC",
      image: "assets/games/honorary/project-diva-mega-mix.webp", art: ["https://store.steampowered.com/app/1761390/"] },
    { title: "Persona 3 Reload / Persona 4 Golden / Persona 4 Arena Ultimax", genre: "JRPG · Fighting", by: "ATLUS / SEGA",
      image: "assets/games/honorary/persona.webp", art: ["https://store.steampowered.com/app/2161700/", "https://store.steampowered.com/app/1113000/", "https://store.steampowered.com/app/1602010/"] },
    { title: "Strinova", genre: "Anime shooter", by: "iDreamSky",
      image: "assets/games/honorary/strinova.webp", art: ["https://store.steampowered.com/app/1282270/"] },
    { title: "Aniimo", genre: "Creature-collecting RPG", by: "Pawprint Studio",
      image: "assets/games/honorary/aniimo.webp", art: ["https://store.steampowered.com/app/4126040/"] },
    { title: "Project SEKAI", genre: "Rhythm · Mobile", tag: "RETIRED", note: "still installed though",
      by: "SEGA / Colorful Palette. Hatsune Miku © Crypton Future Media, INC",
      image: "assets/games/honorary/project-sekai.webp", art: ["https://pjsekai.sega.jp/"] },
    { title: "BanG Dream! Girls Band Party!", genre: "Rhythm · Mobile", tag: "RETIRED", note: "I miss playing Bandori", by: "Craft Egg / Bushiroad",
      image: "assets/games/honorary/bandori.webp", art: ["https://bang-dream-gbp-en.bushiroad.com/"] },
    { title: "Phigros", genre: "Rhythm · Mobile", by: "Pigeon Games",
      image: "assets/games/honorary/phigros.webp", art: ["https://play.google.com/store/apps/details?id=com.PigeonGames.Phigros"] },
    { title: "Geometry Dash", genre: "Rhythm platformer", by: "RobTop Games",
      image: "assets/games/honorary/geometry-dash.webp", art: ["https://store.steampowered.com/app/322170/"] },
    { title: "CHUNITHM / Taiko no Tatsujin", genre: "Rhythm · Arcade", by: "SEGA / Bandai Namco",
      image: "assets/games/honorary/chunithm-taiko.webp", art: ["https://chunithm.sega.com/", "https://store.steampowered.com/app/2288630/"] },
  ],
  // My PC. Each part: part (the label on the photo), name, specs (short facts), img (in assets/setup/, cut-out
  //   pictures look best), by + link (whose picture it is, for the Credits page) and license if it has a free one.
  //   A plain line of text works too, e.g. "Headset: ..." (shows as a list under the photos).
  setup: [
    { part: "CPU", name: "AMD Ryzen 7 5700X", specs: ["8 cores / 16 threads", "AM4"],
      img: "assets/setup/cpu-ryzen-7-5700x.webp", by: "Qurren", license: "CC BY-SA 4.0",
      link: "https://commons.wikimedia.org/wiki/File:AMD_Ryzen_7_5700X_1.jpg" },
    { part: "GPU", name: "AMD Radeon RX 6600", specs: ["ASRock Challenger D", "8GB GDDR6"],
      img: "assets/setup/gpu-asrock-rx-6600.webp", by: "ASRock",
      link: "https://www.asrock.com/Graphics-Card/AMD/Radeon%20RX%206600%20Challenger%20D%208GB/index.us.asp" },
    { part: "RAM", name: "Lexar ARES RGB (Black)", specs: ["16GB (2×8GB)", "DDR4-3200"],
      img: "assets/setup/ram-lexar-ares-rgb.webp", by: "Lexar",
      link: "https://www.lexar.com/global/products/Lexar-ARES-RGB-DDR4-Desktop-Memory/" },
    { part: "Motherboard", name: "GIGABYTE B550M DS3H AC R2", specs: ["Micro-ATX", "Wi-Fi"],
      img: "assets/setup/motherboard-b550m-ds3h-ac-r2.webp", by: "GIGABYTE",
      link: "https://www.gigabyte.com/Motherboard/B550M-DS3H-AC-R2" },
    { part: "Cooler", name: "darkFlash DG240 (White)", specs: ["240mm AIO", "ARGB"],
      img: "assets/setup/cooler-darkflash-dg240.webp", by: "darkFlash",
      link: "https://www.darkflash.com/product/dg240-liquid-cpu-cooler" },
    { part: "Monitor", name: "AOC 24B36X", specs: ["23.8\" IPS", "1080p", "144Hz"],
      img: "assets/setup/monitor-aoc-24b36x.webp", by: "AOC",
      link: "https://www.aoc.com/au/monitors/24b36x" },
    { part: "Keyboard", name: "AULA F75 (Black Grey)", specs: ["75% mechanical", "wireless"],
      img: "assets/setup/keyboard-aula-f75.webp", by: "AULA / EPOMAKER",
      link: "https://epomaker.com/products/epomaker-aula-f75" },
    { part: "Mouse", name: "Logitech G102 LIGHTSYNC", specs: ["8,000 DPI", "RGB"],
      img: "assets/setup/mouse-logitech-g102.webp", by: "Logitech",
      link: "https://www.logitechg.com/en-my/shop/p/g102-lightsync-rgb-gaming-mouse" },
  ],

  // ---------- Ch.5 Workshop ----------
  // type shows as the tag. url and image are optional.
  // image example: "assets/workshop/my-render.png" (shows when the card is flipped)
  // credit: optional, if the project isn't 100% yours, e.g. "Model by X, textures by Y"
  // Cards with "(placeholder)" in the title stay hidden until you fill them in.
  workshop: [
    { title: "SolWatch", type: "TOOL", desc: "A Windows companion for Sol's RNG: rare biome alerts, merchant detection and biome history.", url: "https://github.com/Irumii727/SolWatch" },
    { title: "Roblox project (placeholder)", type: "GAME DEV", desc: "A game I'm building. Add a screenshot and link here.", url: "" },
    { title: "Blender render (placeholder)", type: "3D", desc: "A 3D scene or model I made.", url: "" },
    { title: "Video edit (placeholder)", type: "VIDEO", desc: "An edit, AMV or clip I cut.", url: "" },
    { title: "This website", type: "VIBE-CODE", desc: "Manga-ink rhythm site, built with AI in VS Code.", url: "https://github.com/Irumii727/irumii727.github.io" },
  ],

  // ---------- Credits page: anything else you used that isn't yours ----------
  // e.g. { what: "Background art", owner: "Artist name", url: "https://...", license: "CC BY 4.0" }
  credits: [
    // easter egg audio (js/scare.js)
    {
      what: "“Sayo-nara” from the Doki Doki Literature Club! soundtrack",
      owner: "Team Salvato (music by Dan Salvato)",
      url: "https://ddlc.moe",
      license: "plays in a secret easter egg, unedited. Non-commercial fan use; this site isn't affiliated with or endorsed by Team Salvato",
    },
    {
      what: "Scream sound effect (secret easter egg)",
      owner: "its original creator",
      url: "",
      license: "source unknown. If it's yours, reach me on GitHub and I'll credit you properly or take it down",
    },
  ],

  // ---------- Bonus: Omake (unlocked by the Konami code) ----------
  omake: [
    "Inku, the mascot, is drawn entirely in code. No image files at all.",
    "Every sound on this site is synthesized live in your browser.",
    "The title screen keeps a real beat. Try to get a combo of 16.",
    "Open the terminal (~) and type: secret",
  ],
};
