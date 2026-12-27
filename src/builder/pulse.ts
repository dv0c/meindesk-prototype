import { node, type Block } from "./model"
import {
  columns,
  answers,
  composition,
  label,
  heading,
  copy,
  link,
  stack,
  grid,
  page,
  faq,
  motion,
  type SiteDesign,
} from "./siteBlocks"

const surface = {
  background: "#18182e",
  color: "#f8f6ff",
  border: "1px solid #393952",
  borderRadius: "22px",
  padding: "clamp(20px,3cqw,42px)",
}
const center = { alignItems: "center", textAlign: "center", padding: "6% 5%" }
const cta = (text = "Book a demo", path = "/demo") => {
  const b = link(text + "   →", path, { borderRadius: "12px", fontWeight: "600" })
  b.p.hover = "Lift"
  return b
}
const top = (eyebrow: string, title: string, text: string, actions: Block[] = []) =>
  stack(
    "Hero",
    [
      label(eyebrow),
      motion(
        heading(title, "1", {
          fontSize: "clamp(42px,7cqw,120px)",
          fontWeight: "600",
          letterSpacing: "-0.065em",
        }),
        "Focus",
      ),
      motion(copy(text), "Rise", 110),
      ...actions,
    ],
    {
      ...center,
      background: "radial-gradient(ellipse at bottom, #393077, #0b0b19 72%)",
      color: "#fff",
    },
  )
function chart() {
  const bars = [24, 36, 28, 44, 55, 33, 66, 74, 45, 63, 77, 66, 91, 82, 100, 92]
  return stack(
    "Analytics preview",
    [
      label("●   LIVE BOARD      /      Launch operations"),
      grid(
        "Metrics",
        [
          stack("Completed", [
            label("Tasks shipped"),
            heading("1,284"),
            node("Text", { text: "↑ 24% this cycle" }, { color: "#67f7cd" }),
          ]),
          stack(
            "Velocity",
            bars.map((h, i) =>
              motion(
                node(
                  "Stack",
                  {},
                  {
                    height: h + "%",
                    flex: "1",
                    borderRadius: "6px",
                    background: i > 11 ? "#75eed8" : "linear-gradient(#ab9aff,#5941da)",
                  },
                  [],
                  "Week " + (i + 1),
                ),
                "Draw",
                i * 46,
                690,
              ),
            ),
            {
              alignItems: "flex-end",
              flexDirection: "row",
              height: "clamp(130px,15cqw,240px)",
              gap: "1.3%",
            },
          ),
        ],
        "1fr 2fr",
        { padding: "0", alignItems: "center" },
      ),
      node(
        "Text",
        { text: "Design review    ✓     ·     Release notes    ✓     ·     QA handoff    3 open" },
        { fontSize: "14px", borderTop: "1px solid #484863", padding: "18px 0 0" },
      ),
    ],
    {
      ...surface,
      margin: "0 auto",
      width: "88%",
      maxWidth: "1060px",
      boxShadow: "0 24px 80px #775aff33",
    },
  )
}
function cards(rows: string[][]) {
  return grid(
    "Highlights",
    rows.map(([tag, title, text], i) =>
      motion(
        stack(
          title,
          [
            label(tag),
            heading(title, "2", { fontSize: "clamp(25px,2.7cqw,44px)", fontWeight: "600" }),
            copy(text),
          ],
          { ...surface, justifyContent: "flex-start" },
        ),
        "Rise",
        i * 100,
      ),
    ),
    "repeat(3,1fr)",
    { gap: "16px" },
  )
}
const tour = () =>
  cards([
    [
      "01  /  Capture",
      "One inbox",
      "Collect issues from support, design and engineering. Assign an owner before a request reaches the sprint.",
    ],
    [
      "02  /  Route",
      "Smart queues",
      "Send bugs to triage and copy changes to editorial. Flag work that has spent more than two days in review.",
    ],
    [
      "03  /  Report",
      "Friday digest",
      "Share what shipped, what slipped and who needs help. Each update links back to the original task.",
    ],
  ])
