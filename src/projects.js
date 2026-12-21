// The projects in case study order: the case studies list and each case page's Next link follow it.
// card: the short text on home and the list. status: the pills, [text, "live" or "soon"].
// hue: the page's tint, --f0 to --f3. shot and alt: its picture on the list and in the Next link.
export const projects = [
  { slug: "helpdesk", title: "Custom Helpdesk Portal", hue: 1, shot: "helpdesk-dashboard", alt: "Helpdesk dashboard with open tickets and where work is stuck",
    status: [["Live", "live"]],
    card: "Turns support emails into tickets. A team of 40 uses it instead of calls and inboxes." },
  { slug: "support-take-off", title: "Support Take-off", hue: 2, shot: "take-off-mark-the-sides", alt: "Support Take-off measuring a drawing",
    status: [["Live", "live"]],
    card: "Reads engineering drawings and writes the Excel report. It cut the engineer's manual work by 70%." },
  { slug: "medhrix", title: "Medhrix", hue: 3, shot: "medhrix-hero", alt: "Medhrix landing page with a 3D house",
    status: [["Live", "live"]],
    card: "The launch site for an architecture software startup. A 3D house builds itself as you scroll." },
  { slug: "it-service-desk", title: "IT Service Desk", hue: 0, shot: "service-desk-portal", alt: "Employee portal asking what they need from IT",
    status: [["In progress", "soon"]],
    card: "One place for IT requests from 5 companies. It will replace a paid tool and Excel records." },
  { slug: "vivahspot", title: "Vivah Spot", hue: 2, shot: "vivahspot-app", alt: "Three Vivah Spot phone screens",
    status: [["Website live", "live"], ["App coming soon", "soon"]],
    card: "A wedding planner for families. Vendors will get the date and guest count in the first message." },
];
