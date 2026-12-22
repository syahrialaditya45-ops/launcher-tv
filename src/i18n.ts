import { LanguageCode } from "./types";

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  id: "Bahasa Indonesia",
  en: "English",
  ja: "日本語",
  es: "Español",
};

export const SPEECH_LOCALES: Record<LanguageCode, string> = {
  id: "id-ID",
  en: "en-US",
  ja: "ja-JP",
  es: "es-ES",
};

export const GENRE_LIST = [
  "Sci-Fi",
  "Drama",
  "Documentary",
  "Animation",
  "Adventure",
  "Mystery",
  "Comedy",
  "Family",
  "Education",
  "Music",
];

type TranslationKeys = {
  greetingMorning: string;
  greetingAfternoon: string;
  greetingEvening: string;
  greetingNight: string;
  navApps: string;
  navMovies: string;
  navSmartHome: string;
  navReports: string;
  navSettings: string;
  voiceButton: string;
  remoteButton: string;
  screensaverButton: string;
  sleepButton: string;
  moveApps: string;
  doneMoving: string;
  moveHint: string;
  adFreeNote: string;
  recommendedForYou: string;
  safePicksForKids: string;
  askAiPicks: string;
  loadingAiPicks: string;
  watchNow: string;
  kidsMode: string;
  exitKidsMode: string;
  dailyRemaining: string;
  minutesShort: string;
  hoursShort: string;
  sleepTimerActive: string;
  sleepOff: string;
  sleepEndOfMovie: string;
  powerOffTitle: string;
  powerOffSub: string;
  wakeTv: string;
  kidsLimitTitle: string;
  kidsLimitSub: string;
  add15Min: string;
  enterPinTitle: string;
  enterPinSub: string;
  pinWrong: string;
  pinHint: string;
  pinCancel: string;
  settingsTitle: string;
  tabAppearance: string;
  tabScreensaver: string;
  tabProfiles: string;
  tabParental: string;
  tabSmartHome: string;
  tabReports: string;
  tabSystem: string;
  wallpaper: string;
  uploadWallpaper: string;
  wallpaperDim: string;
  wallpaperBlur: string;
  layoutMode: string;
  layoutDock: string;
  layoutGrid: string;
  layoutRows: string;
  tileSize: string;
  columns: string;
  clockStyle: string;
  clockEditorial: string;
  clockMinimal: string;
  clockCompact: string;
  format24h: string;
  accentTone: string;
  language: string;
  remoteSound: string;
  weatherCity: string;
  updateCity: string;
  ssSlides: string;
  ssClockStyle: string;
  ssInterval: string;
  ssIdle: string;
  ssIdleOff: string;
  ssDim: string;
  ssKenBurns: string;
  ssQuote: string;
  ssPreview: string;
  ssWakeHint: string;
  addProfile: string;
  profileName: string;
  favoriteGenres: string;
  kidsProfileToggle: string;
  switchProfile: string;
  save: string;
  deleteProfile: string;
  parentalDailyLimit: string;
  parentalMaxRating: string;
  parentalBedtime: string;
  parentalPin: string;
  parentalChangePin: string;
  parentalLockedApps: string;
  smartCinemaAutoDim: string;
  smartCinemaAutoDimDesc: string;
  smartCinemaDimLevel: string;
  smartAutoCurtains: string;
  smartTestCinema: string;
  smartRestoreLights: string;
  smartLightsDimmed: string;
  smartLightsNormal: string;
  reportWeeklyTotal: string;
  reportDailyAvg: string;
  reportPeakHour: string;
  reportTopGenre: string;
  reportLimitLine: string;
  reportExportCsv: string;
  reportNoData: string;
  reportDays: string[];
  systemAutoUpdate: string;
  systemAutoUpdateDesc: string;
  systemQuietHours: string;
  systemCheckNow: string;
  systemChecking: string;
  systemDownloading: string;
  systemUpToDate: string;
  systemInstalled: string;
  systemLastChecked: string;
  gazeTitle: string;
  gazeDesc: string;
  gazeDelay: string;
  gazeWebcam: string;
  gazeSimulateAway: string;
  gazeWatching: string;
  gazeAwayPaused: string;
  gazePrivacyNote: string;
  voiceTitle: string;
  voiceListening: string;
  voicePlaceholder: string;
  voiceThinking: string;
  voiceNoSpeech: string;
  voiceQuickLabel: string;
  voiceSuggestions: string[];
  weatherClear: string;
  weatherPartlyCloudy: string;
  weatherCloudy: string;
  weatherFog: string;
  weatherRain: string;
  weatherSnow: string;
  weatherShowers: string;
  weatherStorm: string;
  weatherHumidity: string;
  weatherWind: string;
  weatherOffline: string;
  close: string;
  play: string;
  pause: string;
  backHome: string;
  appDescriptions: Record<string, string>;
  deviceNames: Record<string, string>;
  roomNames: Record<string, string>;
};

