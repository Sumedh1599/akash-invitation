// All invite details.
window.INVITE = {
  groom: "Akash", bride: "Prajakta",
  line: "warmly invite you to bless their new beginning",
  start: "2026-12-05T18:10:00+05:30",   // ceremony, ISO 8601 with time zone (drives date and countdown)
  venueLines: ["Bhondve Lawns, Ravet,", "Pune"],
  events: [
    // Haldi date and place: assumed same as the wedding.
    { name: "Haldi",   start: "2026-12-05T12:15:00+05:30", venue: "Bhondve Lawns, Ravet, Pune" },
    { name: "Wedding", start: "2026-12-05T18:10:00+05:30", venue: "Bhondve Lawns, Ravet, Pune" }
  ],
  // Google Maps address that opens the venue directly (the share.google link opened a search page)
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Bhondve%20Lawns%2C%20Ravet%2C%20Pune",
  mapQuery: "Bhondve Lawns, Ravet, Pune",               // venue text; map.jpg is a still picture of this place
  poem: [
    "With every blessing, every cheer,",
    "Our story shines because you're near;",
    "Come bless the vows we make that night,",
    "Your presence makes our world so bright."
  ],
  timeZone: "Asia/Kolkata"              // times are shown in this zone for every guest
};