const end = () =>
  stack(
    "Get started",
    [
      heading("Bring your next sprint."),
      copy("In 25 minutes we’ll map one real workflow with your team."),
      cta(),
    ],
    center,
  )
const questions = () =>
  stack(
    "FAQ",
    [
      heading("Common questions"),
      faq([
        [
          "Who needs a paid seat?",
          "Only people who edit projects. Guests can read progress reports and leave feedback at no charge.",
        ],
        [
          "Can we import our backlog?",
          "Bring a CSV with title, status and owner columns. The import preview lets you match labels before creating tasks.",
        ],
        [
          "What happens at the end of the trial?",
          "After 14 days the workspace becomes read-only. Export your data or pick a plan to continue editing.",
        ],
      ]),
    ],
    { maxWidth: "940px", margin: "auto", padding: "5%" },
  )
const handoff = () =>
  grid("Sample automation", [
    stack("Rule builder", [
      label("Example workflow   /   01"),
      heading("The review that never goes missing."),
      copy(
        "A release manager tags the final ticket. The design lead sees the proof, and marketing gets the green light as soon as the review closes.",
      ),
      cta("Browse integrations", "/integrations"),
    ]),
    stack(
      "Activity log",
      [
        ...[
          ["09:12   ·   GitHub", "Release candidate merged into main"],
          ["09:13   ·   Pulse", "Design review assigned to Jo"],
          ["10:20   ·   Figma", "Final artwork approved"],
          ["10:21   ·   Slack", "Launch checklist shared in #release"],
        ].map(([time, event], i) =>
          motion(
            stack(event, [label(time), copy(event)], {
              gap: "6px",
              padding: "16px",
              borderRadius: "12px",
              background: "#272743",
            }),
            "Rise",
            110 * i,
          ),
        ),
      ],
      surface,
    ),
  ])
const onboarding = () =>
  columns(
    "Implementation",
    [
      [
        "Day 1",
        "Bring the backlog",
        "Import one project by CSV. Match the title, owner and status columns, then review the first ten rows together.",
      ],
      [
        "Day 2",
        "Test one rule",
        "Route a sample request to a private channel. Check the owner and deadline before enabling the team’s shared inbox.",
      ],
      [
        "Day 7",
        "Review the digest",
        "Compare your first report with the sprint board. Archive old labels and invite the rest of the team.",
      ],
    ],
    { background: "#17162b", color: "#f4f3ff" },
  )
