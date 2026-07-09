import type { Review } from "@/types";

const NOW = new Date().toISOString();

const makeUser = (id: string, name: string) => ({
  id,
  displayName: name,
  avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name.replace(" ", "")}`,
});

export const reviews: Review[] = [
  /* ── iPhone 15 Pro Max (prod-001) ── */
  {
    id: "rev-001", productId: "prod-001", userId: "user-05",
    user: makeUser("user-05", "James Whitfield"),
    rating: 5, title: "Best iPhone ever — the titanium feels incredible",
    body: "I've been an iPhone user since the iPhone 6 and this is by far the biggest upgrade I've made. The titanium frame feels so much better than stainless steel — lighter and warmer to the touch. The 5× telephoto is a genuine game-changer for concerts and sports events where I can't get close. Battery easily lasts my full day with heavy use. The Action Button is more useful than I expected after a week of use.",
    images: [], isVerifiedPurchase: true, helpfulCount: 248,
    status: "approved", createdAt: "2024-01-15T10:23:00Z", updatedAt: NOW,
  },
  {
    id: "rev-002", productId: "prod-001", userId: "user-06",
    user: makeUser("user-06", "Priya Sharma"),
    rating: 5, title: "Camera is genuinely stunning in low light",
    body: "The Photogenic Mode (formerly Portrait Mode) has improved dramatically. Shots in a dimly lit restaurant look like they were taken with professional equipment. The USB-C is a welcome change — now I only carry one charger for my MacBook and iPhone. A17 Pro chip handles everything I throw at it without breaking a sweat. Only wish the base model started at 256GB instead of 128GB.",
    images: [], isVerifiedPurchase: true, helpfulCount: 186,
    status: "approved", createdAt: "2024-01-22T14:45:00Z", updatedAt: NOW,
  },
  {
    id: "rev-003", productId: "prod-001", userId: "user-07",
    user: makeUser("user-07", "Marcus Chen"),
    rating: 4, title: "Almost perfect — tiny quibbles keep it from 5 stars",
    body: "Incredible phone in almost every way. The camera system is the best I've used on any smartphone and the titanium design feels premium. Dock it from 5 stars only because the battery is 'all day' but not quite 'two days' like Samsung's S24 Ultra, and the base 256GB in 2024 feels a bit tight for power users who shoot lots of 4K ProRes video. These are minor complaints for an otherwise outstanding device.",
    images: [], isVerifiedPurchase: true, helpfulCount: 142,
    status: "approved", createdAt: "2024-02-03T09:12:00Z", updatedAt: NOW,
  },

  /* ── Samsung Galaxy S24 Ultra (prod-002) ── */
  {
    id: "rev-004", productId: "prod-002", userId: "user-08",
    user: makeUser("user-08", "Sarah Mitchell"),
    rating: 5, title: "Galaxy AI has fundamentally changed how I use my phone",
    body: "The Circle to Search and Live Translate features alone are worth the upgrade. I travel frequently for work and being able to point my phone at a menu in Tokyo and get an instant, accurate translation overlaid on the image in real time is extraordinary. The 200MP camera captures detail I didn't know was possible on a phone. S Pen integration with Galaxy AI for summarising notes is a workflow upgrade I didn't know I needed.",
    images: [], isVerifiedPurchase: true, helpfulCount: 312,
    status: "approved", createdAt: "2024-01-28T11:00:00Z", updatedAt: NOW,
  },
  {
    id: "rev-005", productId: "prod-002", userId: "user-09",
    user: makeUser("user-09", "David Okonkwo"),
    rating: 5, title: "The best Android phone money can buy",
    body: "Snapdragon 8 Gen 3 is blazing fast — no lag, no stutter, even with 20+ apps in the background. The display is the best on any phone I've ever held; watching HDR content on it is a genuine pleasure. The titanium frame feels sturdy without being heavy. S Pen response is instant and natural. Seven years of OS updates is the feature nobody's talking about but should be the headline — it makes this a proper long-term investment.",
    images: [], isVerifiedPurchase: true, helpfulCount: 267,
    status: "approved", createdAt: "2024-02-10T16:30:00Z", updatedAt: NOW,
  },

  /* ── Sony WH-1000XM5 (prod-008) ── */
  {
    id: "rev-006", productId: "prod-008", userId: "user-10",
    user: makeUser("user-10", "Elena Vasquez"),
    rating: 5, title: "Best noise-cancelling headphones I have ever owned",
    body: "I work in a noisy open-plan office and these headphones have been absolutely transformative. I put them on and the world disappears — I can hear the difference compared to my old XM4s immediately. The 30-hour battery means I charge them on Sundays and barely think about it the rest of the week. SpeakEase on calls is so good that colleagues have commented my voice sounds clearer on calls than it does on my laptop mic.",
    images: [], isVerifiedPurchase: true, helpfulCount: 521,
    status: "approved", createdAt: "2023-11-14T08:20:00Z", updatedAt: NOW,
  },
  {
    id: "rev-007", productId: "prod-008", userId: "user-11",
    user: makeUser("user-11", "Tom Blackwood"),
    rating: 5, title: "If you fly regularly, buy these immediately",
    body: "I'm a frequent flyer (about 100 flights a year) and these headphones have paid for themselves in comfort. The ANC on long-haul flights is otherworldly — you can genuinely hold a normal conversation without the engine drone. Sound quality via LDAC is noticeably better than Bluetooth usually sounds. Comfort over 8+ hour flights is excellent though I do take them off at the 4-hour mark just to give my ears a rest.",
    images: [], isVerifiedPurchase: true, helpfulCount: 398,
    status: "approved", createdAt: "2023-12-02T19:45:00Z", updatedAt: NOW,
  },
  {
    id: "rev-008", productId: "prod-008", userId: "user-12",
    user: makeUser("user-12", "Anna Kowalski"),
    rating: 4, title: "Outstanding ANC, sound quality could be fuller",
    body: "The noise cancellation truly is best-in-class — I tested these against Bose QC45 and the XM5 wins clearly on ANC depth. The SpeakEase feature is genuinely impressive on calls. My only gripe is sound signature — the XM5 is quite neutral/bright for my taste and I prefer a bit more bass weight. The multipoint connection between my phone and laptop works seamlessly. Build quality feels a touch more plasticky than the QC45.",
    images: [], isVerifiedPurchase: true, helpfulCount: 187,
    status: "approved", createdAt: "2024-01-08T12:00:00Z", updatedAt: NOW,
  },

  /* ── MacBook Pro 16 M3 Max (prod-005) ── */
  {
    id: "rev-009", productId: "prod-005", userId: "user-13",
    user: makeUser("user-13", "Carlos Rivera"),
    rating: 5, title: "This machine has no equal for creative professionals",
    body: "I run Final Cut Pro, DaVinci Resolve, Blender, and Xcode simultaneously and the M3 Max handles it without a whisper from the fans. ProRes exports that took 45 minutes on my old Intel MacBook Pro take 8 minutes. The battery life while editing 4K ProRes footage blows my mind — 7-8 hours of real editing work, not synthetic benchmarks. The Liquid Retina XDR display is the best I've seen outside of a professional reference monitor.",
    images: [], isVerifiedPurchase: true, helpfulCount: 634,
    status: "approved", createdAt: "2023-11-20T10:00:00Z", updatedAt: NOW,
  },
  {
    id: "rev-010", productId: "prod-005", userId: "user-14",
    user: makeUser("user-14", "Nina Petrov"),
    rating: 5, title: "Worth every penny for ML engineers",
    body: "Training transformer models on the Unified Memory architecture with the M3 Max GPU is genuinely competitive with my cloud GPU instances for smaller model sizes. The ability to address up to 128GB of memory as VRAM is something no discrete GPU at this price comes close to. I get 16+ hours of coding with occasional model training, which means I rarely need to plug in. If you do serious machine learning work, this is the laptop to have.",
    images: [], isVerifiedPurchase: true, helpfulCount: 412,
    status: "approved", createdAt: "2023-12-15T14:22:00Z", updatedAt: NOW,
  },

  /* ── Apple AirPods Pro 2 (prod-010) ── */
  {
    id: "rev-011", productId: "prod-010", userId: "user-15",
    user: makeUser("user-15", "Jason Park"),
    rating: 5, title: "Adaptive Audio is a genuinely brilliant feature",
    body: "The Adaptive Audio mode that blends ANC and Transparency automatically is something I didn't know I needed. Walking down a busy street it subtly lets in traffic sound when needed, but on the tube it cranks up the ANC. Personalised Spatial Audio with my head shape profile makes music feel like it's coming from speakers in the room. The 30-hour total battery with the case is more than enough for a full week of use.",
    images: [], isVerifiedPurchase: true, helpfulCount: 876,
    status: "approved", createdAt: "2023-10-05T11:30:00Z", updatedAt: NOW,
  },

  /* ── Sony Alpha A7 IV (prod-019) ── */
  {
    id: "rev-012", productId: "prod-019", userId: "user-16",
    user: makeUser("user-16", "Isabelle Fontaine"),
    rating: 5, title: "The perfect hybrid camera for stills and video",
    body: "I've been shooting professionally for 12 years across Canon, Nikon, and Sony systems. The A7 IV sits in a sweet spot that previous Sony cameras missed — 33MP is plenty for large print work and the crop for video, while the processor easily handles high-frame-rate burst shooting. Real-time Eye AF is genuinely magical for portrait and event work. The 10-bit 4:2:2 4K 60p with S-Cinetone means I spend less time colour grading.",
    images: [], isVerifiedPurchase: true, helpfulCount: 428,
    status: "approved", createdAt: "2023-09-18T08:45:00Z", updatedAt: NOW,
  },

  /* ── Samsung 990 Pro SSD (prod-021) ── */
  {
    id: "rev-013", productId: "prod-021", userId: "user-17",
    user: makeUser("user-17", "Luke Harrington"),
    rating: 5, title: "Fastest NVMe SSD I have benchmarked",
    body: "Running CrystalDiskMark I'm seeing 7,432 MB/s sequential reads and 6,877 MB/s sequential writes — essentially rated speeds in a real-world Windows install. PCIe 4.0 controller with Samsung's own NAND is clearly a winning combination. Game load times in open-world titles like Cyberpunk 2077 are noticeably faster than my old PCIe 3.0 drive. Running cool thanks to the Dynamic Thermal Guard even during sustained transfers. 5-year warranty is confidence-inspiring.",
    images: [], isVerifiedPurchase: true, helpfulCount: 312,
    status: "approved", createdAt: "2023-08-24T16:00:00Z", updatedAt: NOW,
  },

  /* ── Logitech G Pro X Superlight 2 (prod-016) ── */
  {
    id: "rev-014", productId: "prod-016", userId: "user-18",
    user: makeUser("user-18", "Felix Müller"),
    rating: 5, title: "The only gaming mouse I will ever need",
    body: "I've owned Superlight 1, DeathAdder V3, and several other top-tier mice. Superlight 2 is objectively the best I've used. 60 grams is a noticeable difference from the original Superlight's 61g but the HERO 2 sensor is dramatically improved — zero interpolation or smoothing at any DPI. The clicks feel more consistent and crisp than SL1. 95-hour battery is almost long enough to forget wireless charging is a thing you need to do.",
    images: [], isVerifiedPurchase: true, helpfulCount: 687,
    status: "approved", createdAt: "2023-07-12T09:20:00Z", updatedAt: NOW,
  },

  /* ── LG UltraGear OLED (prod-017) ── */
  {
    id: "rev-015", productId: "prod-017", userId: "user-19",
    user: makeUser("user-19", "Yuki Tanaka"),
    rating: 5, title: "Gaming on OLED changed everything for me",
    body: "I was sceptical paying $800 for a 27-inch monitor when I had a 32-inch 4K IPS at home. Two weeks into owning this QD-OLED I sold the IPS. The 0.03ms response time is not a marketing gimmick — motion in fast-paced games looks genuinely different, like each frame is crystal clear rather than slightly blurred. Colours from QD-OLED pop in a way that backlit panels just can't match. 240Hz at QHD is the perfect gaming resolution for my RTX 4080.",
    images: [], isVerifiedPurchase: true, helpfulCount: 524,
    status: "approved", createdAt: "2023-12-28T14:30:00Z", updatedAt: NOW,
  },

  /* ── Apple Watch Ultra 2 (prod-013) ── */
  {
    id: "rev-016", productId: "prod-013", userId: "user-20",
    user: makeUser("user-20", "Rebecca O'Brien"),
    rating: 5, title: "The only watch I've worn for every marathon, swim, and hike",
    body: "I'm a triathlete and amateur mountaineer and this watch has been on my wrist through 3 marathons, a 10km open water swim, and a winter ascent of Mont Blanc. Dual-frequency GPS locks in 8 seconds and is accurate to within 2 metres throughout. The Action Button is perfect with gloves on. 36-hour battery even with GPS active throughout long days in the mountains. 2000 nit display is readable in direct alpine sun. Titanium case has not a single scratch after 6 months of abuse.",
    images: [], isVerifiedPurchase: true, helpfulCount: 389,
    status: "approved", createdAt: "2024-01-30T07:00:00Z", updatedAt: NOW,
  },
];

export const getReviewsByProduct = (productId: string) =>
  reviews.filter((r) => r.productId === productId && r.status === "approved");

export const getReviewRatingBreakdown = (productId: string) => {
  const productReviews = getReviewsByProduct(productId);
  const total = productReviews.length;
  return [5, 4, 3, 2, 1].map((star) => {
    const count = productReviews.filter((r) => r.rating === star).length;
    return { star: star as 1 | 2 | 3 | 4 | 5, count, percent: total > 0 ? Math.round((count / total) * 100) : 0 };
  });
};
