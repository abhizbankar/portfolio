// The three projects in folder order. Case study tabs, folder colours (j1 to j3) and Next links all come from this list.
export const projects = [
  { slug: "helpdesk", title: "Inventive Helpdesk", tab: "Helpdesk" },
  { slug: "it-service-desk", title: "IT Service Desk", tab: "IT Desk" },
  { slug: "support-take-off", title: "Support Take-off", tab: "Take-off" },
];

// Helpdesk's real case, shown on both the Automation and the Websites page.
export const helpdeskCase = {
  name: "Emails into tickets",
  who: "From my work: Inventive Helpdesk",
  situation: "Client support arriving as loose emails in one inbox.",
  built: "A platform that turns support emails into tracked tickets.",
  changed: "Clients see only their own tickets, and meetings get booked from inside the ticket.",
  mine: true,
  link: { text: "Read the Helpdesk case study", href: "/case-studies/helpdesk/" },
};
