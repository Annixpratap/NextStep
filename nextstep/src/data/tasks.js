// The moving checklist. `day` is counted from the moving date (0 = the day you move).
// `for` limits a task to some reasons for moving. Leave it out to show it to everyone.

export const REASONS = [
  { value: "job", label: "I have a job there" },
  { value: "search", label: "I am looking for work" },
  { value: "study", label: "I am going to study" },
  { value: "family", label: "I am moving with family" },
];

export const PHASES = [
  { id: "before", title: "Before you leave", until: -1 },
  { id: "week1", title: "Your first week", until: 7 },
  { id: "month1", title: "Your first month", until: 30 },
  { id: "settle", title: "Settling in", until: Infinity },
];

const maps = (what) => (city) => ({
  label: `${what[0].toUpperCase()}${what.slice(1)} on Google Maps`, // translated by its full text
  url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${what} in ${city.name}, ${city.state}`)}`,
});
const link = (label, url) => () => ({ label, url });
const slug = (text) => text.toLowerCase().replace(/\(.*?\)/g, "").trim().replace(/[^a-z0-9]+/g, "-");

export const TASKS = [
  { id: "documents", day: -14, title: "Collect your original documents", detail: "Aadhaar, PAN, voter ID, ration card, marksheets, passport photos. Keep a photo of each on your phone." },
  { id: "mobile-aadhaar", day: -14, title: "Check that your Aadhaar has your current mobile number", detail: "Banks, PF and most government sites send the OTP there. Fix it at an Aadhaar centre before you go." },
  { id: "schemes", day: -12, title: "See which government schemes fit you", detail: "Some papers, like an income certificate, are easier to get in your home town.", to: "/schemes" },
  { id: "offer", day: -12, for: ["job"], title: "Get your joining letter by email", detail: "It should show your pay, joining date and office address. Do not pay anyone for a job." },
  { id: "admission", day: -12, for: ["study"], title: "Keep your admission letter and fee receipt ready", detail: "Ask the college about hostel rooms and the last date to report." },
  { id: "school-tc", day: -12, for: ["family"], title: "Get transfer certificates for school children", detail: "Ask for report cards and vaccination records too." },
  { id: "jobs-online", day: -10, for: ["search"], title: "Start applying before you travel", detail: "National Career Service is the government's free job site. Its helpline is 1514.", links: [
    link("National Career Service", "https://www.ncs.gov.in/"),
    (city) => ({ label: "Naukri: jobs in {city}",  url: `https://www.naukri.com/jobs-in-${slug(city.name)}` }),
    link("Apna", "https://www.apna.co/"),
  ] },
  { id: "first-stay", day: -7, title: "Book a place for the first few nights", detail: "Pick one near work or college. Look for a long-term room once you are there.", links: [maps("PG and hostels")] },
  { id: "cash", day: -5, title: "Keep money aside for the first month", detail: "Plan for travel, food, rent and a deposit. Ask how many months of deposit people take in your new city." },
  { id: "health-records", day: -4, title: "Pack your medicines and prescriptions", detail: "Carry enough for two weeks." },
  { id: "travel", day: -3, title: "Save your ticket and share your travel plan", detail: "Send your arrival time and address to someone at home." },
  { id: "arrive", day: 0, title: "Reach your new city", detail: "Save 112 on your phone. It is the emergency number everywhere in India." },
  { id: "find-room", day: 3, title: "Visit rooms before you pay", detail: "See the room, water and toilet yourself. Never pay a deposit for a place you have only seen in photos.", links: [maps("rooms for rent")] },
  { id: "transport", day: 3, title: "Learn your daily route and get a travel card", detail: "Try the route once at rush hour before your first day.", links: [maps("bus and metro stations")] },
  { id: "clinic", day: 5, title: "Find a clinic and a chemist near you", detail: "Government hospitals are the cheapest. Jan Aushadhi shops sell low-cost generic medicines.", links: [maps("government hospital"), maps("Jan Aushadhi Kendra")] },
  { id: "agreement", day: 7, title: "Sign a written rent agreement", detail: "Read the notice period and how the deposit comes back. Take photos of the room on day one. You may need the agreement as address proof." },
  { id: "ration", day: 7, title: "Use your ration card at a nearby shop", detail: "The same card works in every state. No new card is needed.", links: [maps("ration shop")], to: "/schemes?show=onorc" },
  { id: "join-work", day: 7, for: ["job"], title: "Give HR your PF, Aadhaar and bank details", detail: "If this is your first PF job, ask about the first-job payment of up to ₹15,000.", to: "/schemes?show=pmvbry" },
  { id: "walk-in", day: 7, for: ["search"], title: "Visit the local employment exchange or career centre", detail: "Carry copies of your documents and a one-page resume.", links: [maps("employment exchange")] },
  { id: "college-report", day: 5, for: ["study"], title: "Report to college and get your ID card", detail: "The ID card gets you student travel passes and library access." },
  { id: "school", day: 10, for: ["family"], title: "Visit schools near your new home", detail: "Government schools take children all year. Carry the transfer certificate if you have it.", links: [maps("government schools")] },
  { id: "police", day: 14, title: "Ask your landlord about police verification", detail: "Many cities ask landlords to register tenants with the police. Ask for a copy of the form." },
  { id: "bank", day: 14, title: "Update your bank, or open an account", detail: "You can keep your old account and change the address. No account? Jan Dhan accounts need no minimum balance.", links: [maps("bank branches")] },
  { id: "gas", day: 18, title: "Sort out your cooking gas", detail: "Ask your current gas company to transfer the connection, or ask a nearby dealer about a small cylinder.", links: [maps("LPG gas agency")] },
  { id: "aadhaar-address", day: 25, title: "Update the address on your Aadhaar", detail: "You can do it online. If the rent agreement is not accepted, a family member at the same address can approve it.", links: [link("Aadhaar website", "https://uidai.gov.in/en/enrolment-and-update")] },
  { id: "budget", day: 30, title: "Look at what the first month cost", detail: "Rent, food, travel and money sent home. Set a monthly amount to save." },
  { id: "insurance", day: 35, title: "Turn on low-cost insurance at your bank", detail: "₹20 a year for accident cover and ₹436 a year for life cover.", to: "/schemes?show=pmsby" },
  { id: "voter", day: 45, title: "Move your vote to the new address", detail: "Fill Form 8 online if you plan to stay.", links: [link("Voter portal", "https://voters.eci.gov.in/")] },
  { id: "skills", day: 60, for: ["search", "job"], title: "Pick one skill to learn", detail: "Look for free courses near you.", links: [link("Skill India Digital", "https://www.skillindiadigital.gov.in/")] },
  { id: "deposit-check", day: 80, title: "Decide if you want to stay in this room", detail: "Check your notice period before you tell the landlord." },
];

export const HELPLINES = [
  { number: "112", label: "Any emergency" },
  { number: "108", label: "Ambulance" },
  { number: "181", label: "Women's helpline" },
  { number: "1930", label: "Online money fraud" },
  { number: "14555", label: "Ayushman Bharat" },
  { number: "1514", label: "National Career Service" },
];
