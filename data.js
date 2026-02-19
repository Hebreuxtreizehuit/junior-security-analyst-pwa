window.DATA = {
  skills: [
    {
      id: "phishing",
      title: "Phishing analysis",
      desc: "Spot phishing indicators, validate links/headers, write a report.",
      lessons: [
        {
          title: "Core indicators",
          body: `
<h4>What to check</h4>
<ul>
  <li>Sender domain mismatch</li>
  <li>Urgency + pressure language</li>
  <li>Suspicious links / URL shorteners</li>
  <li>Unexpected attachment types</li>
</ul>
<div class="callout">Tip: Always verify the real link target before clicking.</div>
`
        },
        {
          title: "Response flow",
          body: `
<h4>Basic response steps</h4>
<ul>
  <li>Do not click; isolate the message</li>
  <li>Collect artifacts: URL, headers, hashes</li>
  <li>Check reputation (safe tools)</li>
  <li>Report & block</li>
</ul>
`
        }
      ]
    },
    {
      id: "logs",
      title: "Log triage",
      desc: "Read logs, identify anomalies, extract IOCs, write a timeline.",
      lessons: [
        { title: "What to look for", body: `<ul><li>Failed logins</li><li>New admin accounts</li><li>Unusual outbound traffic</li></ul>` }
      ]
    },
    {
      id: "wireshark",
      title: "Wireshark basics",
      desc: "Filters, flows, DNS/HTTP basics, spotting suspicious traffic.",
      lessons: [
        { title: "Filters", body: `<ul><li>ip.addr == x.x.x.x</li><li>dns</li><li>http</li></ul>` }
      ]
    },
    {
      id: "virustotal",
      title: "VirusTotal investigation",
      desc: "Use hashes/URLs to check reputation and community flags.",
      lessons: [
        { title: "Workflow", body: `<ol><li>Paste hash/URL</li><li>Review detections</li><li>Check Relations</li><li>Document findings</li></ol>` }
      ]
    },
    {
      id: "rules",
      title: "Detection rules",
      desc: "Write basic detection logic (keywords/IOCs) and document it.",
      lessons: [
        { title: "Rule mindset", body: `<ul><li>Precision vs recall</li><li>Reduce noise</li><li>Test against examples</li></ul>` }
      ]
    },
    {
      id: "reporting",
      title: "Incident reporting",
      desc: "Write clear, structured incident notes for stakeholders.",
      lessons: [
        { title: "Report template", body: `<ul><li>What happened</li><li>Impact</li><li>Evidence</li><li>Actions taken</li><li>Next steps</li></ul>` }
      ]
    },
    {
      id: "automation",
      title: "Basic automation",
      desc: "Use small scripts/checklists to speed up repeat tasks.",
      lessons: [
        { title: "Good automations", body: `<ul><li>IOC extraction</li><li>Checklist templates</li><li>Notes generation</li></ul>` }
      ]
    }
  ],

  roleBullets: [
    "Explain alerts in plain language",
    "Collect evidence and document timelines",
    "Validate phishing safely",
    "Use basic filters in Wireshark",
    "Write short, clear incident reports"
  ],

  labs: [
    { id: "lab-phish", title: "Simulate phishing email analysis", steps: ["Collect sender + subject", "Extract URL", "Assess red flags", "Write a 5-line report"] },
    { id: "lab-vt", title: "Practice VirusTotal investigation", steps: ["Search a URL/hash", "Check detections", "Check relations", "Summarize result"] }
  ],

  quiz: [
    {
      q: "You receive an email asking you to 'verify your account' with an urgent link. What’s your first action?",
      choices: ["Click the link to see where it goes", "Forward to everyone to warn them", "Do not click; collect indicators and report", "Reply asking for confirmation"],
      answer: 2,
      explain: "First step is to avoid interaction, collect artifacts (sender, URL, headers), and report per process."
    },
    {
      q: "In an incident report, what matters most?",
      choices: ["Opinion and guesses", "Evidence, timeline, actions taken, next steps", "Only screenshots", "Only the final conclusion"],
      answer: 1,
      explain: "Stakeholders need a clear timeline, evidence, what you did, and what happens next."
    }
  ],

  askOfflineFallback: [
    { k: ["phishing", "email", "link"], a: "Phishing quick check: sender domain mismatch, urgency language, suspicious URLs, unexpected attachments. Collect indicators, don’t click, and report." },
    { k: ["wireshark", "filter"], a: "Wireshark basics: try 'dns', 'http', or 'ip.addr == x.x.x.x'. Follow streams and look for unusual domains or repeated connections." },
    { k: ["virustotal", "hash", "url"], a: "VirusTotal flow: search URL/hash → check detections → look at relations/community → document results and confidence." }
  ]
};
