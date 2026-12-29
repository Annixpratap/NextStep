// Government schemes and the rules we check.
//
// To update a scheme: read the official source, fix the rule, then change `checked`.
// Each rule returns { ok, text }:
//   ok true  = the answer fits      ok false = the answer rules the scheme out
//   ok null  = we cannot tell yet   text     = the reason shown to the person
// Rules only cover what we ask. Anything else goes in `alsoCheck`.

const CHECKED = "2026-12-30";
const pib = (id) => `https://www.pib.gov.in/PressReleasePage.aspx?PRID=${id}`;

// Text with a changing part uses {name}, filled from `vars`, so it can be translated.
const yes = (text, vars) => ({ ok: true, text, vars });
const no = (text, vars) => ({ ok: false, text, vars });
const ask = (text, vars) => ({ ok: null, text, vars });

const ageBetween = (min, max) => (a) => {
  if (a.age == null) return ask("Add your age");
  return a.age >= min && a.age <= max
    ? yes("You are between {min} and {max}", { min, max })
    : no("It is for people aged {min} to {max}", { min, max });
};

const ageFrom = (min) => (a) => {
  if (a.age == null) return ask("Add your age");
  return a.age >= min ? yes("You are {min} or older", { min }) : no("You need to be {min} or older", { min });
};

const hasBank = (a) => {
  if (a.bankAccount === "yes") return yes("You have a savings account");
  if (a.bankAccount === "no") return ask("Open a savings account first");
  return ask("Tell us if you have a savings account");
};

const notTaxpayer = (a) => {
  if (!a.taxpayer) return ask("Tell us if you pay income tax");
  return a.taxpayer === "no" ? yes("You do not pay income tax") : no("It is not for income tax payers");
};

const noGovtJob = (a) => {
  if (!a.govtJob) return ask("Tell us if anyone in your family has a government job");
  return a.govtJob === "no"
    ? yes("No one in your family has a permanent government job")
    : no("It is not open when a family member has a permanent government job");
};

const familyIncomeUpTo = (limit) => (a) => {
  if (!a.familyIncome) return ask("Add your family's yearly income");
  return a.familyIncome !== "above" && Number(a.familyIncome) <= limit
    ? yes("Your family earns ₹{n} lakh a year or less", { n: limit / 100000 })
    : no("It is for families earning up to ₹{n} lakh a year", { n: limit / 100000 });
};

const UNORGANISED = ["informal", "vendor", "artisan", "business"];
const unorganisedWorker = (a) => {
  if (!a.work) return ask("Tell us about your work");
  if (UNORGANISED.includes(a.work)) return yes("You work outside a regular salaried job");
  if (a.work === "job") return ask("Salaried jobs count only when there is no PF or ESIC");
  return no("It is for people who are working in the unorganised sector");
};

const notInPf = (a) => {
  if (!a.pf) return ask("Tell us if you have a PF account");
  if (a.pf === "never") return yes("You do not have a PF account");
  if (a.pf === "past") return ask("Your old PF account may still count. Check before you apply");
  return no("It is not for people with a PF account");
};

const inWork = (kinds, good, bad) => (a) => {
  if (!a.work) return ask("Tell us about your work");
  return kinds.includes(a.work) ? yes(good) : no(bad);
};

export const PMVBRY_LAST_JOINING = "2027-07-31";

export const TOPICS = {
  work: "Work and training",
  money: "Savings and pension",
  insurance: "Insurance and health",
  study: "Study",
  home: "Home and food",
};

