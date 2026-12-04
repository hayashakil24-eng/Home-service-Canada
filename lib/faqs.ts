export interface Faq {
  q: string
  a: string
  group: "Booking & payment" | "Pros & safety" | "Accounts" | "For pros"
  home?: boolean
}

/** Every FAQ. `home: true` ones also show on the home page. */
export const FAQS: Faq[] = [
  { group: "Booking & payment", home: true, q: "Why can't I see a pro's phone number right away?", a: "To protect our pros from spam and make every booking count, contact details unlock once you pay a small booking deposit (one hour of the pro's rate). The moment you pay, you see their phone and email and they receive your job offer." },
  { group: "Booking & payment", home: true, q: "What is the booking deposit?", a: "It's one hour of the pro's hourly rate, charged to your saved card. It counts toward your final bill, so it's not an extra fee. If the pro declines or doesn't respond, you get it back in full." },
  { group: "Booking & payment", home: true, q: "Which cards do you accept?", a: "Visa, Mastercard and American Express, including cards issued outside Canada. You link your card once and later bookings are charged automatically. We never store your full card number." },
  { group: "Booking & payment", q: "How is the final price decided?", a: "Pros charge their listed hourly rate. When the job is done, the remaining time is charged to your saved card minus the deposit, and you get a receipt in Billing." },
  { group: "Booking & payment", q: "Can I cancel a booking?", a: "Yes. Cancel more than 24 hours before the start time for a full refund. Later cancellations may keep the deposit to cover the pro's time. See our Refund Policy." },
  { group: "Booking & payment", q: "What is Same-Day Urgent?", a: "For emergencies like a burst pipe or no power. Your request goes to the top of the pro's list for today, for 25% more on the hourly rate." },
  { group: "Pros & safety", home: true, q: "How do you check the pros?", a: "Every pro uploads a government ID and, where required, a trade licence (for example ESA for electricians in Ontario). Our team reviews each document before the pro can take jobs." },
  { group: "Pros & safety", q: "What if something goes wrong?", a: "Open the job in My Jobs and tap Report an issue. Our support team replies within one business day and can hold the payment while we sort it out." },
  { group: "Pros & safety", home: true, q: "Are the reviews real?", a: "Only customers who paid for a job through HomeHelp can leave a review, and only after the job is marked completed." },
  { group: "Accounts", q: "Do I need an account to browse?", a: "No. Anyone can search and view pros. You need a free account to unlock contact details and book." },
  { group: "Accounts", q: "Is my personal information safe?", a: "We only share your name, job details and the area you're in with the pro you book. Your address goes to them after they accept. See our Privacy Policy." },
  { group: "For pros", q: "How much does it cost to join as a pro?", a: "Joining is free. HomeHelp keeps a small service fee from each completed job. You see the exact amount before you accept any offer." },
  { group: "For pros", q: "How do I get paid?", a: "Earnings go to your linked bank account or debit card weekly, every Monday, for jobs completed the week before." },
]