export const I18N: Record<LanguageCode, TranslationKeys> = {
  id: {
    greetingMorning: "Selamat pagi",
    greetingAfternoon: "Selamat siang",
    greetingEvening: "Selamat sore",
    greetingNight: "Selamat malam",
    navApps: "Aplikasi",
    navMovies: "Film",
    navSmartHome: "Smart Home",
    navReports: "Laporan",
    navSettings: "Pengaturan",
    voiceButton: "Suara",
    remoteButton: "Remote",
    screensaverButton: "Screensaver",
    sleepButton: "Tidur",
    moveApps: "Atur Tata Letak",
    doneMoving: "Selesai",
    moveHint: "Gunakan panah kiri/kanan atau seret untuk memindahkan aplikasi",
    adFreeNote: "Ruang tenang tanpa iklan",
    recommendedForYou: "Rekomendasi untuk Anda",
    safePicksForKids: "Pilihan Aman untuk Anak",
    askAiPicks: "Cari Rekomendasi Baru",
    loadingAiPicks: "Menyusun pilihan...",
    watchNow: "Putar",
    kidsMode: "Mode Anak",
    exitKidsMode: "Keluar Mode Anak",
    dailyRemaining: "Sisa hari ini",
    minutesShort: "mnt",
    hoursShort: "jam",
    sleepTimerActive: "Tidur dalam",
    sleepOff: "Nonaktif",
    sleepEndOfMovie: "Akhir film",
    powerOffTitle: "TV dalam Mode Tidur",
    powerOffSub: "Tekan tombol di bawah atau Enter untuk menyalakan kembali",
    wakeTv: "Nyalakan TV",
    kidsLimitTitle: "Waktu Menonton Hari Ini Selesai",
    kidsLimitSub: "Saatnya istirahat mata atau bermain di luar rumah.",
    add15Min: "Tambah 15 Menit (PIN)",
    enterPinTitle: "Masukkan PIN Orang Tua",
    enterPinSub: "Lindungi pengaturan & keluar dari Mode Anak",
    pinWrong: "PIN salah, coba lagi",
    pinHint: "PIN awal: 1234",
    pinCancel: "Batal",
    settingsTitle: "Pengaturan",
    tabAppearance: "Tampilan",
    tabScreensaver: "Screensaver",
    tabProfiles: "Profil",
    tabParental: "Orang Tua",
    tabSmartHome: "Smart Home",
    tabReports: "Laporan",
    tabSystem: "Sistem",
    wallpaper: "Wallpaper",
    uploadWallpaper: "Unggah Gambar",
    wallpaperDim: "Kegelapan Latar",
    wallpaperBlur: "Kabur Latar",
    layoutMode: "Tata Letak Aplikasi",
    layoutDock: "Dock Minimal",
    layoutGrid: "Grid Penuh",
    layoutRows: "Baris Lebar",
    tileSize: "Ukuran Ikon",
    columns: "Kolom Grid",
    clockStyle: "Gaya Jam",
    clockEditorial: "Editorial",
    clockMinimal: "Minimal",
    clockCompact: "Ringkas",
    format24h: "Format 24 Jam",
    accentTone: "Warna Aksen",
    language: "Bahasa",
    remoteSound: "Suara Klik Remote",
    weatherCity: "Kota Cuaca",
    updateCity: "Terapkan",
    ssSlides: "Slide Wallpaper",
    ssClockStyle: "Jam Screensaver",
    ssInterval: "Durasi Slide",
    ssIdle: "Aktif Otomatis Setelah",
    ssIdleOff: "Manual",
    ssDim: "Kecerahan",
    ssKenBurns: "Gerakan Halus (Ken Burns)",
    ssQuote: "Teks / Kutipan Kustom",
    ssPreview: "Pratinjau Sekarang",
    ssWakeHint: "Tekan tombol apa saja untuk kembali",
    addProfile: "Tambah Profil",
    profileName: "Nama Profil",
    favoriteGenres: "Genre Favorit",
    kidsProfileToggle: "Profil Mode Anak (Aman & Terbatas)",
    switchProfile: "Gunakan",
    save: "Simpan",
    deleteProfile: "Hapus",
    parentalDailyLimit: "Batas Durasi Harian",
    parentalMaxRating: "Batas Rating Konten",
    parentalBedtime: "Jadwal Jam Tidur",
    parentalPin: "PIN Keluarga (4 digit)",
    parentalChangePin: "Simpan PIN",
    parentalLockedApps: "Kunci Aplikasi",
    smartCinemaAutoDim: "Redupkan lampu otomatis saat film diputar",
    smartCinemaAutoDimDesc: "Otomatis meredupkan ruang tamu dan menyesuaikan cahaya bias TV saat pemutaran dimulai.",
    smartCinemaDimLevel: "Tingkat Cahaya Bioskop",
    smartAutoCurtains: "Tutup tirai otomatis saat film diputar",
    smartTestCinema: "Uji Mode Bioskop",
    smartRestoreLights: "Pulihkan Lampu",
    smartLightsDimmed: "Suasana bioskop aktif — lampu ruang tamu diredupkan",
    smartLightsNormal: "Pencahayaan ruangan normal",
    reportWeeklyTotal: "Total Mingguan",
    reportDailyAvg: "Rata-rata Harian",
    reportPeakHour: "Jam Favorit",
    reportTopGenre: "Genre Teratas",
    reportLimitLine: "Batas harian",
    reportExportCsv: "Unduh CSV",
    reportNoData: "Belum ada aktivitas menonton",
    reportDays: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
    systemAutoUpdate: "Pembaruan otomatis di latar belakang",
    systemAutoUpdateDesc: "Mengunduh pembaruan keamanan dan tampilan secara senyap tanpa mengganggu tayangan.",
    systemQuietHours: "Jam Tenang Pembaruan",
    systemCheckNow: "Periksa Pembaruan",
    systemChecking: "Memeriksa di latar belakang...",
    systemDownloading: "Mengunduh senyap",
    systemUpToDate: "Versi terbaru sudah terpasang",
    systemInstalled: "Pembaruan latar belakang selesai terpasang",
    systemLastChecked: "Terakhir diperiksa",
    gazeTitle: "Deteksi Mata Penonton",
    gazeDesc: "Jeda otomatis saat Anda menoleh atau meninggalkan ruangan, dan lanjutkan saat kembali.",
    gazeDelay: "Jeda Setelah",
    gazeWebcam: "Kamera Lokal (Privat)",
    gazeSimulateAway: "Simulasi Menoleh",
    gazeWatching: "Penonton terdeteksi — memutar",
    gazeAwayPaused: "Dijeda otomatis — mata tidak mengarah ke layar",
    gazePrivacyNote: "Diproses sepenuhnya di perangkat ini. Tidak ada video yang direkam atau dikirim.",
    voiceTitle: "Asisten Suara",
    voiceListening: "Mendengarkan...",
    voicePlaceholder: "Ucapkan atau ketik perintah...",
    voiceThinking: "Memproses perintah...",
    voiceNoSpeech: "Browser belum mendukung mikrofon otomatis. Gunakan kolom teks di bawah.",
    voiceQuickLabel: "Coba perintah",
    voiceSuggestions: [
      "Matikan lampu ruang tamu",
      "Rekomendasi film fiksi ilmiah",
      "Aktifkan mode tidur 30 menit",
      "Tampilkan screensaver",
      "Masuk mode anak",
      "Ganti bahasa ke Inggris",
    ],
    weatherClear: "Cerah",
    weatherPartlyCloudy: "Berawan Sebagian",
    weatherCloudy: "Mendung",
    weatherFog: "Berkabut",
    weatherRain: "Hujan",
    weatherSnow: "Salju",
    weatherShowers: "Hujan Ringan",
    weatherStorm: "Badai Petir",
    weatherHumidity: "Lembap",
    weatherWind: "Angin",
    weatherOffline: "Cuaca tidak tersedia",
    close: "Tutup",
    play: "Putar",
    pause: "Jeda",
    backHome: "Kembali",
    appDescriptions: {
      cinema: "Bioskop pribadi & koleksi film keluarga",
      streamtube: "Video pilihan bebas iklan",
      music: "Alunan musik ruang keluarga",
      livetv: "Siaran berita & saluran langsung",
      kidsplay: "Kartun & petualangan ramah anak",
      edulab: "Belajar sains & bahasa interaktif",
      stories: "Buku cerita bergambar & dongeng",
      photos: "Galeri kenangan keluarga",
      games: "Permainan ringan ruang tamu",
      radio: "Siniar & radio tenang",
      browser: "Peramban TV minimalis",
      art: "Ruang gambar & kreativitas anak",
    },
    deviceNames: {
      living_lights: "Lampu Ruang Tamu",
      bias_light: "Lampu Ambient TV",
      hallway_light: "Lampu Koridor",
      curtains: "Tirai Otomatis",
      soundbar: "Soundbar Teater",
      ac: "AC Ruang Keluarga",
    },
    roomNames: {
      living: "Ruang Tamu",
      tv: "Area TV",
      hallway: "Koridor",
    },
  },
  en: {
    greetingMorning: "Good morning",
    greetingAfternoon: "Good afternoon",
    greetingEvening: "Good evening",
    greetingNight: "Good night",
    navApps: "Apps",
    navMovies: "Movies",
    navSmartHome: "Smart Home",
    navReports: "Reports",
    navSettings: "Settings",
    voiceButton: "Voice",
    remoteButton: "Remote",
    screensaverButton: "Screensaver",
    sleepButton: "Sleep",
    moveApps: "Edit Layout",
    doneMoving: "Done",
    moveHint: "Use left/right arrows or drag tiles to reorder apps",
    adFreeNote: "Ad-free calm living room",
    recommendedForYou: "Picked for You",
    safePicksForKids: "Safe Picks for Kids",
    askAiPicks: "Refresh Smart Picks",
    loadingAiPicks: "Curating films...",
    watchNow: "Watch",
    kidsMode: "Kids Mode",
    exitKidsMode: "Exit Kids Mode",
    dailyRemaining: "Left today",
    minutesShort: "min",
    hoursShort: "hr",
    sleepTimerActive: "Sleep in",
    sleepOff: "Off",
    sleepEndOfMovie: "End of film",
    powerOffTitle: "TV in Sleep Mode",
    powerOffSub: "Press the button below or Enter to wake",
    wakeTv: "Wake TV",
    kidsLimitTitle: "Today's Screen Time Is Up",
    kidsLimitSub: "Time to rest your eyes or play offline.",
    add15Min: "Add 15 Minutes (PIN)",
    enterPinTitle: "Enter Parent PIN",
    enterPinSub: "Protect settings and exiting Kids Mode",
    pinWrong: "Incorrect PIN, please try again",
    pinHint: "Default PIN: 1234",
    pinCancel: "Cancel",
    settingsTitle: "Settings",
    tabAppearance: "Appearance",
    tabScreensaver: "Screensaver",
    tabProfiles: "Profiles",
    tabParental: "Parental",
    tabSmartHome: "Smart Home",
    tabReports: "Reports",
    tabSystem: "System",
    wallpaper: "Wallpaper",
    uploadWallpaper: "Upload Image",
    wallpaperDim: "Backdrop Dim",
    wallpaperBlur: "Backdrop Blur",
    layoutMode: "App Layout",
    layoutDock: "Minimal Dock",
    layoutGrid: "Full Grid",
    layoutRows: "Wide Rows",
    tileSize: "Tile Size",
    columns: "Grid Columns",
    clockStyle: "Clock Style",
    clockEditorial: "Editorial",
    clockMinimal: "Minimal",
    clockCompact: "Compact",
    format24h: "24-Hour Format",
    accentTone: "Accent Tone",
    language: "Language",
    remoteSound: "Remote Click Sound",
    weatherCity: "Weather City",
    updateCity: "Apply",
    ssSlides: "Wallpaper Slides",
    ssClockStyle: "Screensaver Clock",
    ssInterval: "Slide Interval",
    ssIdle: "Auto-Start After",
    ssIdleOff: "Manual",
    ssDim: "Brightness",
    ssKenBurns: "Slow Pan (Ken Burns)",
    ssQuote: "Custom Ambient Note",
    ssPreview: "Preview Now",
    ssWakeHint: "Press any key to wake",
    addProfile: "Add Profile",
    profileName: "Profile Name",
    favoriteGenres: "Favorite Genres",
    kidsProfileToggle: "Kids Mode Profile (Safe & Limited)",
    switchProfile: "Switch",
    save: "Save",
    deleteProfile: "Delete",
    parentalDailyLimit: "Daily Watch Limit",
    parentalMaxRating: "Content Rating Cap",
    parentalBedtime: "Bedtime Window",
    parentalPin: "Family PIN (4 digits)",
    parentalChangePin: "Save PIN",
    parentalLockedApps: "Locked Apps",
    smartCinemaAutoDim: "Auto-dim lights when movies play",
    smartCinemaAutoDimDesc: "Smoothly lowers living room lighting and adjusts TV bias glow when playback begins.",
    smartCinemaDimLevel: "Cinema Light Level",
    smartAutoCurtains: "Close curtains automatically on playback",
    smartTestCinema: "Test Cinema Scene",
    smartRestoreLights: "Restore Lights",
    smartLightsDimmed: "Cinema mood active — living room lights dimmed",
    smartLightsNormal: "Normal room lighting",
    reportWeeklyTotal: "Weekly Total",
    reportDailyAvg: "Daily Average",
    reportPeakHour: "Peak Hour",
    reportTopGenre: "Top Genre",
    reportLimitLine: "Daily limit",
    reportExportCsv: "Export CSV",
    reportNoData: "No viewing history yet",
    reportDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    systemAutoUpdate: "Silent background updates",
    systemAutoUpdateDesc: "Downloads interface and security updates quietly without interrupting playback.",
    systemQuietHours: "Quiet Update Hours",
    systemCheckNow: "Check Updates",
    systemChecking: "Checking silently...",
    systemDownloading: "Downloading quietly",
    systemUpToDate: "Your launcher is up to date",
    systemInstalled: "Background update installed cleanly",
    systemLastChecked: "Last checked",
    gazeTitle: "Viewer Eye Detection",
    gazeDesc: "Auto-pauses when you look away or leave the room, and resumes when you return.",
    gazeDelay: "Pause Delay",
    gazeWebcam: "Local Camera (Private)",
    gazeSimulateAway: "Simulate Look Away",
    gazeWatching: "Viewer present — playing",
    gazeAwayPaused: "Auto-paused — eyes away from screen",
    gazePrivacyNote: "Processed strictly on-device. No video is recorded or uploaded.",
    voiceTitle: "Voice Assistant",
    voiceListening: "Listening...",
    voicePlaceholder: "Speak or type a command...",
    voiceThinking: "Thinking...",
    voiceNoSpeech: "Speech mic unavailable in this browser. Type your command below.",
    voiceQuickLabel: "Try asking",
    voiceSuggestions: [
      "Dim the living room lights",
      "Recommend a sci-fi movie",
      "Set sleep timer for 30 minutes",
      "Open screensaver",
      "Switch to kids mode",
      "Switch language to Indonesian",
    ],
    weatherClear: "Clear",
    weatherPartlyCloudy: "Partly Cloudy",
    weatherCloudy: "Cloudy",
    weatherFog: "Foggy",
    weatherRain: "Rain",
    weatherSnow: "Snow",
    weatherShowers: "Light Showers",
    weatherStorm: "Thunderstorm",
    weatherHumidity: "Humidity",
    weatherWind: "Wind",
    weatherOffline: "Weather unavailable",
    close: "Close",
    play: "Play",
    pause: "Pause",
    backHome: "Back",
    appDescriptions: {
      cinema: "Personal theater & family library",
      streamtube: "Calm ad-free curated videos",
      music: "Living room music sessions",
      livetv: "Live channels & world news",
      kidsplay: "Safe cartoons & kid adventures",
      edulab: "Interactive science & languages",
      stories: "Audiobooks & illustrated tales",
      photos: "Family photo gallery",
      games: "Casual living room games",
      radio: "Podcasts & ambient radio",
      browser: "Minimal TV browser",
      art: "Drawing & creative studio",
    },
    deviceNames: {
      living_lights: "Living Room Lights",
      bias_light: "TV Bias Light",
      hallway_light: "Hallway Light",
      curtains: "Smart Curtains",
      soundbar: "Theater Soundbar",
      ac: "Living Room AC",
    },
    roomNames: {
      living: "Living Room",
      tv: "TV Area",
      hallway: "Hallway",
    },
  },
  ja: {
    greetingMorning: "おはようございます",
    greetingAfternoon: "こんにちは",
    greetingEvening: "こんばんは",
    greetingNight: "おやすみなさい",
    navApps: "アプリ",
    navMovies: "映画",
    navSmartHome: "スマートホーム",
    navReports: "レポート",
    navSettings: "設定",
    voiceButton: "音声",
    remoteButton: "リモコン",
    screensaverButton: "スクリーンセーバー",
    sleepButton: "スリープ",
    moveApps: "配置を編集",
    doneMoving: "完了",
    moveHint: "左右キーまたはドラッグでアプリの順序を変更",
    adFreeNote: "広告なしの静かなリビング",
    recommendedForYou: "おすすめ映画",
    safePicksForKids: "キッズ向け安全作品",
    askAiPicks: "新しいおすすめを取得",
    loadingAiPicks: "選定中...",
    watchNow: "再生",
    kidsMode: "キッズモード",
    exitKidsMode: "キッズモード終了",
    dailyRemaining: "本日の残り時間",
    minutesShort: "分",
    hoursShort: "時間",
    sleepTimerActive: "スリープまで",
    sleepOff: "オフ",
    sleepEndOfMovie: "映画の終了後",
    powerOffTitle: "スリープモード中",
    powerOffSub: "下のボタンまたは Enter で復帰",
    wakeTv: "テレビを起動",
    kidsLimitTitle: "本日の視聴時間になりました",
    kidsLimitSub: "目を休めて、また明日楽しみましょう。",
    add15Min: "15分延長 (PIN)",
    enterPinTitle: "保護者 PIN を入力",
    enterPinSub: "設定とキッズモード終了を保護します",
    pinWrong: "PIN が違います",
    pinHint: "初期 PIN: 1234",
    pinCancel: "キャンセル",
    settingsTitle: "設定",
    tabAppearance: "外観",
    tabScreensaver: "スクリーンセーバー",
    tabProfiles: "プロフィール",
    tabParental: "保護者制限",
    tabSmartHome: "スマートホーム",
    tabReports: "週間レポート",
    tabSystem: "システム",
    wallpaper: "壁紙",
    uploadWallpaper: "画像をアップロード",
    wallpaperDim: "背景の暗さ",
    wallpaperBlur: "背景のぼかし",
    layoutMode: "アプリ配置",
    layoutDock: "ミニマルドック",
    layoutGrid: "グリッド",
    layoutRows: "ワイド行",
    tileSize: "タイルサイズ",
    columns: "列数",
    clockStyle: "時計スタイル",
    clockEditorial: "エディトリアル",
    clockMinimal: "ミニマル",
    clockCompact: "コンパクト",
    format24h: "24時間表示",
    accentTone: "アクセントカラー",
    language: "言語",
    remoteSound: "リモコン操作音",
    weatherCity: "天気の都市",
    updateCity: "適用",
    ssSlides: "スライド壁紙",
    ssClockStyle: "時計表示",
    ssInterval: "切り替え間隔",
    ssIdle: "自動開始時間",
    ssIdleOff: "手動",
    ssDim: "明るさ",
    ssKenBurns: "緩やかなズーム",
    ssQuote: "カスタムメッセージ",
    ssPreview: "プレビュー",
    ssWakeHint: "いずれかのキーで戻る",
    addProfile: "プロフィール追加",
    profileName: "名前",
    favoriteGenres: "好きなジャンル",
    kidsProfileToggle: "キッズプロフィール",
    switchProfile: "切替",
    save: "保存",
    deleteProfile: "削除",
    parentalDailyLimit: "1日の視聴上限",
    parentalMaxRating: "年齢制限",
    parentalBedtime: "就寝時間帯",
    parentalPin: "ファミリー PIN",
    parentalChangePin: "PIN を保存",
    parentalLockedApps: "ロックするアプリ",
    smartCinemaAutoDim: "映画再生時に照明を自動調光",
    smartCinemaAutoDimDesc: "再生開始時にリビングの照明を優しく落とします。",
    smartCinemaDimLevel: "シアター照明レベル",
    smartAutoCurtains: "再生時にカーテンを自動で閉める",
    smartTestCinema: "シアターモードを試す",
    smartRestoreLights: "照明を戻す",
    smartLightsDimmed: "シアター照明が有効です",
    smartLightsNormal: "通常の照明状態",
    reportWeeklyTotal: "週間合計",
    reportDailyAvg: "1日平均",
    reportPeakHour: "視聴ピーク",
    reportTopGenre: "最多ジャンル",
    reportLimitLine: "1日の上限",
    reportExportCsv: "CSV 保存",
    reportNoData: "視聴履歴はまだありません",
    reportDays: ["月", "火", "水", "木", "金", "土", "日"],
    systemAutoUpdate: "バックグラウンド自動更新",
    systemAutoUpdateDesc: "視聴を妨げずに更新を静かに適用します。",
    systemQuietHours: "更新の時間帯",
    systemCheckNow: "更新を確認",
    systemChecking: "確認中...",
    systemDownloading: "静かにダウンロード中",
    systemUpToDate: "最新バージョンです",
    systemInstalled: "バックグラウンド更新が完了しました",
    systemLastChecked: "最終確認",
    gazeTitle: "視線・在室自動制御",
    gazeDesc: "画面から目を離すと自動一時停止し、戻ると再開します。",
    gazeDelay: "一時停止までの秒数",
    gazeWebcam: "ローカルカメラ",
    gazeSimulateAway: "離席シミュレーション",
    gazeWatching: "視聴中 — 再生を継続",
    gazeAwayPaused: "自動一時停止 — 視線が外れています",
    gazePrivacyNote: "映像は端末内でのみ処理され、送信されません。",
    voiceTitle: "音声アシスタント",
    voiceListening: "聞き取り中...",
    voicePlaceholder: "話すか入力してください...",
    voiceThinking: "処理中...",
    voiceNoSpeech: "音声認識が使えません。下の入力欄をご使用ください。",
    voiceQuickLabel: "おすすめコマンド",
    voiceSuggestions: [
      "リビングの照明を消して",
      "SF映画をおすすめして",
      "30分後にスリープ",
      "スクリーンセーバーを表示",
      "キッズモードに切替",
      "英語に変更して",
    ],
    weatherClear: "晴れ",
    weatherPartlyCloudy: "晴れ時々曇り",
    weatherCloudy: "曇り",
    weatherFog: "霧",
    weatherRain: "雨",
    weatherSnow: "雪",
    weatherShowers: "にわか雨",
    weatherStorm: "雷雨",
    weatherHumidity: "湿度",
    weatherWind: "風速",
    weatherOffline: "天気を取得できません",
    close: "閉じる",
    play: "再生",
    pause: "一時停止",
    backHome: "戻る",
    appDescriptions: {
      cinema: "家族の映画ライブラリ",
      streamtube: "広告なしの厳選動画",
      music: "リビングの音楽",
      livetv: "ライブニュースと放送",
      kidsplay: "安全なお子様向けアニメ",
      edulab: "楽しく学ぶ科学と言語",
      stories: "絵本とオーディオストーリー",
      photos: "家族のフォトギャラリー",
      games: "リビングゲーム",
      radio: "ポッドキャストとラジオ",
      browser: "シンプルなブラウザ",
      art: "お絵描きスタジオ",
    },
    deviceNames: {
      living_lights: "リビング照明",
      bias_light: "TV バックライト",
      hallway_light: "廊下ライト",
      curtains: "スマートカーテン",
      soundbar: "サウンドバー",
      ac: "エアコン",
    },
    roomNames: {
      living: "リビング",
      tv: "TV エリア",
      hallway: "廊下",
    },
  },
  es: {
    greetingMorning: "Buenos días",
    greetingAfternoon: "Buenas tardes",
    greetingEvening: "Buenas tardes",
    greetingNight: "Buenas noches",
    navApps: "Apps",
    navMovies: "Películas",
    navSmartHome: "Hogar",
    navReports: "Informes",
    navSettings: "Ajustes",
    voiceButton: "Voz",
    remoteButton: "Control",
    screensaverButton: "Salvapantallas",
    sleepButton: "Dormir",
    moveApps: "Editar Orden",
    doneMoving: "Listo",
    moveHint: "Usa las flechas o arrastra para reordenar apps",
    adFreeNote: "Sala tranquila sin anuncios",
    recommendedForYou: "Recomendado para ti",
    safePicksForKids: "Selección Segura Infantil",
    askAiPicks: "Nuevas Recomendaciones",
    loadingAiPicks: "Buscando películas...",
    watchNow: "Ver",
    kidsMode: "Modo Niños",
    exitKidsMode: "Salir de Modo Niños",
    dailyRemaining: "Restante hoy",
    minutesShort: "min",
    hoursShort: "h",
    sleepTimerActive: "Apagar en",
    sleepOff: "Apagado",
    sleepEndOfMovie: "Fin de película",
    powerOffTitle: "TV en Modo Sueño",
    powerOffSub: "Pulsa el botón o Enter para encender",
    wakeTv: "Encender TV",
    kidsLimitTitle: "Tiempo de Pantalla Agotado",
    kidsLimitSub: "Hora de descansar la vista o jugar fuera.",
    add15Min: "Añadir 15 Min (PIN)",
    enterPinTitle: "Introduce el PIN Familiar",
    enterPinSub: "Protege los ajustes y la salida del Modo Niños",
    pinWrong: "PIN incorrecto, intenta de nuevo",
    pinHint: "PIN inicial: 1234",
    pinCancel: "Cancelar",
    settingsTitle: "Ajustes",
    tabAppearance: "Apariencia",
    tabScreensaver: "Salvapantallas",
    tabProfiles: "Perfiles",
    tabParental: "Parental",
    tabSmartHome: "Hogar",
    tabReports: "Informes",
    tabSystem: "Sistema",
    wallpaper: "Fondo de pantalla",
    uploadWallpaper: "Subir Imagen",
    wallpaperDim: "Oscurecer Fondo",
    wallpaperBlur: "Desenfoque",
    layoutMode: "Diseño de Apps",
    layoutDock: "Dock Mínimo",
    layoutGrid: "Cuadrícula",
    layoutRows: "Filas Amplias",
    tileSize: "Tamaño",
    columns: "Columnas",
    clockStyle: "Estilo de Reloj",
    clockEditorial: "Editorial",
    clockMinimal: "Mínimo",
    clockCompact: "Compacto",
    format24h: "Formato 24 Horas",
    accentTone: "Color de Acento",
    language: "Idioma",
    remoteSound: "Sonido del Control",
    weatherCity: "Ciudad del Clima",
    updateCity: "Aplicar",
    ssSlides: "Fondos del Salvapantallas",
    ssClockStyle: "Reloj",
    ssInterval: "Intervalo",
    ssIdle: "Iniciar Tras",
    ssIdleOff: "Manual",
    ssDim: "Brillo",
    ssKenBurns: "Movimiento Suave",
    ssQuote: "Mensaje Personalizado",
    ssPreview: "Vista Previa",
    ssWakeHint: "Pulsa cualquier tecla para volver",
    addProfile: "Nuevo Perfil",
    profileName: "Nombre",
    favoriteGenres: "Géneros Favoritos",
    kidsProfileToggle: "Perfil Infantil (Seguro)",
    switchProfile: "Usar",
    save: "Guardar",
    deleteProfile: "Eliminar",
    parentalDailyLimit: "Límite Diario",
    parentalMaxRating: "Clasificación Máxima",
    parentalBedtime: "Horario de Dormir",
    parentalPin: "PIN Familiar",
    parentalChangePin: "Guardar PIN",
    parentalLockedApps: "Apps Bloqueadas",
    smartCinemaAutoDim: "Atenuar luces al reproducir cine",
    smartCinemaAutoDimDesc: "Reduce suavemente las luces de la sala cuando comienza una película.",
    smartCinemaDimLevel: "Nivel de Luz de Cine",
    smartAutoCurtains: "Cerrar cortinas automáticamente",
    smartTestCinema: "Probar Modo Cine",
    smartRestoreLights: "Restaurar Luces",
    smartLightsDimmed: "Ambiente de cine activo",
    smartLightsNormal: "Iluminación normal",
    reportWeeklyTotal: "Total Semanal",
    reportDailyAvg: "Promedio Diario",
    reportPeakHour: "Hora Pico",
    reportTopGenre: "Género Principal",
    reportLimitLine: "Límite diario",
    reportExportCsv: "Exportar CSV",
    reportNoData: "Sin historial todavía",
    reportDays: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
    systemAutoUpdate: "Actualizaciones silenciosas",
    systemAutoUpdateDesc: "Descarga mejoras en segundo plano sin interrumpir tus películas.",
    systemQuietHours: "Horario Silencioso",
    systemCheckNow: "Buscar Actualizaciones",
    systemChecking: "Comprobando...",
    systemDownloading: "Descargando",
    systemUpToDate: "Todo está actualizado",
    systemInstalled: "Actualización instalada correctamente",
    systemLastChecked: "Última revisión",
    gazeTitle: "Detección de Mirada",
    gazeDesc: "Pausa automáticamente al apartar la vista y reanuda al volver.",
    gazeDelay: "Espera",
    gazeWebcam: "Cámara Local",
    gazeSimulateAway: "Simular Desvío",
    gazeWatching: "Espectador presente",
    gazeAwayPaused: "En pausa — mirada fuera de pantalla",
    gazePrivacyNote: "Procesado localmente en el dispositivo. Sin grabaciones.",
    voiceTitle: "Asistente de Voz",
    voiceListening: "Escuchando...",
    voicePlaceholder: "Habla o escribe un comando...",
    voiceThinking: "Procesando...",
    voiceNoSpeech: "Micrófono no disponible. Escribe tu comando abajo.",
    voiceQuickLabel: "Prueba decir",
    voiceSuggestions: [
      "Apaga las luces de la sala",
      "Recomienda una película de ciencia ficción",
      "Temporizador de sueño 30 minutos",
      "Abrir salvapantallas",
      "Activar modo niños",
      "Cambiar idioma a inglés",
    ],
    weatherClear: "Despejado",
    weatherPartlyCloudy: "Parcialmente Nublado",
    weatherCloudy: "Nublado",
    weatherFog: "Niebla",
    weatherRain: "Lluvia",
    weatherSnow: "Nieve",
    weatherShowers: "Llovizna",
    weatherStorm: "Tormenta",
    weatherHumidity: "Humedad",
    weatherWind: "Viento",
    weatherOffline: "Clima no disponible",
    close: "Cerrar",
    play: "Reproducir",
    pause: "Pausar",
    backHome: "Volver",
    appDescriptions: {
      cinema: "Cine personal y biblioteca",
      streamtube: "Videos sin anuncios",
      music: "Música en la sala",
      livetv: "Canales en vivo y noticias",
      kidsplay: "Animación segura para niños",
      edulab: "Ciencia e idiomas interactivos",
      stories: "Cuentos e historias ilustradas",
      photos: "Galería familiar",
      games: "Juegos para la sala",
      radio: "Podcasts y radio",
      browser: "Navegador minimalista",
      art: "Estudio creativo infantil",
    },
    deviceNames: {
      living_lights: "Luces de Sala",
      bias_light: "Luz Ambiental TV",
      hallway_light: "Luz del Pasillo",
      curtains: "Cortinas Inteligentes",
      soundbar: "Barra de Sonido",
      ac: "Aire Acondicionado",
    },
    roomNames: {
      living: "Sala",
      tv: "Área TV",
      hallway: "Pasillo",
    },
  },
};
