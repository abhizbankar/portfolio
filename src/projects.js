// The projects in case study order: the case studies list and each case page's Next link follow it.
// card: the short text on home and the list. status: the pills, [text, "live" or "soon"].
// hue: the page's tint, --f0 to --f3. shot and alt: its picture on the list and in the Next link.
export const projects = [
  { slug: "helpdesk", title: "Custom Helpdesk Portal", hue: 1, shot: "helpdesk-dashboard", alt: "Helpdesk dashboard with open tickets and where work is stuck",
    status: [["Live", "live"]],
    card: "Polls support mailboxes every 2 minutes and threads each email into a ticket. A team of 40 now tracks its support here instead of in calls and inboxes." },
  { slug: "support-take-off", title: "Support Take-off", hue: 2, shot: "take-off-mark-the-sides", alt: "Support Take-off measuring a drawing",
    status: [["Live", "live"]],
    card: "Measures pipe supports from the CAD file's own geometry, about 1.5 seconds per drawing, and writes the Excel report. It cut the engineer's manual work by 70%." },
  { slug: "medhrix", title: "Medhrix", hue: 3, shot: "medhrix-hero", alt: "Medhrix landing page with a 3D house",
    status: [["Live", "live"]],
    card: "Medhrix is browser-based BIM software: architects draw the plan in 2D and the 3D building follows. I built its launch site, where a 3D house assembles as you scroll and sign-ups go straight to the team." },
  { slug: "it-service-desk", title: "IT Service Desk", hue: 0, shot: "service-desk-portal", alt: "Employee portal asking what they need from IT",
    status: [["In progress", "soon"]],
    card: "One IT queue for 5 companies, with each company's tickets and devices kept separate. It will replace a basic paid tool and equipment records kept in Excel." },
  { slug: "vivahspot", title: "Vivah Spot", hue: 2, shot: "vivahspot-app", alt: "Three Vivah Spot phone screens",
    status: [["Website live", "live"], ["App coming soon", "soon"]],
    card: "Every enquiry will carry the date, time slot and guest count, so a vendor can quote from the first message. The quote, site visit and agreement will stay in one chat." },
];

// Helpdesk's real case, shown on both the Automation and the Websites page.
export const helpdeskCase = {
  name: "Emails into tickets",
  who: "From my work: Custom Helpdesk Portal",
  situation: "Client support arriving as loose emails in one inbox.",
  built: "A platform that turns support emails into tracked tickets.",
  changed: "Clients see only their own tickets, and meetings get booked from inside the ticket.",
  mine: true,
  link: { text: "Read the Helpdesk case study", href: "/case-studies/helpdesk/" },
};
