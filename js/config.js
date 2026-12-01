/* ==========================================================================
   INVITATION SETTINGS  —  the only file you need to edit.
   --------------------------------------------------------------------------
   Everything on the website is read from here. You never have to touch the
   HTML or CSS to change names, date, venue, photos, WhatsApp, music or gifts.

   TIPS
   • Keep the quotes "like this" and the commas , at the end of each line.
   • After saving, refresh the page to see your changes.
   • Photos: put your files in  assets/img/  and write the file name below,
     e.g.  "assets/img/our-photo.jpg"
   ========================================================================== */

window.INVITATION_CONFIG = {

  /* ---------- 1. THE COUPLE ------------------------------------------- */
  groom: { fullName: "Firoz Mahamud", shortName: "Firoz" },
  bride: { fullName: "Nahida Sultana", shortName: "Nahida" },

  /* Optional hashtag shown in the footer. Leave "" to hide it. */
  hashtag: "#FirozWedsNahida",

  /* ---------- 2. THE EVENT -------------------------------------------- */
  event: {
    title: "Wedding Reception",

    /* Date as YYYY-MM-DD and time in 24-hour HH:MM.  19:30 = 7:30 PM */
    date: "2026-12-18",
    time: "20:00",

    /* Time zone of the venue. Bangladesh = "+06:00". The countdown uses this,
       so guests abroad still see the correct moment. */
    utcOffset: "+06:00",
    timeZoneLabel: "Bangladesh Time (UTC+6)",

    /* How long the celebration lasts (used for “Add to calendar”). */
    durationHours: 4,

    venue: "LakeView Grande Convention Hall",
    address: "464/H, Islam Tower (Level-07), DIT Road, Hatirjheel, Rampura, Dhaka-1219, Bangladesh",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=LakeView+Grande+Convention+Hall%2C+464+DIT+Road%2C+Dhaka+1219%2C+Bangladesh"
  },

  /* ---------- 3. WORDS ------------------------------------------------- */
  text: {
    openingLine: "You Are Cordially Invited",
    heroLine: "Together with their families",
    introTitle: "Two Hearts, One Beautiful Journey",
    introParagraphs: [
      "With hearts full of gratitude and joy, we invite you to share in the celebration of our marriage.",
      "Your presence will make our evening complete, and we look forward to making memories with the people we love most."
    ],
    celebrationMessage: "Today is the day! Join us as we celebrate our love.",
    afterEventMessage: "Thank you for celebrating with us. Our hearts are full.",
    giftQuote: "Your Presence and Blessings Are Our Greatest Gift."
  },

  /* ---------- 3b. ISLAMIC TOUCHES -------------------------------------
     Set enabled to false to hide every Islamic element (Bismillah, salaam,
     ayat, dua, lanterns, crescent) and get a general wedding design.
     Please have the Arabic text checked against a printed Qur'an or by a
     scholar before sharing the invitation.                                  */
  islamic: {
    enabled: true,
    bismillah: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    salaam: "Assalamu Alaikum Wa Rahmatullahi Wa Barakatuh",
    ayat: {
      arabic: "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِّقَوْمٍ يَتَفَكَّرُونَ",
      translation: "And among His signs is that He created for you mates from among yourselves, that you may find tranquillity in them; and He placed between you affection and mercy. Indeed, in that are signs for a people who reflect.",
      reference: "Surah Ar-Rum · 30:21"
    },
    dua: {
      arabic: "بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
      translation: "May Allah bless you, shower His blessings upon you, and unite you both in goodness."
    }
  },

  /* ---------- 4. PHOTOGRAPHS ------------------------------------------ */
  /* The pictures below are soft placeholders. Replace each "src" with your own
     photo. Recommended: JPG or WebP, longest side about 1600 px, under 400 KB.
     (See README → “Add your photos”, or run tools/optimize-images.py.)        */
  photos: {
    couple: {
      src: "assets/img/couple-main.svg",
      alt: "Firoz and Nahida together",
      focus: "50% 30%"            /* which part stays visible when cropped */
    },

    // gallery: [
    //   /* The first photo is shown large as the “featured” photograph. */
    //   { src: "assets/img/gallery-1.svg", alt: "Featured portrait of Firoz and Nahida", caption: "Where our story begins", width: 1400, height: 900 },
    //   { src: "assets/img/gallery-2.svg", alt: "Firoz and Nahida, photograph two",      caption: "",  width: 800, height: 1050 },
    //   { src: "assets/img/gallery-3.svg", alt: "Firoz and Nahida, photograph three",    caption: "",  width: 800, height: 800 },
    //   { src: "assets/img/gallery-4.svg", alt: "Firoz and Nahida, photograph four",     caption: "",  width: 800, height: 1100 },
    //   { src: "assets/img/gallery-5.svg", alt: "Firoz and Nahida, photograph five",     caption: "",  width: 800, height: 640 },
    //   { src: "assets/img/gallery-6.svg", alt: "Firoz and Nahida, photograph six",      caption: "",  width: 800, height: 1000 },
    //   { src: "assets/img/gallery-7.svg", alt: "Firoz and Nahida, photograph seven",    caption: "",  width: 800, height: 760 }
    //   /* To add a photo, copy one line above and change the file name.
    //      "width" and "height" are optional but make the page load smoother. */
    // ]
  },

  /* ---------- 5. RSVP via WHATSAPP ------------------------------------ */
  // rsvp: {
  //   /* Country code + number, digits only, no "+" or spaces.
  //      Bangladesh example format:  8801XXXXXXXXX
  //      Leave "" until you have it: the form then shows a friendly notice
  //      instead of opening WhatsApp. */
  //   whatsappNumber: "",

  //   maxGuests: 10,
  //   deadlineText: "",             /* e.g. "Kindly reply by 5 December 2026" */
  //   thankYouMessage: "Thank you! WhatsApp is opening so you can send your reply."
  // },

  /* ---------- 6. MUSIC ------------------------------------------------- */
  /* Use ONLY music you own or are licensed to use. Put the file in
     assets/audio/ and write its name here, e.g. "assets/audio/our-song.mp3".
     Leave src as "" to hide the music button.                                */
  music: {
    src: "assets/audio/Yiruma - River Flows in You.mp3",
    title: "Our Wedding Song",
    volume: 0.45,
    startWhenInvitationOpens: true   /* plays after the guest taps “Open” */
  },

  /* ---------- 7. GIFTS (optional) ------------------------------------- */
  /* Set enabled to true to show a small gift note below the quote.         */
  gift: {
    enabled: false,
    title: "A Little Note on Gifts",
    message: "If you wish to honour us with a gift, here are a few ways to do so. Please never feel obliged.",
    items: [
      /* { label: "bKash (Personal)", value: "01XXXXXXXXX", copy: true }, */
      /* { label: "Bank Transfer",    value: "Account details here", copy: false } */
    ]
  }
};
