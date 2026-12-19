// Shared by the static project pages and the Super Clip chat.
const portfolioProjects = [
  {
    "slug": "forge",
    "title": "Forge",
    "mark": "forge/mark.webp",
    "intro": "Run AI agents across projects on a Mac. Pick up any session from your phone.",
    "stack": [
      "Node.js",
      "TypeScript",
      "WebSockets",
      "JSON-RPC",
      "MCP"
    ],
    "technical": "Codex communicates with Forge on the always-on Mac Studio at home over JSON-RPC. WebSockets carry live updates and replies between the phone and the Mac over Tailscale.",
    "question": "How does Super Clip know when to bring me in?",
    "answer": "Forge pins the agent’s question above the other sessions. On a phone, the same session shows Review. Tailscale carries the answer back to the Mac Studio at home.",
    "features": [
      {
        "tag": "Sessions",
        "heading": "See which agents need you",
        "text": "Two agents need answers. Five more are working. Forge pins each question above the active sessions, so you can see what’s holding up the booking form without opening a chat.",
        "image": "forge/sessions-desktop.webp",
        "width": 2844,
        "height": 1842,
        "alt": "The Sessions view groups work in progress and work ready for review."
      },
      {
        "tag": "Work queue",
        "heading": "Who should take this?",
        "text": "Clean Corner has work for people and for code. A booking form change goes to the build queue. Tasks for Avery, Jordan or the client have their own columns on the same board.",
        "image": "forge/work-desktop.webp",
        "width": 2844,
        "height": 1842,
        "alt": "The Work view shows assignments and the next items in the queue."
      },
      {
        "tag": "Dashboard",
        "heading": "A control room for client work",
        "text": "The sidebar keeps running builds in view while you check the sales pipeline, invoices or messages. A raised hand marks the work that needs your attention.",
        "image": "forge/desktop.webp",
        "width": 2844,
        "height": 1842,
        "alt": "The Forge dashboard on my Mac. Five sessions are in progress. The booking form is in review."
      },
      {
        "tag": "Phone sessions",
        "heading": "Answer an agent from your phone",
        "text": "Tailscale connects the phone to an always-on Mac Studio at home. An agent can ask a question on the Mac and get your reply from the phone in the same session.",
        "image": "forge/sessions.webp",
        "width": 804,
        "height": 1748,
        "alt": "The session summary lists the same eleven sessions as the desktop, including the booking form in review.",
        "offScreen": {
          "words": ["Tailscale", "Mac Studio", "always-on", "home"],
          "from": "Daniel's brief for this screen (December 18, 2026): the phone's two-way Tailscale link to the always-on Mac Studio at home"
        },
        "notes": [
          [
            "Many Apps in One",
            "A studio for building creatives and those many workflows, an onboard CRM, invoicing and e-sign system, all in one!"
          ],
          [
            "Call Super Clip",
            "I hold that same button and ask what needs my attention. The booking form is ready for review."
          ],
          [
            "At a Glance",
            "Pressing that top middle action button gives me an overview that's contextual to whichever session or modal I'm currently in."
          ],
          [
            "Session Overview",
            "I open Sessions to see the same work that’s on my Mac. Paired with Tailscale, the connection is seamless."
          ],
          [
            "Easy to View Repos",
            "All repos in one location, easily accessed. From invoices to work, it's all managed from a tap."
          ]
        ]
      }
    ]
  },
  {
    "slug": "polishpoint",
    "title": "PolishPoint",
    "mark": "polishpoint/mark.png",
    "intro": "Commercial cleaning software that gives the office a crew record and the customer proof of service.",
    "stack": [
      "Node.js",
      "Vercel Functions",
      "PostgreSQL",
      "Supabase Auth",
      "Supabase Storage"
    ],
    "technical": "Supabase Auth identifies the person signing in. Node.js functions check which properties they can access before reading the visit from PostgreSQL. Signed links give them access to the matching photos.",
    "question": "How does a cleaner know where to go?",
    "answer": "The mobile app lists today’s stops in order. Luis can see which visits he’s finished, where the next one is and when he can clock in.",
    "features": [
      {
        "tag": "Office record",
        "heading": "Check the hours on a single visit",
        "text": "The Flagler Townhomes record puts five individual timecards beside the crew list and service instructions. The office can review each cleaner’s hours before approval.",
        "image": "polishpoint/office.webp",
        "width": 2844,
        "height": 1842,
        "alt": "The office record for Flagler Townhomes shows five crew members and their hours, including 1 hour and 25 minutes for Luis Ferrer."
      },
      {
        "tag": "Schedule",
        "heading": "Spot the missed visit",
        "text": "The office can see that the crew finished Flagler Townhomes but missed Lakeside Office Park. Filters narrow the day by cleaner, location, assignment or type of service.",
        "image": "polishpoint/schedule.webp",
        "width": 2844,
        "height": 1842,
        "alt": "The day’s schedule shows Luis, Sasha, Alex, Morgan and Sam at Flagler Townhomes between the Las Olas and Lakeside visits."
      },
      {
        "tag": "Customers",
        "heading": "Find the next quote",
        "text": "Flagler Townhomes is already a customer and needs another quote. The office can find the account by tag and see who to call in the same row.",
        "image": "polishpoint/customers.webp",
        "width": 2844,
        "height": 1842,
        "alt": "The office can find each customer’s main contact, location and account status. Flagler Townhomes is active and needs a quote."
      },
      {
        "tag": "Overview",
        "heading": "Collections and new business",
        "text": "This dashboard concept separates money collected from overdue invoices. Below it, the pipeline shows how much work is still at the walkthrough, proposal and negotiation stages.",
        "image": "polishpoint/dashboard.webp",
        "width": 2844,
        "height": 1842,
        "alt": "Business overview concept with collections, overdue invoices, contracts, the sales pipeline and today’s visits."
      },
      {
        "tag": "Cleaner app",
        "heading": "Today’s stops in the cleaner app",
        "text": "Luis finished two visits. His phone shows when he can clock in at Bayshore, with a shortcut to scan the site’s QR code.",
        "image": "polishpoint/cleaner.webp",
        "alt": "Luis’s PolishPoint workday. Two visits are complete. Clock-in at Bayshore Senior Living opens at 5 PM.",
        "width": 804,
        "height": 1748
      }
    ]
  },
  {
    "slug": "clean-corner",
    "title": "Clean Corner",
    "intro": "A custom operations dashboard for a commercial cleaning company managing crews across six markets.",
    "stack": [
      "Node.js",
      "Vercel Functions",
      "PostgreSQL",
      "Supabase Auth",
      "Supabase Storage",
      "Vercel Cron",
      "Web Push"
    ],
    "technical": "Node.js saves visit updates in PostgreSQL. Supabase stores photos. Web Push alerts supervisors to follow-up work.",
    "question": "Why break out each account’s margin?",
    "answer": "The book of business shows a 32.4% gross margin. Wynwood Creative Lofts is at 9.3%. Looking at the average alone would hide how little that contract earns.",
    "features": [
      {
        "tag": "Account margins",
        "heading": "A busy account can still miss its target",
        "text": "Wynwood Creative Lofts brought in $10,800 last month. After $9,796 in expenses, just $1,004 remained in gross profit. The owner can pick any account to see the same breakdown.",
        "image": "shots/cleancorner.webp",
        "width": 1500,
        "height": 950,
        "alt": "The Clean Corner hub on sample data."
      },
      {
        "tag": "Inspections",
        "heading": "Find the work behind the average",
        "text": "A 95% average looks good. The inspection list still flags a restroom deep clean at Coral Bay that scored 81%. The supervisor can see the location, inspector and date in that row.",
        "image": "shots/cleancorner-inspections.webp",
        "width": 1500,
        "height": 950,
        "alt": "The quality overview groups inspection results by location."
      },
      {
        "tag": "Site checklist",
        "heading": "See exactly what’s unfinished",
        "text": "The lobby is complete, with a photo attached to the floor cleaning task. The restrooms still have an open item. The customer can check progress room by room while the crew is on site.",
        "image": "shots/cleancorner-checklist.webp",
        "width": 1500,
        "height": 950,
        "alt": "The Full Clean checklist shows the work required at a site."
      },
      {
        "tag": "Cleaner app",
        "heading": "Finish the checklist to clock out",
        "text": "Clean Corner keeps clock-out locked until Keisha finishes the Coral Bay checklist. She can open it right below today’s stops.",
        "image": "shots/clean-corner-cleaner.webp",
        "alt": "Keisha’s Clean Corner mobile app with today’s stops, her manager and a clock-out that requires the Coral Bay checklist.",
        "width": 804,
        "height": 1748
      }
    ]
  },
  {
    "slug": "concordia",
    "title": "Concordia Floors",
    "intro": "A flooring CRM that connects estimates, supplier charges and installer schedules.",
    "stack": [
      "Node.js",
      "Vercel Functions",
      "PostgreSQL",
      "Supabase",
      "Vercel Cron",
      "Gmail API"
    ],
    "technical": "A scheduled Node.js function reads supplier messages through the Gmail API and matches pickup numbers to purchase orders in PostgreSQL. If the sender can’t be verified, the office reviews the match.",
    "question": "What happens when a supplier emails a pickup number?",
    "answer": "Concordia matches the message to a purchase order and checks the sender. If it can’t verify the supplier, the office reviews the number before using it.",
    "features": [
      {
        "tag": "Payment review",
        "heading": "Catch a mismatch before money moves",
        "text": "A supplier invoice doesn’t match its purchase order. Concordia holds the $3,789.38 payment and puts the discrepancy at the top of the dashboard for the office to review.",
        "image": "shots/concordia.webp",
        "width": 1500,
        "height": 950,
        "alt": "The Concordia Floors app on sample data."
      },
      {
        "tag": "Installations",
        "heading": "Keep approved jobs from slipping through",
        "text": "Dana’s kitchen floor is approved but has no date. It stays above the calendar until a scheduler drags it onto a day. The calendar also flags jobs still waiting on a quote or an installer.",
        "image": "shots/concordia-calendar.webp",
        "width": 1500,
        "height": 950,
        "alt": "The weekly calendar shows upcoming flooring installations."
      },
      {
        "tag": "Quotes",
        "heading": "Separate quoted work from booked work",
        "text": "The office can see the value of drafts, sent estimates and accepted quotes separately. The $5,449.17 estimate for Olympic Senior Living is still with the customer.",
        "image": "shots/concordia-quotes.webp",
        "width": 1500,
        "height": 950,
        "alt": "The quotes list shows customer estimates and their status."
      }
    ]
  },
  {
    "slug": "leadstart",
    "title": "LeadStart",
    "intro": "A campaign planner and shared inbox for teams running email and LinkedIn outreach for multiple clients.",
    "stack": [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Supabase",
      "Vercel Cron",
      "Gmail API"
    ],
    "technical": "A scheduled Next.js route checks Gmail for new replies, matches them to campaign messages and updates the contact’s sequence in PostgreSQL. That’s how the sender knows when to stop following up.",
    "question": "What limits the campaign’s finish date?",
    "answer": "In this plan, the inboxes limit how many emails can go out each day. LeadStart estimates the effect of adding a second domain before the team buys one.",
    "features": [
      {
        "tag": "Campaign planner",
        "heading": "See what limits the send schedule",
        "text": "For 1,000 contacts and three emails each, the last send falls on March 10. The planner shows how a second domain could move that up to February 3.",
        "image": "shots/leadstart-planner.webp",
        "width": 1500,
        "height": 950,
        "alt": "The planner shows outreach scheduled for the week."
      },
      {
        "tag": "Reply inbox",
        "heading": "A referral needs a different reply",
        "text": "Interested prospects, referrals, objections and messages that need a person’s judgment have separate filters. The team can work across clients or focus on just one inbox.",
        "image": "shots/leadstart-replies.webp",
        "width": 1500,
        "height": 950,
        "alt": "The inbox groups replies by interest and shows which need review."
      },
      {
        "tag": "Client overview",
        "heading": "Campaign health and billing can disagree",
        "text": "Bluefield’s campaign is healthy, with four positive replies and no bounces. Its payment is overdue. The account owner can see both facts before picking up the phone.",
        "image": "shots/leadstart.webp",
        "width": 1500,
        "height": 950,
        "alt": "The LeadStart app on sample data."
      }
    ]
  },
  {
    "slug": "dealmate",
    "title": "DealMate Portal",
    "mark": "dealmate/mark.png",
    "intro": "A seller portal that lets homeowners compare what buyers will pay, when they’ll pay it and how firm the offer is.",
    "stack": [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Supabase",
      "Vercel Cron"
    ],
    "technical": "Next.js puts notifications in a PostgreSQL queue. A scheduled worker claims each message before sending it, so a failed delivery can be retried without asking the seller to submit it again.",
    "question": "Why are two offers for the same amount different?",
    "answer": "Both show $170,640. Skyway has confirmed its price. The other buyer has provided an estimate that could change after reviewing the property.",
    "features": [
      {
        "tag": "Payment breakdown",
        "heading": "How much arrives at closing?",
        "text": "Of the $246,480 offer, $24,648 arrives at closing. The chart shows how the rest is split between monthly payments and a final balance in year five.",
        "image": "dealmate/compare-desktop.webp",
        "width": 2844,
        "height": 1842,
        "alt": "The comparison breaks a five-year offer into a down payment, monthly payments and the final balance."
      },
      {
        "tag": "Cash offers",
        "heading": "Same price, different commitment",
        "text": "Two buyers show $170,640 with a ten-day close. Skyway has confirmed the offer. The other number is an estimate that could change after the buyer reviews the home.",
        "image": "dealmate/offers-desktop.webp",
        "width": 2844,
        "height": 1842,
        "alt": "The seller compares two cash offers for the same amount, one estimated and one confirmed."
      },
      {
        "tag": "Buyer messages",
        "heading": "Negotiate with the offer in view",
        "text": "The buyer asks about the roof. Sarah can share when it was replaced and arrange a walkthrough in the same thread, with the buyer’s price and closing window above the conversation.",
        "image": "dealmate/messages-desktop.webp",
        "width": 2844,
        "height": 1842,
        "alt": "A sample conversation with Bay County Buyers about the roof and a walkthrough."
      },
      {
        "tag": "My home",
        "heading": "Keep each buyer’s status straight",
        "text": "Four buyers are interested in the same home. The seller can see who has confirmed a price, who wants to visit first and which conversation has a new message.",
        "image": "dealmate/dashboard-desktop.webp",
        "width": 2844,
        "height": 1842,
        "alt": "DealMate Home shows the sample house, four buyers and where each offer stands."
      }
    ]
  },
  {
    "slug": "gld",
    "title": "GLD",
    "mark": "gld/mark.webp",
    "intro": "A habit and workout tracker with an AI coach that spots patterns in your logs.",
    "stack": [
      "Deno",
      "TypeScript",
      "Supabase Edge Functions",
      "PostgreSQL",
      "pg_cron",
      "Web Push"
    ],
    "technical": "A scheduled PostgreSQL job triggers a TypeScript function on Supabase. It checks which reminders are due before sending them to the phone with Web Push.",
    "question": "What does the coach know about my week?",
    "answer": "It can use completed habits, missed days and logged workouts to find patterns. Here it picks out Focus Time on Tuesday and Wednesday and suggests preparing the night before.",
    "features": [
      {
        "tag": "Habit coach",
        "heading": "Find the pattern in a missed goal",
        "text": "Sam kept 86% of his habits. The coach noticed he missed Focus Time on Tuesday and Wednesday and suggested preparing the night before.",
        "image": "gld/coach.webp",
        "width": 804,
        "height": 1748,
        "alt": "The coach reads the week: 86% of habits kept, 4 workouts and 1 perfect day, with Focus Time slipping on Tuesday and Wednesday.",
        "offScreen": {
          "words": ["Sam"],
          "from": "GLD's sample user, named on its Today screen (gld/today.webp)"
        }
      },
      {
        "tag": "Today",
        "heading": "Turn a dip into a reminder",
        "text": "After two perfect weeks, Sam’s deep work habit fell to 60%. GLD offers a reminder for just the days it’s due.",
        "image": "gld/today.webp",
        "width": 804,
        "height": 1748,
        "alt": "GLD’s Today screen. Sam’s habits are at 54% against Maya’s 45%, with a 52-day streak, and the coach offers a reminder for Deep-work block."
      },
      {
        "tag": "Habit calendar",
        "heading": "Look past the current streak",
        "text": "Sam practiced Spanish on ten of sixteen days. The calendar keeps his best run visible even after a streak ends.",
        "image": "gld/habit.webp",
        "width": 804,
        "height": 1748,
        "alt": "Spanish lessons for December on a month calendar: 10 of 16 days kept, 6 missed and a best run of 4.",
        "offScreen": {
          "words": ["Sam"],
          "from": "GLD's sample user, named on its Today screen (gld/today.webp)"
        }
      },
      {
        "tag": "Workout split",
        "heading": "Pick up the rotation",
        "text": "Cardio is next, with Sam’s last rowing time beside the start button. Rest, Push, Pull and Legs follow in order.",
        "image": "gld/workouts.webp",
        "width": 804,
        "height": 1748,
        "alt": "The Workouts screen. Cardio is up next today, with a last row time of 19:50, then rest, Push, Pull, Legs and rest.",
        "offScreen": {
          "words": ["Sam"],
          "from": "GLD's sample user, named on its Today screen (gld/today.webp)"
        }
      },
      {
        "tag": "Travel Mode",
        "heading": "Pause without losing today’s progress",
        "text": "Pause selected habits now or tomorrow. Today’s completed habits still count and paused streaks stay intact.",
        "image": "gld/travel.webp",
        "width": 804,
        "height": 1748,
        "alt": "Travel Mode pauses all 17 habits while Sam is away, starting now or tomorrow."
      },
      {
        "tag": "Google sync",
        "heading": "Check off a habit from Google Tasks",
        "text": "Sam picks which habits to sync. Checking one off in Google Tasks marks it complete in GLD too.",
        "image": "gld/google.webp",
        "width": 804,
        "height": 1748,
        "alt": "Profile’s Google section: connected as sam.rivera@gmail.com, with Google Tasks and Google Calendar sync on."
      }
    ]
  },
  {
    "slug": "recifeast",
    "title": "ReciFeast",
    "mark": "shots/recifeast-icon.png",
    "intro": "A meal planner that builds a menu around nutrition goals and turns the recipes into a grocery list.",
    "stack": [
      "Node.js",
      "Express",
      "TypeScript",
      "Drizzle ORM",
      "PostgreSQL",
      "Instacart API"
    ],
    "technical": "An Express server reads recipes from PostgreSQL through Drizzle ORM. It sends the ingredient list to the Instacart API and returns a shopping link for the planned meals.",
    "question": "What happens after I pick my meals?",
    "answer": "ReciFeast combines the recipe ingredients into a shopping list and creates an Instacart link. You can review the groceries before ordering.",
    "features": [
      {
        "tag": "Meal planner",
        "heading": "Start with a target, get a menu",
        "text": "Auto-populate builds a menu around nutrition goals. Saturday’s three meals add up to 1,559 of 1,600 calories, with macros totaled.",
        "image": "shots/reci-phone.webp",
        "width": 804,
        "height": 1747,
        "alt": "ReciFeast’s weekly meal planner with sample meals."
      },
      {
        "tag": "Recipe finder",
        "heading": "See what dinner would take",
        "text": "Pesto salmon takes 22 minutes and provides 38 grams of protein. Each card shows what’s in the pantry and what’s missing.",
        "image": "shots/reci-recipes.webp",
        "width": 804,
        "height": 1747,
        "alt": "ReciFeast’s recipe feed shows meals to save for the weekly plan."
      }
    ]
  }
];

// The offline renderer uses this same list without requiring a browser.
if (typeof module !== "undefined") module.exports = portfolioProjects;