export const SCHEMES = [
  {
    id: "pmvbry",
    topic: "work",
    name: "PM Viksit Bharat Rozgar Yojana",
    short: "Up to ₹15,000 for your first job with PF",
    about:
      "One month's PF wage, up to ₹15,000, paid in two parts. The first part comes after 6 months in the job. The second comes after 12 months and a short money-skills course.",
    rules: [
      (a, today) => {
        if (!a.pf) return ask("Tell us if you have a PF account");
        if (a.pf === "first") return yes("This is your first PF job and you joined on or after 1 August 2025");
        if (a.pf !== "never") return no("It is only for a first PF job that began on or after 1 August 2025");
        return today <= PMVBRY_LAST_JOINING
          ? ask("You have never had PF. It can fit if you join your first PF job by 31 July 2027")
          : no("It covered jobs joined by 31 July 2027");
      },
      (a) => {
        if (!a.monthlyIncome) return ask("Add your monthly income");
        if (a.monthlyIncome !== "100001+") return yes("Your pay is ₹1 lakh a month or less");
        return a.pf === "never"
          ? ask("Your pay in the new job must be ₹1 lakh a month or less")
          : no("It is for jobs paying up to ₹1 lakh a month");
      },
    ],
    alsoCheck: [
      "Your employer has to file your PF details. Ask HR if they are part of the scheme.",
      "Your bank account should be linked to Aadhaar.",
    ],
    bring: ["Aadhaar", "UAN made with face check in the UMANG app", "Bank account linked to Aadhaar"],
    how: "There is no form for you to fill. Get your UAN, then make sure your employer files your PF every month.",
    link: { label: "Scheme website", url: "https://pmvbry.epfindia.gov.in/" },
    source: { label: "Official FAQ", url: "https://pmvbry.epfindia.gov.in/faq" },
    checked: CHECKED,
  },
  {
    id: "eshram",
    topic: "work",
    name: "e-Shram card",
    short: "Free national ID for unorganised workers",
    about:
      "A free registration that gives you a worker number (UAN) and links you to other schemes. It works in every state, so do it before or after you move.",
    rules: [
      (a) => {
        if (a.age == null) return ask("Add your age");
        if (a.age < 16) return no("You need to be {min} or older", { min: 16 });
        return a.age <= 59 ? yes("You are between {min} and {max}", { min: 16, max: 59 }) : ask("Government pages differ on ages above 59. Check on the portal");
      },
      unorganisedWorker,
      notInPf,
      notTaxpayer,
    ],
    alsoCheck: ["You should not be a member of ESIC or a government employee."],
    bring: ["Aadhaar", "Mobile number linked to Aadhaar", "Bank account details"],
    how: "Register yourself on the portal, or visit a Common Service Centre (CSC). It is free.",
    link: { label: "Register on e-Shram", url: "https://eshram.gov.in/" },
    source: { label: "Official FAQ", url: "https://eshram.gov.in/faqs" },
    checked: CHECKED,
  },
  {
    id: "pmis",
    topic: "work",
    name: "PM Internship Scheme",
    short: "Paid internship, at least ₹9,000 a month",
    about: "Internships with large companies, with monthly support of at least ₹9,000. Applications open in rounds.",
    rules: [
      ageBetween(18, 25),
      (a) => {
        if (!a.work) return ask("Tell us about your work");
        return a.work === "job" ? no("It is not for people in a full-time job") : yes("You are not in a full-time salaried job");
      },
      (a) => {
        if (!a.study) return ask("Tell us about your studies");
        if (a.study === "final") return yes("Final-year students can apply with a no-objection letter from college");
        if (a.study === "first" || a.study === "middle")
          return ask("Full-time students can apply only in the final year. Online and distance students can apply");
        return yes("You are not in full-time study");
      },
      familyIncomeUpTo(1200000),
      noGovtJob,
    ],
    alsoCheck: [
      "No single family member should earn more than ₹12 lakh a year.",
      "Graduates of IITs, IIMs, NLUs and some other institutes cannot apply. Nor can people with an MBA, CA, MBBS or PhD.",
      "You cannot apply if you have finished a NATS or NAPS apprenticeship.",
    ],
    bring: ["Aadhaar", "Education certificates", "Bank account linked to Aadhaar"],
    how: "Make a profile on the portal, then apply when a round is open.",
    link: { label: "PM Internship portal", url: "https://pminternship.mca.gov.in/" },
    source: { label: "Press note, April 2026", url: pib(2254498) },
    checked: CHECKED,
  },
  {
    id: "nats",
    topic: "work",
    name: "Apprenticeship (NATS)",
    short: "6 to 12 months of paid training at a company",
    about: "Apprenticeships for people who recently finished a degree or diploma. You are paid a monthly stipend while you train.",
    rules: [
      (a) => {
        if (!a.study) return ask("Tell us about your studies");
        if (a.study === "recent") return yes("You finished a degree or diploma in the last 5 years");
        return a.study === "final" ? ask("You can apply once you pass your final year") : no("It is for recent degree and diploma holders");
      },
    ],
    alsoCheck: ["Read the stipend, age and work experience rules on the portal before you apply."],
    bring: ["Aadhaar", "Degree or diploma certificate", "Bank account linked to Aadhaar"],
    how: "Register as a student on the portal and apply to companies in your new city.",
    link: { label: "NATS portal", url: "https://nats.education.gov.in/" },
    source: { label: "Official portal", url: "https://nats.education.gov.in/" },
    checked: CHECKED,
  },
  {
    id: "pmkvy",
    topic: "work",
    name: "Skill training (PMKVY 4.0)",
    short: "Free short courses and skill certificates",
    about:
      "Short courses for new skills. If you already know the work, you can get your existing skill tested and certified.",
    rules: [
      (a) => {
        if (a.age == null) return ask("Add your age");
        if (a.age >= 15 && a.age <= 45) return yes("You are between {min} and {max}", { min: 15, max: 45 });
        return a.age > 45 && a.age <= 59
          ? yes("Up to age 59, you can get skills you already have certified")
          : no("Courses are for ages 15 to 45, and skill certificates for ages 18 to 59");
      },
    ],
    alsoCheck: ["Courses depend on your city and change often. Check that the centre is listed on the portal."],
    bring: ["Aadhaar", "Bank account details", "Education certificates, if you have them"],
    how: "Search for a course near your new city on Skill India Digital.",
    link: { label: "Skill India Digital", url: "https://www.skillindiadigital.gov.in/" },
    source: { label: "Skill ministry website", url: "https://www.msde.gov.in/" },
    checked: CHECKED,
  },
  {
    id: "svanidhi",
    topic: "work",
    name: "PM SVANidhi",
    short: "Loans of ₹15,000 to ₹50,000 for street vendors",
    about:
      "A first loan of ₹15,000 with nothing to pledge. Repay it on time and you can get ₹25,000, then ₹50,000.",
    rules: [inWork(["vendor"], "You are a street vendor", "It is for street vendors")],
    alsoCheck: ["You need a vending certificate, or a letter of recommendation from the city office (ULB)."],
    bring: ["Aadhaar", "Vending certificate or letter of recommendation", "Bank account details"],
    how: "Ask at your new city's municipal office. They can help with the letter and the application.",
    link: { label: "Scheme details", url: "https://www.myscheme.gov.in/schemes/pm-svanidhi" },
    source: { label: "Official FAQ, May 2026", url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/may/doc2026530879701.pdf" },
    checked: CHECKED,
  },
  {
    id: "vishwakarma",
    topic: "work",
    name: "PM Vishwakarma",
    short: "Training, tools and loans for craftspeople",
    about:
      "For 18 traditional trades, such as carpenter, tailor, barber, potter, mason and cobbler. You get an ID, training with a stipend, help to buy tools, and loans of ₹1 lakh and then ₹2 lakh.",
    rules: [
      ageFrom(18),
      inWork(["artisan"], "You work in a traditional trade with your own tools", "It is for people in one of 18 traditional trades"),
      noGovtJob,
    ],
    alsoCheck: [
      "Only one person per family can join.",
      "You should not have taken a similar government business loan in the last 5 years.",
      "Your trade must be one of the 18 on the list.",
    ],
    bring: ["Aadhaar", "Mobile number", "Bank details", "Ration card"],
    how: "Register at a Common Service Centre (CSC). They do the Aadhaar check for you.",
    link: { label: "PM Vishwakarma portal", url: "https://pmvishwakarma.gov.in/" },
    source: { label: "Official portal", url: "https://pmvishwakarma.gov.in/" },
    checked: CHECKED,
  },
  {
    id: "mudra",
    topic: "work",
    name: "Mudra loan",
    short: "Business loans up to ₹10 lakh",
    about:
      "Loans for small businesses outside farming. Shishu is up to ₹50,000, Kishor up to ₹5 lakh and Tarun up to ₹10 lakh. You can get up to ₹20 lakh after repaying a Tarun loan.",
    rules: [
      ageFrom(18),
      inWork(["business", "vendor", "artisan"], "You run your own work or business", "It is for people who run or are starting a small business"),
    ],
    alsoCheck: ["The bank decides. There are no agents, so do not pay anyone for a Mudra loan."],
    bring: ["ID and address proof", "Business details or plan", "Recent bank statements"],
    how: "Apply at a bank branch, or online through JanSamarth.",
    link: { label: "Apply on JanSamarth", url: "https://www.jansamarth.in/" },
    source: { label: "Official Mudra website", url: "https://www.mudra.org.in/" },
    checked: CHECKED,
  },
  {
    id: "jandhan",
    topic: "money",
    name: "Jan Dhan account",
    short: "Bank account with no minimum balance",
    about: "A basic savings account with a free RuPay card. You never pay a fine for a low balance.",
    rules: [
      (a) => {
        if (!a.bankAccount) return ask("Tell us if you have a savings account");
        return a.bankAccount === "no" ? yes("You do not have a savings account yet") : no("You already have a savings account");
      },
    ],
    alsoCheck: ["The RuPay card has accident cover, but the card has to be in use. Ask the bank."],
    bring: ["Aadhaar", "Photo", "Mobile number"],
    how: "Ask for a Jan Dhan account at any bank branch or bank agent (Bank Mitra).",
    link: { label: "Jan Dhan website", url: "https://pmjdy.gov.in/" },
    source: { label: "Official scheme page", url: "https://pmjdy.gov.in/scheme" },
    checked: CHECKED,
  },
  {
    id: "apy",
    topic: "money",
    name: "Atal Pension Yojana",
    short: "₹1,000 to ₹5,000 a month after 60",
    about: "Pay a small amount every month and get a fixed pension after 60. The amount depends on your age and the pension you pick.",
    rules: [ageBetween(18, 40), hasBank, notTaxpayer],
    alsoCheck: ["The payment is cut from your account, so keep enough balance."],
    bring: ["Aadhaar", "Savings account", "Mobile number"],
    how: "Ask your bank or post office, or look for it in your bank's app.",
    link: { label: "Pension regulator website", url: "https://www.pfrda.org.in/" },
    source: { label: "Press note, May 2026", url: pib(2259251) },
    checked: CHECKED,
  },
  {
    id: "pmsym",
    topic: "money",
    name: "PM Shram Yogi Maandhan",
    short: "At least ₹3,000 a month after 60",
    about: "A pension for unorganised workers. The government puts in the same amount as you every month.",
    rules: [
      ageBetween(18, 40),
      unorganisedWorker,
      (a) => {
        if (!a.monthlyIncome) return ask("Add your monthly income");
        return a.monthlyIncome === "0-15000" ? yes("You earn ₹15,000 a month or less") : no("It is for people earning up to ₹15,000 a month");
      },
      notInPf,
      notTaxpayer,
    ],
    alsoCheck: ["You should not be a member of NPS or ESIC."],
    bring: ["Aadhaar", "Savings or Jan Dhan account", "Mobile number"],
    how: "Join on the Maandhan portal or at a Common Service Centre (CSC).",
    link: { label: "Maandhan portal", url: "https://maandhan.in/" },
    source: { label: "Labour ministry page", url: "https://labour.gov.in/pm-sym" },
    checked: CHECKED,
  },
  {
    id: "pmsby",
    topic: "insurance",
    name: "PM Suraksha Bima Yojana",
    short: "₹2 lakh accident cover for ₹20 a year",
    about: "Pays up to ₹2 lakh for death or disability from an accident. It is renewed every year from 1 June to 31 May.",
    rules: [ageBetween(18, 70), hasBank],
    alsoCheck: ["You can join through one bank account only."],
    bring: ["Savings account", "Aadhaar"],
    how: "Turn it on in your bank's app, or ask at the branch or post office.",
    link: { label: "Jan Suraksha website", url: "https://www.jansuraksha.gov.in/" },
    source: { label: "Press note, May 2026", url: pib(2259251) },
    checked: CHECKED,
  },
  {
    id: "pmjjby",
    topic: "insurance",
    name: "PM Jeevan Jyoti Bima Yojana",
    short: "₹2 lakh life cover for ₹436 a year",
    about: "Pays ₹2 lakh to your family if you die for any reason. It is renewed every year from 1 June to 31 May.",
    rules: [ageBetween(18, 50), hasBank],
    alsoCheck: ["You can join through one bank account only.", "Ask your bank about the waiting period for new members."],
    bring: ["Savings account", "Aadhaar", "Name of the person who should get the money"],
    how: "Turn it on in your bank's app, or ask at the branch or post office.",
    link: { label: "Jan Suraksha website", url: "https://www.jansuraksha.gov.in/" },
    source: { label: "Press note, May 2026", url: pib(2259251) },
    checked: CHECKED,
  },
  {
    id: "pmjay",
    topic: "insurance",
    name: "Ayushman Bharat (PM-JAY)",
    short: "Hospital treatment up to ₹5 lakh a year",
    about:
      "Free treatment at listed hospitals, up to ₹5 lakh a year for a family. The card works in every state, so it still helps after you move.",
    rules: [
      (a) => {
        if (a.age != null && a.age >= 70) return yes("Everyone aged 70 or older is covered, at any income");
        return ask("Under 70, it depends on a government list. Search for your name on the portal");
      },
    ],
    alsoCheck: ["Some states cover more families under their own scheme. Ask at the hospital's Ayushman desk."],
    bring: ["Aadhaar", "Ration card or family ID", "Mobile number"],
    how: "Check your name on the portal or call 14555, then make your card before you need it.",
    link: { label: "Check your name", url: "https://beneficiary.nha.gov.in/" },
    source: { label: "Press note, July 2026", url: pib(2290627) },
    checked: CHECKED,
  },
  {
    id: "vidyalaxmi",
    topic: "study",
    name: "PM Vidyalaxmi education loan",
    short: "Education loan with nothing to pledge",
    about:
      "Loans for students who got into a listed good college on merit. No guarantor is needed. Families earning up to ₹8 lakh a year also get 3% off the interest rate on loans up to ₹10 lakh, during the course and for one year after.",
    rules: [
      (a) => {
        if (!a.study) return ask("Tell us about your studies");
        if (a.study === "first") return yes("You are joining or have just joined college");
        return a.study === "middle" || a.study === "final"
          ? ask("You are already in college. Ask your bank if you can still apply")
          : no("It is for students joining college");
      },
    ],
    alsoCheck: [
      "Your college must be on the scheme's list.",
      "Management quota and similar seats do not count.",
      "The interest discount is not for students who already get another scholarship or interest help.",
    ],
    bring: ["Admission letter", "Fee details", "Income certificate", "Aadhaar and PAN"],
    how: "Apply on the portal. It sends one form to the bank you choose.",
    link: { label: "PM Vidyalaxmi portal", url: "https://pmvidyalaxmi.co.in/" },
    source: { label: "Education ministry website", url: "https://www.education.gov.in/" },
    checked: CHECKED,
  },
  {
    id: "csss",
    topic: "study",
    name: "PM-USP college scholarship",
    short: "₹12,000 a year for top Class 12 students",
    about: "₹12,000 a year in the first three years of college, and ₹20,000 a year for a master's degree.",
    rules: [
      (a) => {
        if (!a.study) return ask("Tell us about your studies");
        return a.study === "first" ? yes("You are joining or in first year of college") : no("New applications are for first-year students");
      },
      (a) => {
        if (!a.topMarks || a.topMarks === "unsure") return ask("Check if you were in the top 20% of your board");
        return a.topMarks === "yes" ? yes("You were in the top 20% of your board") : no("It is for the top 20% of each board");
      },
      familyIncomeUpTo(450000),
    ],
    alsoCheck: [
      "It must be a regular course, and you cannot hold another scholarship.",
      "Forms open once a year, usually from June. The 2026-27 form listed 31 October 2026 as its last date.",
    ],
    bring: ["Class 12 marksheet", "Income certificate", "Aadhaar", "Bank account in your name"],
    how: "Apply on the National Scholarship Portal when the yearly form opens.",
    link: { label: "National Scholarship Portal", url: "https://scholarships.gov.in/" },
    source: { label: "National Scholarship Portal", url: "https://scholarships.gov.in/" },
    checked: CHECKED,
  },
  {
    id: "onorc",
    topic: "home",
    name: "One Nation One Ration Card",
    short: "Use your home ration card in the new city",
    about:
      "Collect your monthly grain at any ration shop in India. Your family back home can still collect its share. You do not need a new card.",
    rules: [
      (a) => {
        if (a.rationCard === "yes") return yes("You are on a ration card that gets grain");
        return a.rationCard === "no" ? no("You need to be on a ration card first") : ask("Find out if your name is on a ration card");
      },
    ],
    alsoCheck: ["Your Aadhaar must be linked to the ration card. The Mera Ration app shows if it is."],
    bring: ["Ration card number or Aadhaar number", "Your fingerprint or eye scan at the shop"],
    how: "Find a nearby shop in the Mera Ration app and go with your card or Aadhaar number.",
    link: { label: "Food security portal", url: "https://nfsa.gov.in/" },
    source: { label: "Press note, November 2026", url: pib(2335306) },
    checked: CHECKED,
  },
  {
    id: "pmay",
    topic: "home",
    name: "PM Awas Yojana, Urban 2.0",
    short: "Help to buy, build or rent a home in a city",
    about:
      "Up to ₹1.80 lakh off the interest on a home loan, or help to build or buy a low-cost house. It also has low-rent housing for workers who move to cities.",
    rules: [
      (a) => {
        if (!a.ownsHouse) return ask("Tell us if your family owns a pucca house");
        return a.ownsHouse === "no" ? yes("Your family does not own a pucca house") : no("It is for families with no pucca house anywhere in India");
      },
      familyIncomeUpTo(900000),
    ],
    alsoCheck: [
      "Your family should not have used a government housing scheme in the last 20 years.",
      "Low-rent housing is for families earning up to ₹6 lakh a year, and only where the city has built it.",
      "The home loan help is for loans up to ₹25 lakh on houses up to ₹35 lakh.",
    ],
    bring: ["Aadhaar of all family members", "Income proof", "Bank account linked to Aadhaar"],
    how: "Check and apply on the portal, or ask at the city municipal office.",
    link: { label: "PMAY Urban portal", url: "https://pmaymis.gov.in/" },
    source: { label: "Official FAQ", url: "https://pmaymis.gov.in/PMAYMIS2_2024/faq.html" },
    checked: CHECKED,
  },
];
