// The projects in folder order. Case study tabs, folder colours (j1 to j5) and Next links all come from this list.
export const projects = [
  { slug: "helpdesk", title: "Custom Helpdesk Portal", tab: "Helpdesk" },
  { slug: "it-service-desk", title: "IT Service Desk", tab: "IT Desk" },
  { slug: "support-take-off", title: "Support Take-off", tab: "Take-off" },
  { slug: "medhrix", title: "Medhrix", tab: "Medhrix" },
  { slug: "vivahspot", title: "Vivah Spot", tab: "Vivah Spot" },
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
