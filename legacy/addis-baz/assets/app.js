/* BAZ — marketplace app logic */
(function () {
  "use strict";

  var PHONE = "+251911000000";

  var CATEGORIES = [
    { id: "vehicles",   en: "Vehicles & Parts",      am: "ተሽከርክት እና ክፍሎች", icon: "i-car",       n: 214, art: "car" },
    { id: "property",   en: "Property",              am: "ንብር",              icon: "i-home",      n: 168, art: "apartment" },
    { id: "electronics",en: "Electronics",           am: "የኤሌክትሮኒክስ",        icon: "i-cpu",       n: 194, art: "laptop" },
    { id: "phones",     en: "Phones & Accessories",  am: "ስልኮና ሸካማዎች",       icon: "i-phone",     n: 231, art: "phone" },
    { id: "fashion",    en: "Fashion & Accessories", am: "ልብስና ሸካማዎች",        icon: "i-shirt",    n: 302, art: "fashion" },
    { id: "home",       en: "Furniture & Home",      am: "የቤት ዕቃ",           icon: "i-sofa",      n: 187, art: "sofa" },
    { id: "jobs",       en: "Jobs & Services",       am: "ሥራና አገልግሎት",        icon: "i-briefcase", n: 96,  art: "tools" },
    { id: "groceries",  en: "Groceries & Produce",   am: "ምግብና ምርት",          icon: "i-basket",    n: 74,  art: "produce" },
    { id: "sports",     en: "Sports & Leisure",      am: "ስፖርትና ምዝናን",        icon: "i-ball",      n: 58,  art: "bike" },
    { id: "livestock",  en: "Livestock & Poultry",   am: "እርሻና የወፍ ብርሃት",     icon: "i-livestock", n: 41,  art: "chicken" }
  ];

  var AREAS = [
    { id: "bole",       en: "Bole",         am: "ቦሌ",        n: 1840 },
    { id: "merkato",    en: "Merkato",      am: "መርካቶ",     n: 1560 },
    { id: "piazza",     en: "Piazza",       am: "ፒያዛ",      n: 1180 },
    { id: "lideta",     en: "Lideta",       am: "ሊደታ",      n: 940 },
    { id: "kirkos",     en: "Kirkos",       am: "ክርክስ",     n: 880 },
    { id: "arada",      en: "Arada",        am: "አራዳ",       n: 720 },
    { id: "yeka",       en: "Yeka",         am: "ዬካ",        n: 690 },
    { id: "addisketema",en: "Addis Ketema", am: "አዲስ ከተማ", n: 610 },
    { id: "kolfe",      en: "Kolfe Keranio",am: "ኮልፌ ከራኒዮ", n: 540 },
    { id: "gulele",     en: "Gulele",       am: "ጉለሌ",       n: 430 },
    { id: "akaky",      en: "Akaky Kaliti", am: "አካኪ ካሊቲ",  n: 380 },
    { id: "shashemene", en: "Shashemene",   am: "ሻሸመኔ",      n: 310 }
  ];

  var BASE = [
    { cat: "vehicles", art: "car", price: 2450000, area: "bole", ago: 120, v: true,
      en: "Toyota Corolla 2018 — excellent condition", am: "ቶዮታ ኮሮላ 2018 — በጣም ጥሩ ሁኔታ", s: "Dawit M." },
    { cat: "vehicles", art: "car", price: 4200, area: "arada", ago: 240, v: false, per: "day",
      en: "Toyota Hiace 12-Seater for rent with driver", am: "ቶዮታ ሃያሴ የ12 ሰው ኢንተሪያ በአሽከርክት", s: "Mekonnen T." },
    { cat: "vehicles", art: "car", price: 3500, area: "merkato", ago: 620, v: true,
      en: "Seat covers and car decoration set", am: "የመቀመጫ ሽፋና የመኪኒያ ጥላት ስብስ", s: "Abdi N." },
    { cat: "property", art: "apartment", price: 32000, area: "kirkos", ago: 300, v: true, per: "month",
      en: "2 bedroom apartment for rent, furnished", am: "የ2 መኝቤ መኖሪያ ወረርዝ ከመስበሪያ ጋር", s: "Sara K." },
    { cat: "property", art: "apartment", price: 45000, area: "lideta", ago: 720, v: true, per: "month",
      en: "1 bedroom furnished apartment, utilities included", am: "የ1 መኝቤ የተሳሪረ መኖሪያ ጨላታዎች ጋር", s: "Yonas F." },
    { cat: "property", art: "building", price: 3800000, area: "akaky", ago: 1440, v: false,
      en: "300 m² land for sale, title deed ready", am: "300 ካር ዲ መሬት ሽያን በጽዳታ ይሸጣል", s: "Selam G." },
    { cat: "property", art: "apartment", price: 18000, area: "gulele", ago: 900, v: true, per: "month",
      en: "Studio apartment, furnished, water included", am: "የስቲዲዮ መኖሪያ የተሳሪረ ጨላታ ጋር", s: "Hana M." },
    { cat: "electronics", art: "laptop", price: 68000, area: "piazza", ago: 480, v: true,
      en: "MacBook Air M1, 8GB / 256GB, 90% battery", am: "ማክቡክ ኤይር M1 የ8GB / 256GB ባትሪ 90%", s: "Bereket T." },
    { cat: "electronics", art: "tv", price: 38000, area: "yeka", ago: 1500, v: false,
      en: "Samsung 55 inch Smart TV, with wall mount", am: "ሳምሰንግ 55 ኢንች ስማርት ቴቪ ከመስኮያ ጋር", s: "Dawit A." },
    { cat: "electronics", art: "laptop", price: 52000, area: "bole", ago: 2600, v: true,
      en: "HP laptop with printer and full set", am: "HP ላፕቶፕ ከአትሪክር ጋር ሙሉ ስብስ", s: "Rahel S." },
    { cat: "phones", art: "phone", price: 21000, area: "bole", ago: 480, v: true,
      en: "Samsung Galaxy A54, 128GB, boxed", am: "ሳምሰንግ ጋላክሲ A54 የ128GB በሳጥን", s: "Abebe G." },
    { cat: "phones", art: "phone", price: 46000, area: "bole", ago: 200, v: true,
      en: "iPhone 13 128GB, clean, no scratches", am: "አይፎን 13 128GB ንጹህ ያለሰነጥበት", s: "Michael D." },
    { cat: "fashion", art: "fashion", price: 32000, area: "merkato", ago: 360, v: true,
      en: "Traditional Ethiopian wedding dress, size M", am: "የኢትዮጵያ ልብስ ሠርዋ የሰላሳት", s: "Selam A." },
    { cat: "fashion", art: "fashion", price: 4500, area: "piazza", ago: 2000, v: false,
      en: "Men's brown leather dress shoes, size 42", am: "የወንድ ብጭ የቆል ጫማ ጫማ መጠቢያ ጫማ", s: "Yared B." },
    { cat: "home", art: "sofa", price: 22000, area: "yeka", ago: 180, v: false,
      en: "L-shaped sofa set with cushions", am: "የል ቅርብ ሶፋ ስብስ ከምስማዎች ጋር", s: "Marta K." },
    { cat: "home", art: "desk", price: 14500, area: "kolfe", ago: 2100, v: true,
      en: "Office desk and swivel chair set", am: "የቢሮ ጽሕንት ጠረጴዛና ወንበር", s: "Tewodros L." },
    { cat: "home", art: "desk", price: 95000, area: "kirkos", ago: 3000, v: true,
      en: "Office furniture bundle — 10 desks and chairs", am: "የ10 ጠረጴዛና ወንበር የቢሮ ዕቃ ጥቅል", s: "Betelhem W." },
    { cat: "jobs", art: "tools", price: 18000, area: "kolfe", ago: 2800, v: true,
      en: "Custom woodwork — wardrobe and kitchen", am: "የብር ሥራ — ሙስጃና ኩሽና በትዕዛት", s: "Yoseph T." },
    { cat: "jobs", art: "tools", price: 1500, area: "akaky", ago: 1300, v: false,
      en: "Computer repair and software installation", am: "የኮምፒዩተር ጥገናና ስፍርግዌር መጫን", s: "Kidus A." },
    { cat: "home", art: "coffee", price: 6500, area: "piazza", ago: 900, v: true,
      en: "Ethiopian coffee set — jebena and 6 cups", am: "የኢትዮጵያ ቡና ስብስ — ጀበናና 6 ጫጭ ፍላዎች", s: "Almaz N." },
    { cat: "sports", art: "bike", price: 12000, area: "bole", ago: 3400, v: false,
      en: "Mountain bicycle with front basket", am: "የተራራ የብርጭት መርሳሪ በቅርጭት መጠበቂያ ጋር", s: "Kirubel H." },
    { cat: "groceries", art: "produce", price: 2800, area: "merkato", ago: 2400, v: true,
      en: "Wholesale avocado and fruit box", am: "የአቦካዶ እና የፍራፍት ጥቅል በጭማሪ", s: "Mekonnen D." },
    { cat: "livestock", art: "chicken", price: 320, area: "shashemene", ago: 600, v: false,
      en: "Broiler chicken, live, price per kg", am: "የብሮላክ ዶሮ በእግሩ በኪሎ በርቃት", s: "Alemayehu W." }
  ];

  BASE.forEach(function (b, i) { if (!b.id) b.id = "b-" + i; });

  var I18N = {
    en: {
      skipLink: "Skip to listings", brandTag: "Addis Ababa marketplace",
      navCategories: "Categories", navBrowse: "Browse listings", navHow: "How it works",
      navPost: "Post an ad", navContact: "Contact", postCta: "Post an ad",
      heroEyebrow: "Live marketplace for Addis Ababa",
      heroTitle1: "Advertise anything.", heroTitle2: "Sell it locally.",
      heroSub: "Post a free ad in minutes and reach buyers across the capital — Bole to Yeka, Merkato to Piazza. Vehicles, property, electronics, fashion, services and everything in between.",
      searchWhat: "What are you looking for?", searchCategory: "Category", searchArea: "Area", searchBtn: "Search",
      statListings: "active listings", statSellers: "active sellers", statAreas: "sub-cities covered",
      floatATitle: "Free to post", floatASub: "Reach thousands of buyers",
      floatBTitle: "Verified sellers", floatBSub: "Buy with confidence",
      trust1: "No listing fee", trust2: "Chat on WhatsApp & Telegram", trust3: "Meet safely in public", trust4: "2,300 new ads this week",
      kickerCats: "Browse by category", catsTitle: "What are you selling today?", seeAll: "See all listings",
      kickerBrowse: "Fresh on the market", listingsTitle: "Latest listings in Addis Ababa", resultsSuffix: "results",
      sortBy: "Sort by", sortNew: "Newest first", sortLow: "Price: low to high", sortHigh: "Price: high to low",
      emptyText: "No listings match your search. Try another keyword or clear the filters.", clearFilters: "Clear filters",
      allCats: "All", kickerPost: "Sell in minutes", postTitle: "Post your ad — free",
      postSub: "A photo, a price and a phone number is all you need. Buyers across Addis Ababa will find your ad in seconds.",
      perk1: "Unlimited ads for sellers", perk2: "Reach buyers in every sub-city",
      perk3: "Your own contact details stay private", perk4: "Edit or remove your ad anytime",
      pfCategory: "Category", pfTitle: "Ad title", pfDesc: "Description", pfPrice: "Price (ETB)",
      pfArea: "Area", pfPhone: "Phone", pfName: "Your name", pfPhoto: "Add photos",
      pfPhotoSub: "Drag images here or click to browse — listings with photos sell 3× faster",
      pfSubmit: "Publish my ad", pfReset: "Clear",
      pfNote: "Demo form — your ad is added to the listings on this page only.",
      kickerHow: "Simple by design", howTitle: "How BAZ works", forSellers: "For sellers", forBuyers: "For buyers",
      s1t: "Take 4 clear photos", s1d: "Phone photos in daylight are enough. Show every side and the serial number.",
      s2t: "Post your ad for free", s2d: "Set the price, choose the area, and add your phone number.",
      s3t: "Meet the buyer", s3d: "Reply on WhatsApp, agree on a public meeting spot, and close the deal.",
      b1t: "Search or filter", b1d: "Use keywords, categories and sub-cities to narrow things down instantly.",
      b2t: "Check the seller", b2d: "Verified sellers show a badge. Read the details before you travel.",
      b3t: "Inspect, then pay", b3d: "Test the item, confirm it works, and hand over cash after you are happy.",
      kickerAreas: "Covering the whole capital", areasTitle: "Popular areas in Addis Ababa",
      kickerSafety: "Stay safe", safetyTitle: "Buy and sell with confidence",
      safetySub: "Most transactions are safe when you follow a few simple habits. BAZ never asks you to send money in advance.",
      sf1t: "Meet in a public place", sf1d: "Choose a busy café, mall or main road for the handover.",
      sf2t: "Never send money first", sf2d: "No advance payment, no bank transfer to a stranger. Pay on delivery.",
      sf3t: "Test before you pay", sf3d: "Turn on the phone, open the laptop, check the car documents and the VIN.",
      reportTitle: "Report a suspicious ad", reportSub: "Fraudulent listings are removed within 24 hours.",
      reportBtn: "Contact the BAZ team", reportHotline: "Hotline",
      ctaTitle: "Ready to sell? Post your first ad free.", ctaSub: "Thousands of buyers in Addis Ababa are looking for what you have.",
      footerAbout: "BAZ connects Addis Ababa's buyers and sellers. List anything, find anyone, deal locally.",
      footerAddr: "Bole Road, Addis Ababa, Ethiopia",
      footCats: "Categories", footCompany: "Company", footSafety: "Safety tips", footLang: "Language", footFollow: "Follow us",
      rights: "All rights reserved.",
      demoNote: "Demo site: listings, prices, names and phone numbers are placeholders.",
      modalKicker: "Contact the seller",
      modalSub: "Reach out directly — mention the ad title so they know which item you are asking about.",
      callBtn: "Call", waBtn: "WhatsApp",
      modalNote: "Demo number — replace it with your own contact details before going live.",
      verified: "Verified", posted: "posted", perMonth: "/month", perDay: "/day",
      minutesAgo: "min ago", hoursAgo: "h ago", daysAgo: "d ago",
      etb: "ETB", allAreas: "All areas",
      toastTitle: "Your ad is live!", toastBody: "It now sits at the top of the listings.",
      errRequired: "Please fill in this field.", errPhone: "Enter a valid phone number.",
      errPrice: "Enter a price of 0 or more."
    },
    am: {
      skipLink: "ወደ ዝርዝር ዝልወት", brandTag: "የአዲስ አበባ ገበያ",
      navCategories: "ዘርፎች", navBrowse: "ዝርዝር ዝልወት", navHow: "እንዴት እንሠራለን",
      navPost: "ማስታወቂያ ያስገቡ", navContact: "አግኙን", postCta: "ማስታወቂያ ያስገቡ",
      heroEyebrow: "የአዲስ አበባ የቀጥታ ገበያ መድረክ",
      heroTitle1: "ማንኛውን ያስታወቁ።", heroTitle2: "በአዲስ አበባ ይሽጡ።",
      heroSub: "በሰዓት ውስጥ የነፃ ማስታወቂያ ያስገቡ እና በመዲናዋን ውስጥ ከተማን ገዢዎችን ይደርሱ። ተሽከርክት፣ ንብር፣ ኤሌክትሮኒክስ፣ ልብስ፣ አገልግሎት እና ሌሎችም።",
      searchWhat: "ምን ይፈልጋሉ?", searchCategory: "ዘርፍ", searchArea: "አካባቢ", searchBtn: "ፈልግ",
      statListings: "ንቁ ዝርዝሮች", statSellers: "ንቁ ላሽከሮች", statAreas: "የሚሸፈኑ ክፍለ ከተሞች",
      floatATitle: "የነፃ ማስታወቂያ", floatASub: "ከሺህ ገዢዎች ይደርሱ",
      floatBTitle: "የተረጋገጠ ላሽከሮች", floatBSub: "በእርግስ ይግዛሩ",
      trust1: "የዝርዝር ክፍያ የለም", trust2: "በWhatsApp እና Telegram ያናግሩ", trust3: "በሰደጋ ቦታ ይገናኙ", trust4: "የዚህ ሳምንት 2,300 አዲስ ማስታወቂያዎች",
      kickerCats: "በዘርፍ ይመልከቱ", catsTitle: "ዛሬ ምን ይሸጣሉ?", seeAll: "ሁሉንም ዝርዝር ይመልከቱ",
      kickerBrowse: "በገበያ ላይ የተነሳ", listingsTitle: "በአዲስ አበባ ያለው የቅርብ ዝርዝር", resultsSuffix: "ውጤቶች",
      sortBy: "በይህ ይቀመጡ", sortNew: "አዲሱ የተላኩ", sortLow: "ዋጋ: ከዝቅ ወደ ከፍተኛ", sortHigh: "ዋጋ: ከፍተኛ ወደ ዝቅ",
      emptyText: "ከፍልግዎ ጋር የሚዛመድ ዝርዝር የለም። ሌላ ቃል ይሞክሩ ወይም ማጣሪያዎችን ያጽዱ።",
      clearFilters: "ማጣሪያዎችን አጽዳ", allCats: "ሁሉም",
      kickerPost: "በደቂቃ ውስጥ ይሸጡ", postTitle: "ማስታወቂያዎን ያስገቡ — ነፃ",
      postSub: "ፎቶ፣ ዋጋና ስልክ ቁጥር ብቻ ያስፈልጋሉ። በአዲስ አበባ ያለበት ገዢዎች ማስታወቂያዎን በሰከንዶች ውስጥ ይገኛሉ።",
      perk1: "ለሻያን ያልተገደበ ማስታወቂያ", perk2: "በእያንዳንዱ ክፍለ ከተማ ገዢዎችን ይደርሱ",
      perk3: "የራስዎን መረጃ ይስጥራሉ ይመስርላሉ", perk4: "ማስታወቂያዎን በማንኛውነት ያስተካክሉ ወይም ያንሱ",
      pfCategory: "ዘርፍ", pfTitle: "የማስታወቂያ ርዕስ", pfDesc: "ዝርዝር", pfPrice: "ዋጋ (ETB)",
      pfArea: "አካባቢ", pfPhone: "ስልክ", pfName: "ስምዎ", pfPhoto: "ፎቶዎች ያክሉ",
      pfPhotoSub: "እዚህ ጣቢዎችን ወይም ለመምረጥ ይጫኑ — ፎቶ ያላቸው ማስታወቂያዎች 3 እጥፍ ይሸጣሉ",
      pfSubmit: "ማስታወቂያዬን አሳትም", pfReset: "አጽዳ",
      pfNote: "የሙከራ ቅጽ — ማስታወቂያዎ በዚህ ገጽ ላይ ብቻ ይጨማራል።",
      kickerHow: "ቀላል የሆነ አሰልታ", howTitle: "ባዝ እንዴት ይሠራለን", forSellers: "ለሻያን", forBuyers: "ለገዢዎች",
      s1t: "አራት ጥሩ ፎቶዎች አንሱ", s1d: "በቀን ብርሃን የስልክ ፎቶ በቂ ነው። ሁሉንም ጎን እና የሴሪያል ቁጥር ያሳዩ።",
      s2t: "ማስታወቂያዎን ነፃ ያስገቡ", s2d: "ዋጋ ይምረጡ፣ አካባቢ ይምረጡ እና ስልክ ቁጥርዎን ያክሉ።",
      s3t: "ከገዢው ጋር ይገናኙ", s3d: "በWhatsApp ይመልሱ፣ በሰደጋ ቦታ የሚገኙትን ተስማም፣ እና ግባውን ይጨርሱ።",
      b1t: "ይፈልጉ ወይም ያጣሩ", b1d: "ቃላት፣ ዘርፎችና ክፍለ ከተሞችን ተጠቅመው ወዲያውኑ ያጣሩ።",
      b2t: "ሻያውን ያረጋግጡ", b2d: "የተረጋገጠ ላሽከሮች ምልክት ያስረዋል። ከመሄድዎ በፊት ዝርዝሩን ይክሉ።",
      b3t: "ያረጋግጡ ከዚያ ይክፈሉ", b3d: "ንብሩን ይሞክሩ፣ መስራቱን ያረጋግጡ እና ከተስተዳደሩ በኋላ ገንዘብ ይስጡ።",
      kickerAreas: "መዲናዋን ሙሉ በሙሉ", areasTitle: "በአዲስ አበባ የታወቁ አካባቢዎች",
      kickerSafety: "ደህንነትዎን ይጠብቁ", safetyTitle: "በሚዛናታና በእርግስ ይግዙ እና ይሸጡ",
      safetySub: "ከቀላሉ ስርዝቶች ቺን አስቀርበው በቀላሉ ስርዝቶች ይጠራሉ። ባዝ ከመገና በፊት ገንዘብ ለመላክ በፈጽ አይጠይቅም።",
      sf1t: "በሰደጋ ቦታ ይገናኙ", sf1d: "የመስመር ቤት፣ የንግድ ማዕከል ወይም ዋና ጎዳና ይምረጡ።",
      sf2t: "አስቀድመው ገንዘብ አይላኩ", sf2d: "የቅድመ ክፍያ የለም፣ ለሓል ሰው የባንክ ዜሎ አይላኩ። በመድረሻ ይክፈሉ።",
      sf3t: "ከመክፈልዎ በፊት ያረጋግጡ", sf3d: "ስልክን ያብሩ፣ ላፕቶፑን ይክፈቱ፣ የመኪኒያውን ሰነድና VIN ያረጋግጡ።",
      reportTitle: "የሚፈልግ ማስታወቂያ ያሳውቁ", reportSub: "የአስመሳሳት ማስታወቂያዎች በ24 ሰዓት ውስጥ ይወገዳሉ።",
      reportBtn: "የባዝ ቡድን ያግኙን", reportHotline: "መስመር መስልጫ",
      ctaTitle: "ለመሸጣት ዝግጁ ነዎት? የመጀመሪያውን ማስታወቂያ ነፃ ያስገቡ።", ctaSub: "በአዲስ አበባ ውስጥ የሺህ ንብር የሚፈልጉ ሺህ ገዢዎች በሺህ ጥቆላት ታይታል።",
      footerAbout: "ባዝ የአዲስ አበባ ገዢዎችንና ሻያን ያገናኛል። ማንኛውን ይዘርጋሉ፣ ማንኛውንም ይገኙ፣ በአካባቢ ይሸማሙ።",
      footerAddr: "ቦሌ መንገድ፣ አዲስ አበባ፣ ኢትዮጵያ",
      footCats: "ዘርፎች", footCompany: "ድርጅት", footSafety: "የደህንነት ምክሮች", footLang: "ቋንቋ", footFollow: "እኛን ይከታተሉን",
      rights: "መብትን የተጠበቀ ነው።",
      demoNote: "የሙከራ መስመር፦ ዝርዝሮች፣ ዋጋዎች፣ ስምዎችና የስልክ ቁጥሮች ምሳሌዎች ናቸው።",
      modalKicker: "ሻያውን ያግኙ",
      modalSub: "በቀጥታ ያግኙ — የማስታወቂያውን ርዕስ በመጥባት እንዳወቅ አሳውቁ።",
      callBtn: "ደውል", waBtn: "WhatsApp",
      modalNote: "የሙከራ ቁጥር — ከመስረክትዎ በፊት በራስዎ መረጃ ይተካሉ።",
      verified: "የተረጋገጠ", posted: "ተሳይቷል", perMonth: "/ወር", perDay: "/ቀን",
      minutesAgo: "ደቂቃ በፊት", hoursAgo: "ሰዓት በፊት", daysAgo: "ቀን በፊት",
      etb: "ETB", allAreas: "ሁሉም አካባቢዎች",
      toastTitle: "ማስታወቂያዎ ተጋልቷል!", toastBody: "አሁን በዝርዝሮች በላይ የተገኘ ነው።",
      errRequired: "እባክዎ ይሙሉ።", errPhone: "ትክክለኛ የስልክ ቁጥር ያስገቡ።",
      errPrice: "0 ወይም ከዚህ በላይ ያለ ዋጋ ያስገቡ።"
    }
  };

  var state = { lang: "en", q: "", cat: "all", area: "all", sort: "new", mine: [] };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function T(key) { return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function catById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
    return null;
  }
  function areaById(id) {
    for (var i = 0; i < AREAS.length; i++) if (AREAS[i].id === id) return AREAS[i];
    return null;
  }
  function label(obj) { return state.lang === "am" ? obj.am : obj.en; }
  function fmtNum(n) { return new Intl.NumberFormat("en-US").format(n); }
  function fmtPrice(item) {
    var s = fmtNum(item.price) + " <small>" + T("etb") + "</small>";
    if (item.per === "month") s += " <small>" + T("perMonth") + "</small>";
    if (item.per === "day") s += " <small>" + T("perDay") + "</small>";
    return s;
  }
  function agoText(min) {
    if (min < 60) return min + " " + T("minutesAgo");
    if (min < 1440) return Math.round(min / 60) + " " + T("hoursAgo");
    return Math.round(min / 1440) + " " + T("daysAgo");
  }
  function allListings() { return state.mine.concat(BASE); }

  function renderCategories() {
    var html = CATEGORIES.map(function (c) {
      return '<button class="cat-card" type="button" data-cat="' + c.id + '">' +
        '<span class="cat-ico"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#' + c.icon + '"/></svg></span>' +
        '<span class="cat-name">' + esc(label(c)) + '</span>' +
        '<span class="cat-am">' + esc(state.lang === "am" ? c.en : c.am) + '</span>' +
        '<span class="cat-count">' + c.n + ' ' + esc(T("resultsSuffix")) + '</span>' +
        '</button>';
    }).join("");
    $("#catGrid").innerHTML = html;

    $("#footerCats").innerHTML = CATEGORIES.slice(0, 7).map(function (c) {
      return '<li><a href="#listings" data-jump-cat="' + c.id + '">' + esc(label(c)) + '</a></li>';
    }).join("");
  }

  function renderAreas() {
    $("#areaGrid").innerHTML = AREAS.map(function (a) {
      return '<button class="area-chip" type="button" data-area="' + a.id + '">' +
        '<strong>' + esc(label(a)) + '</strong>' +
        '<small>' + esc(state.lang === "am" ? a.en : a.am) + ' · ' + a.n + '</small>' +
        '</button>';
    }).join("");
  }

  function fillSelects() {
    var opts = '<option value="all">' + esc(T("allCats")) + '</option>' + CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '">' + esc(label(c)) + '</option>';
    }).join("");
    $("#cat").innerHTML = opts;
    $("#pfCat").innerHTML = CATEGORIES.map(function (c) {
      return '<option value="' + c.id + '">' + esc(label(c)) + '</option>';
    }).join("");

    var aopts = '<option value="all">' + esc(T("allAreas")) + '</option>' + AREAS.map(function (a) {
      return '<option value="' + a.id + '">' + esc(label(a)) + '</option>';
    }).join("");
    $("#loc").innerHTML = aopts;
    $("#pfLoc").innerHTML = AREAS.map(function (a) {
      return '<option value="' + a.id + '">' + esc(label(a)) + '</option>';
    }).join("");
    $("#cat").value = state.cat;
    $("#loc").value = state.area;
  }

  function renderChips() {
    var chips = [{ id: "all", en: "All categories", am: "ሁሉም ዘርፎች" }].concat(CATEGORIES);
    $("#filterChips").innerHTML = chips.map(function (c) {
      return '<button class="chip' + (state.cat === c.id ? " is-active" : "") + '" type="button" ' +
        'data-chip="' + c.id + '" role="tab" aria-selected="' + (state.cat === c.id) + '">' +
        esc(state.lang === "am" ? (c.am || c.en) : (c.en || c.am)) + '</button>';
    }).join("");
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = allListings().filter(function (it) {
      if (state.cat !== "all" && it.cat !== state.cat) return false;
      if (state.area !== "all" && it.area !== state.area) return false;
      if (!q) return true;
      var cat = catById(it.cat), area = areaById(it.area);
      var hay = [it.en, it.am, it.s, cat ? cat.en + " " + cat.am : "", area ? area.en + " " + area.am : ""]
        .join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
    list.sort(function (a, b) {
      if (state.sort === "low") return a.price - b.price;
      if (state.sort === "high") return b.price - a.price;
      return a.ago - b.ago;
    });
    return list;
  }

  function cardHtml(it) {
    var cat = catById(it.cat), area = areaById(it.area);
    var thumb = it.img
      ? '<img src="' + it.img + '" alt="" style="width:100%;height:100%;object-fit:cover">'
      : window.ART.art(it.art || (cat ? cat.art : "generic"));
    var verified = it.v
      ? '<span class="verified" title="' + esc(T("verified")) + '"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-check"/></svg></span>'
      : "";
    return '<article class="card" data-listing="' + esc(it.id) + '">' +
      '<div class="card-media">' + thumb +
        '<span class="card-badge">' + esc(label(cat)) + '</span>' +
        '<span class="card-price-tag">' + fmtNum(it.price) + ' ' + esc(T("etb")) + '</span>' +
      '</div>' +
      '<div class="card-body">' +
        '<h3 class="card-title">' + esc(label(it)) + '</h3>' +
        '<div class="card-price">' + fmtPrice(it) + '</div>' +
        '<div class="card-meta">' +
          '<span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-pin"/></svg>' + esc(label(area)) + '</span>' +
          '<span><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-clock"/></svg>' + esc(agoText(it.ago)) + '</span>' +
        '</div>' +
        '<div class="card-seller">' +
          '<span class="avatar">' + esc(it.s.charAt(0)) + '</span>' +
          '<span class="card-seller-info"><strong>' + esc(it.s) + verified + '</strong>' +
          '<small>' + esc(T("posted")) + ' ' + esc(agoText(it.ago)) + '</small></span>' +
        '</div>' +
      '</div>' +
      '<div class="card-actions">' +
        '<button class="btn btn-ghost" type="button" data-contact="' + esc(it.id) + '">' +
          '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-call"/></svg>' + esc(T("callBtn")) + '</button>' +
        '<button class="btn btn-primary" type="button" data-contact="' + esc(it.id) + '">' +
          '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-chat"/></svg>' + esc(T("waBtn")) + '</button>' +
      '</div>' +
    '</article>';
  }

  function renderListings() {
    var list = filtered();
    $("#listingGrid").innerHTML = list.map(cardHtml).join("");
    $("#resultCount").textContent = list.length;
    $("#emptyState").hidden = list.length > 0;
    $("#listingGrid").style.display = list.length ? "" : "none";
  }

  function applyAll() {
    renderCategories();
    renderAreas();
    fillSelects();
    renderChips();
    renderListings();
    updateStaticText();
  }

  function updateStaticText() {
    $$("[data-i18n]").forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (I18N[state.lang] && I18N[state.lang][k]) el.textContent = I18N[state.lang][k];
    });
    $$("[data-lang-opt]").forEach(function (el) {
      el.classList.toggle("is-active", el.getAttribute("data-lang-opt") === state.lang);
    });
  }

  function setLang(lang) {
    state.lang = lang;
    document.documentElement.setAttribute("lang", lang === "am" ? "am" : "en");
    document.documentElement.setAttribute("data-lang", lang);
    applyAll();
  }

  function toast(title, body) {
    var t = $("#toast");
    $("#toastText").innerHTML = "<strong>" + esc(title) + "</strong>" + (body ? " &middot; " + esc(body) : "");
    t.hidden = false;
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.hidden = true; }, 4200);
  }

  function openModal(item) {
    var m = $("#contactModal");
    $("#modalTitle").textContent = label(item);
    $("#modalCall").href = "tel:" + PHONE;
    $("#modalWa").href = "https://wa.me/" + PHONE.replace(/\D/g, "") + "?text=" + encodeURIComponent(
      (state.lang === "am" ? "ሰላም፣ ከባዝ ላይ ያለዎት ማስታወቂያ እወስድለሁ። " : "Hello, I am interested in your ad on BAZ. ") + label(item)
    );
    m.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    $("#contactModal").hidden = true;
    document.body.style.overflow = "";
  }

  function findListing(id) {
    var all = allListings();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  function validateForm() {
    var ok = true;
    var checks = [
      { el: $("#pfTitle"), test: function (v) { return v.trim().length > 2; }, key: "errRequired" },
      { el: $("#pfDesc"), test: function (v) { return v.trim().length > 4; }, key: "errRequired" },
      { el: $("#pfPrice"), test: function (v) { return v !== "" && Number(v) >= 0; }, key: "errPrice" },
      { el: $("#pfPhone"), test: function (v) { return v.replace(/[^\d]/g, "").length >= 9; }, key: "errPhone" },
      { el: $("#pfName"), test: function (v) { return v.trim().length > 1; }, key: "errRequired" }
    ];
    checks.forEach(function (c) {
      var field = c.el.closest(".pf-field");
      var bad = !c.test(c.el.value);
      field.classList.toggle("is-invalid", bad);
      var msg = field.querySelector(".err");
      if (bad) {
        ok = false;
        if (!msg) { msg = document.createElement("span"); msg.className = "err"; field.appendChild(msg); }
        msg.textContent = T(c.key);
      } else if (msg) { msg.remove(); }
    });
    return ok;
  }

  function init() {
    var uid = 0;
    var photos = [];

    applyAll();
    $("#year").textContent = new Date().getFullYear();

    /* sticky header */
    var header = $("#siteHeader");
    var onScroll = function () { header.classList.toggle("is-stuck", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* mobile nav */
    $("#navToggle").addEventListener("click", function () {
      var open = this.getAttribute("aria-expanded") === "true";
      this.setAttribute("aria-expanded", String(!open));
      $("#mainNav").classList.toggle("is-open", !open);
    });
    $("#mainNav").addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        $("#mainNav").classList.remove("is-open");
        $("#navToggle").setAttribute("aria-expanded", "false");
      }
    });

    /* language */
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-lang-opt]");
      if (b) setLang(b.getAttribute("data-lang-opt"));
    });

    /* search */
    $("#searchForm").addEventListener("submit", function (e) {
      e.preventDefault();
      state.q = $("#q").value;
      state.cat = $("#cat").value;
      state.area = $("#loc").value;
      renderChips();
      renderListings();
      var el = document.getElementById("listings");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#q").addEventListener("input", function () {
      state.q = this.value;
      renderListings();
    });
    $("#cat").addEventListener("change", function () { state.cat = this.value; renderChips(); renderListings(); });
    $("#loc").addEventListener("change", function () { state.area = this.value; renderListings(); });
    $("#sort").addEventListener("change", function () { state.sort = this.value; renderListings(); });

    /* chips, categories, areas, footer links */
    document.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-chip]");
      if (chip) {
        state.cat = chip.getAttribute("data-chip");
        $("#cat").value = state.cat;
        renderChips(); renderListings();
        document.getElementById("listings").scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      var cat = e.target.closest("[data-cat]");
      if (cat) {
        state.cat = cat.getAttribute("data-cat");
        $("#cat").value = state.cat;
        renderChips(); renderListings();
        document.getElementById("listings").scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      var area = e.target.closest("[data-area]");
      if (area) {
        state.area = area.getAttribute("data-area");
        $("#loc").value = state.area;
        renderListings();
        document.getElementById("listings").scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      var jump = e.target.closest("[data-jump-cat]");
      if (jump) {
        state.cat = jump.getAttribute("data-jump-cat");
        $("#cat").value = state.cat;
        renderChips(); renderListings();
        return;
      }
      var contact = e.target.closest("[data-contact]");
      if (contact) {
        var item = findListing(contact.getAttribute("data-contact"));
        if (item) openModal(item);
        return;
      }
      if (e.target.closest("[data-close-modal]")) closeModal();
    });

    $("#clearFilters").addEventListener("click", function () {
      state.q = ""; state.cat = "all"; state.area = "all";
      $("#q").value = ""; $("#cat").value = "all"; $("#loc").value = "all";
      renderChips(); renderListings();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !$("#contactModal").hidden) closeModal();
    });

    /* photo picker */
    var drop = $("#pfDrop"), fileInput = $("#pfPhotos");
    drop.addEventListener("click", function () { fileInput.click(); });
    fileInput.addEventListener("change", function () { photos = Array.prototype.slice.call(fileInput.files); showThumbs(); });
    ["dragenter", "dragover"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("is-over"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("is-over"); });
    });
    drop.addEventListener("drop", function (e) {
      if (e.dataTransfer && e.dataTransfer.files) {
        photos = Array.prototype.slice.call(e.dataTransfer.files).slice(0, 4);
        showThumbs();
      }
    });
    function showThumbs() {
      var old = drop.querySelector(".thumbs");
      if (old) old.remove();
      if (!photos.length) return;
      var wrap = document.createElement("div");
      wrap.className = "thumbs";
      photos.slice(0, 4).forEach(function (f) {
        var im = document.createElement("img");
        im.src = URL.createObjectURL(f);
        im.alt = f.name;
        wrap.appendChild(im);
      });
      drop.appendChild(wrap);
    }

    /* post an ad */
    $("#postForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validateForm()) return;
      uid += 1;
      var catId = $("#pfCat").value;
      var cat = catById(catId);
      var area = areaById($("#pfLoc").value);
      var title = $("#pfTitle").value.trim();
      var item = {
        id: "mine-" + uid,
        cat: catId,
        art: cat ? cat.art : "generic",
        img: photos.length ? URL.createObjectURL(photos[0]) : null,
        price: Number($("#pfPrice").value) || 0,
        area: $("#pfLoc").value,
        ago: 0,
        v: false,
        en: title,
        am: title,
        s: $("#pfName").value.trim()
      };
      state.mine.unshift(item);
      state.q = ""; state.cat = "all"; state.area = "all"; state.sort = "new";
      $("#q").value = ""; $("#cat").value = "all"; $("#loc").value = "all"; $("#sort").value = "new";
      renderChips();
      renderListings();
      toast(T("toastTitle"), T("toastBody"));
      this.reset();
      photos = [];
      var t = drop.querySelector(".thumbs"); if (t) t.remove();
      $$(".pf-field.is-invalid").forEach(function (f) { f.classList.remove("is-invalid"); });
      $$(".pf-field .err").forEach(function (f) { f.remove(); });
      document.getElementById("listings").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    $("#postForm").addEventListener("reset", function () {
      setTimeout(function () {
        $$(".pf-field.is-invalid").forEach(function (f) { f.classList.remove("is-invalid"); });
        $$(".pf-field .err").forEach(function (f) { f.remove(); });
      }, 0);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