export function pulse(): SiteDesign {
  return {
    theme: {
      ink: "#f4f3ff",
      paper: "#0b0b19",
      accent: "#6741d9",
      heading: "Space Grotesk, sans-serif",
      font: "Space Grotesk, sans-serif",
    },
    home: [
      composition(
        "pulse-deck",
        grid(
          "Workflow simulator",
          [
            stack(
              "Pitch",
              [
                label("●   AUTOMATION STUDIO   /   2.4"),
                motion(
                  heading("Work flows.\nYou focus.", "1", {
                    fontSize: "clamp(52px,6.6cqw,120px)",
                    fontWeight: "700",
                    letterSpacing: "-.075em",
                  }),
                  "Focus",
                ),
                copy(
                  "Let one action start the next. Route requests, collect approvals and tell your team what shipped.",
                ),
                cta("Book a demo"),
                node(
                  "Text",
                  { text: "Or take the product tour  ↗", href: "/product-tour" },
                  { fontSize: "14px" },
                ),
              ],
              { gap: "24px" },
            ),
            composition(
              "automations",
              node(
                "Tabs",
                {},
                {},
                [
                  [
                    "Design",
                    "◈",
                    "Figma",
                    "Frame ready for review",
                    "Assign creative lead",
                    "Send proof to #design",
                  ],
                  [
                    "Engineering",
                    "⑂",
                    "GitHub",
                    "Pull request merged",
                    "Mark ticket complete",
                    "Post in #releases",
                  ],
                  [
                    "Support",
                    "✳",
                    "Slack",
                    "New customer message",
                    "Tag priority accounts",
                    "Notify support lead",
                  ],
                ].map(([team, mark, app, trigger, rule, result]) =>
                  stack(
                    team,
                    [
                      ...[
                        [mark, app, trigger],
                        ["ϟ", "Pulse", rule],
                        ["✓", "Delivery", result],
                      ].map(([icon, name, line], i) =>
                        motion(
                          stack(
                            name,
                            [
                              node(
                                "Text",
                                { text: icon },
                                {
                                  fontSize: "25px",
                                  background: ["#eae2ff", "#c0fff0", "#fff2d6"][i],
                                  color: "#15142c",
                                  width: "46px",
                                  height: "46px",
                                  borderRadius: "13px",
                                  textAlign: "center",
                                  lineHeight: "1.8",
                                },
                              ),
                              stack(
                                "Rule",
                                [
                                  label(name),
                                  node(
                                    "Text",
                                    { text: line },
                                    { fontSize: "clamp(14px,1.36cqw,22px)", fontWeight: "700" },
                                  ),
                                ],
                                { gap: "3px" },
                              ),
                            ],
                            {
                              flexDirection: "row",
                              alignItems: "center",
                              justifyContent: "flex-start",
                              gap: "14px",
                              border: "1px solid #fff",
                              borderRadius: "17px",
                              padding: "16px",
                              background: "#ffffff",
                              color: "#161631",
                              boxShadow: "0 12px 30px #6150a520",
                            },
                          ),
                          "Spring",
                          140 * i,
                          600,
                        ),
                      ),
                    ],
                    { gap: "40px", padding: "8% 0 3%" },
                  ),
                ),
                "Choose a workflow",
              ),
            ),
          ],
          "9fr 11fr",
          {
            background: "#edeaff",
            color: "#17152c",
            padding: "6% 6%",
            gap: "5%",
            alignItems: "center",
          },
        ),
      ),
      grid(
        "Progress",
        [
          stack("Cycle analytics", [
            label("Weekly review"),
            heading("See the week in numbers."),
            copy("Compare throughput against open reviews and act on the queue before Friday."),
          ]),
          chart(),
        ],
        "2fr 3fr",
        { alignItems: "center", gap: "12px" },
      ),
      tour(),
      handoff(),
      onboarding(),
      stack(
        "Plans",
        [heading("Start with three people."), cta("Compare plans", "/pricing")],
        center,
      ),
      questions(),
      end(),
    ],
    pages: [
      page("Platform", "product-tour", [
        top(
          "Product tour",
          "From request to release",
          "Follow a feature request as it moves through your workspace.",
        ),
        tour(),
        chart(),
        stack(
          "Rules",
          [
            heading("Try a workflow"),
            node("Tabs", {}, {}, [
              stack("Triage", [
                copy(
                  "When support adds a priority request, notify the product lead and set a one-day deadline.",
                ),
              ]),
              stack("Approval", [
                copy(
                  "When a design is ready, add the brand lead as reviewer and pause development until approval.",
                ),
              ]),
              stack("Delivery", [
                copy(
                  "When a release ships, attach the changelog and notify every teammate who filed a request.",
                ),
              ]),
            ]),
          ],
          { padding: "7% 8%" },
        ),
        onboarding(),
        end(),
      ]),
      page("Teams", "teams", [
        top(
          "Use cases",
          "Built around handoffs",
          "Give each team its own view of the same launch.",
        ),
        cards([
          [
            "Product",
            "Prioritise",
            "Group requests by customer, link duplicates and weigh impact against delivery time.",
          ],
          [
            "Engineering",
            "Plan",
            "Pull approved work into two-week cycles. Track blocked reviews separately from active work.",
          ],
          [
            "Marketing",
            "Launch",
            "Turn a release milestone into a checklist for copy, creative, email and support.",
          ],
        ]),
        stack(
          "Shared launch",
          [
            heading("A launch in three weeks"),
            copy("Week one · Product agrees scope and assigns reviewers."),
            copy("Week two · Engineering publishes a test build for feedback."),
            copy("Week three · Marketing schedules the announcement once QA signs off."),
            cta("See integrations", "/integrations"),
          ],
          center,
        ),
        handoff(),
        end(),
      ]),
      page("Integrations", "integrations", [
        top(
          "Connected apps",
          "Keep your tools",
          "Connect the places where your team already works.",
        ),
        cards([
          [
            "Slack",
            "Capture a thread",
            "Turn a customer conversation into a tracked issue with a link back to the discussion.",
          ],
          [
            "GitHub",
            "Track a change",
            "Link a pull request to a task. Move it into review when a teammate is requested.",
          ],
          [
            "Figma",
            "Review a frame",
            "Attach the latest design and gather approvals next to the development brief.",
          ],
        ]),
        stack(
          "Setup",
          [
            heading("Connect a workspace"),
            copy(
              "Open Settings → Integrations. Choose an app, select the projects to share and send a test event. Workspace admins can disconnect an app from the same screen.",
            ),
          ],
          center,
        ),
        answers("Connection settings", [
          [
            "Who can connect an app?",
            "Workspace admins approve new connections. Project leads then choose which boards receive events.",
          ],
          [
            "Can we limit notifications?",
            "Choose a channel per project and send only completed tasks, blocked reviews or a daily summary.",
          ],
          [
            "How do we test changes?",
            "Duplicate the rule, pick a test channel and run it against a single sample task before switching it on.",
          ],
        ]),
        end(),
      ]),
      page("Pricing", "pricing", [
        top(
          "Monthly billing",
          "Pick your plan",
          "Prices per editor, per month. Read-only guests are free.",
        ),
        grid(
          "Plans",
          [
            ["Starter", "€0", "3 editors", "2 projects", "7 days of history"],
            ["Team", "€16", "Unlimited projects", "Custom routing rules", "1 year of history"],
            ["Scale", "€39", "Multiple workspaces", "Single sign-on", "Dedicated onboarding"],
          ].map(([plan, price, ...details], i) =>
            motion(
              stack(
                plan,
                [
                  label(plan),
                  heading(price),
                  ...details.map((text) => copy(text)),
                  cta("Discuss " + plan),
                ],
                { ...surface, background: i === 1 ? "#392d74" : surface.background },
              ),
              "Scale",
              i * 120,
            ),
          ),
          "repeat(3,1fr)",
          { gap: "18px" },
        ),
        stack(
          "Plan comparison",
          [
            heading("Compare plans"),
            node("Table", {
              text: "Feature | Starter | Team | Scale\nEditors | 3 | Unlimited | Unlimited\nProjects | 2 | Unlimited | Unlimited\nRouting | Presets | Custom | Cross-team\nHistory | 7 days | 1 year | Unlimited\nSupport | Email | Priority | Dedicated",
            }),
            copy(
              "For eight editors, Team costs €128 per month. Invite clients as free read-only guests.",
            ),
          ],
          { padding: "5%" },
        ),
        questions(),
        end(),
      ]),
      page("Demo", "demo", [
        top(
          "Live walkthrough",
          "Meet a product specialist",
          "Bring one workflow that takes too many meetings. We’ll build it together.",
        ),
        grid("Demo request", [
          stack("Agenda", [
            label("25 minutes   /   Video call"),
            heading("Your agenda"),
            copy("5 min   ·   Map the current process"),
            copy("15 min   ·   Build and test a rule"),
            copy("5 min   ·   Discuss rollout and pricing"),
          ]),
          node(
            "Form",
            {
              text: "Request a demo",
              extra: "Company & team size",
              messageLabel: "What would you like to automate?",
            },
            surface,
          ),
        ]),
        onboarding(),
        questions(),
        stack(
          "Self-guided tour",
          [heading("Prefer to explore first?"), cta("Open the platform tour", "/product-tour")],
          center,
        ),
      ]),
    ],
  }
}
