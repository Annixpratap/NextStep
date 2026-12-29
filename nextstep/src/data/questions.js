// The questions behind the scheme checker.
// An answer of "unsure" or no answer means "we do not know", never "no".

const YES_NO = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];
const YES_NO_UNSURE = [...YES_NO, { value: "unsure", label: "Not sure" }];

export const QUESTION_GROUPS = [
  {
    title: "You",
    questions: [
      { id: "age", type: "number", label: "How old are you?", min: 10, max: 110, unit: "years" },
      {
        id: "study",
        type: "choice",
        label: "Where are you with studies?",
        options: [
          { value: "none", label: "Not studying" },
          { value: "first", label: "Joining or in first year of college" },
          { value: "middle", label: "In college, not first or final year" },
          { value: "final", label: "Final year of college" },
          { value: "recent", label: "Finished a degree or diploma in the last 5 years" },
        ],
      },
      {
        id: "topMarks",
        type: "choice",
        label: "Were you in the top 20% of your board in Class 12?",
        options: YES_NO_UNSURE,
        showIf: (a) => a.study === "first",
      },
    ],
  },
  {
    title: "Your work",
    questions: [
      {
        id: "work",
        type: "choice",
        label: "What do you do for work right now?",
        options: [
          { value: "job", label: "Salaried job" },
          { value: "informal", label: "Daily wage, domestic, construction, driving or delivery work" },
          { value: "vendor", label: "Street vendor" },
          { value: "artisan", label: "Traditional craft or trade, with my own tools" },
          { value: "business", label: "My own small business" },
          { value: "none", label: "Not working or looking for work" },
        ],
      },
      {
        id: "pf",
        type: "choice",
        label: "Have you ever had a PF (EPF) account through a job?",
        help: "If PF is cut from your salary, you have one. Your payslip shows it.",
        options: [
          { value: "never", label: "Never" },
          { value: "first", label: "Yes, in my first PF job, joined on or after 1 August 2025" },
          { value: "current", label: "Yes, from an older job or not my first" },
          { value: "past", label: "Had it before, not now" },
        ],
      },
      {
        id: "monthlyIncome",
        type: "choice",
        label: "What do you earn in a month?",
        options: [
          { value: "0-15000", label: "₹15,000 or less" },
          { value: "15001-100000", label: "₹15,001 to ₹1 lakh" },
          { value: "100001+", label: "More than ₹1 lakh" },
        ],
      },
      { id: "taxpayer", type: "choice", label: "Do you pay income tax?", options: YES_NO },
    ],
  },
  {
    title: "Your family and home",
    questions: [
      {
        id: "familyIncome",
        type: "choice",
        label: "What does your whole family earn in a year?",
        options: [
          { value: "300000", label: "Up to ₹3 lakh" },
          { value: "450000", label: "₹3 to 4.5 lakh" },
          { value: "600000", label: "₹4.5 to 6 lakh" },
          { value: "800000", label: "₹6 to 8 lakh" },
          { value: "900000", label: "₹8 to 9 lakh" },
          { value: "1200000", label: "₹9 to 12 lakh" },
          { value: "above", label: "More than ₹12 lakh" },
        ],
      },
      {
        id: "govtJob",
        type: "choice",
        label: "Does anyone in your family have a permanent government job?",
        help: "Family here means you, your parents, your husband or wife, and your children.",
        options: YES_NO,
      },
      {
        id: "ownsHouse",
        type: "choice",
        label: "Does your family own a pucca (permanent) house anywhere in India?",
        options: YES_NO,
      },
      {
        id: "rationCard",
        type: "choice",
        label: "Are you on a ration card that gets free or low-price grain?",
        options: YES_NO_UNSURE,
      },
      { id: "bankAccount", type: "choice", label: "Do you have a bank or post office savings account?", options: YES_NO },
    ],
  },
];

export const QUESTIONS = QUESTION_GROUPS.flatMap((group) => group.questions);

export function visibleQuestions(answers) {
  return QUESTIONS.filter((q) => !q.showIf || q.showIf(answers));
}

// Keep only answers the current questions allow. Protects against old or edited saved data.
export function cleanAnswers(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const clean = {};
  for (const q of QUESTIONS) {
    if (q.showIf && !q.showIf(clean)) continue;
    const value = source[q.id];
    if (q.type === "number") {
      const n = typeof value === "number" ? value : value ? Number(value) : NaN;
      if (Number.isInteger(n) && n >= q.min && n <= q.max) clean[q.id] = n;
    } else if (q.options.some((o) => o.value === value)) {
      clean[q.id] = value;
    }
  }
  return clean;
}
