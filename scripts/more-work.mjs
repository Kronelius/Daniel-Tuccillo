// The words and pictures on Games, Agents and Workflow Automations. create-projects.mjs draws the three pages
// from this list, and check-screen-text.mjs holds each text beside a screenshot to what's on it.
export const pages = [
  {
    file: 'games.html',
    title: 'Games',
    intro: 'I build games too. They’re both still growing, and you can play them now.',
    games: [
      {
        title: 'Bunker Busters', icon: 'bunker-busters/icon.svg', link: 'https://bunker-busters.vercel.app',
        stack: ['TypeScript', 'Three.js', 'Blender', 'Vite', 'Vercel'],
        technical: 'My brother Aaron (Stormbringer512) modeled many of the units, rooms and scenery in Blender, and made most of the sounds and the menu music. The other models are made with Blender scripts or drawn in code, and the other sounds come from Stable Audio 3. The rules run apart from the drawing, so tests can play a match without a screen.',
        features: [
          {
            tag: 'Title screen',
            heading: 'Pick a fight',
            text: 'Survival and AI Skirmish are open now. Multiplayer, Story and Simulator are coming soon. It’s made for a computer for now.',
            image: 'bunker-busters/title.webp', width: 2100, height: 1182,
            alt: 'The Bunker Busters title screen on a blue steel door, with Survival and AI Skirmish to press.'
          },
          {
            tag: 'High ground',
            heading: 'Run the base, send the army',
            text: 'Attack, Hold or Defend moves the whole army at once. My main is top left on the map, and their main is across the snow.',
            image: 'bunker-busters/base.webp', width: 2100, height: 1182,
            alt: 'A blue base in the snow with its army inside the walls, and a map of all five bases.'
          },
          {
            tag: 'Maps',
            heading: 'Four maps, each its own fight',
            text: 'High ground has five bases and three outposts to take. In Snowfield: Build Mode, you build your bunker with up to 7 rooms.',
            image: 'bunker-busters/maps.webp', width: 2100, height: 1182,
            alt: 'The AI Skirmish map picker, with High ground, Snowfield, Build Mode and Undercroft.'
          }
        ]
      },
      {
        title: 'Dead Tread', icon: 'dead-tread/icon.png', link: 'https://dead-tread.vercel.app',
        stack: ['JavaScript', 'Three.js', 'Rapier', 'PeerJS', 'Vite', 'Vercel'],
        technical: 'GPT Image 2 painted the menus, the tank and some of the characters, and TRELLIS.2 turned the tank and those characters into 3D models. The soldiers and their guns are built in code. Characters made from paintings move with Quaternius’s free animation library. Most of the sounds are Stable Audio 3 takes I picked by ear. In Co-op, the two browsers talk straight to each other.',
        features: [
          {
            tag: 'Main menu',
            heading: 'Pick a way to play',
            text: 'Missions, Sandbox, Co-op and Versus are all open. For Co-op, send a friend a link and play together. It’s made for a computer for now.',
            image: 'dead-tread/title.webp', width: 2100, height: 1182,
            alt: 'The Dead Tread menu, a painted field map with Missions, Sandbox, Co-op and Versus to press.'
          },
          {
            tag: 'Canyon',
            heading: 'Clear the outpost',
            text: 'Drive the tank and aim the cannon. The armor wears off first, then a hit can knock out the cannon or either track.',
            image: 'dead-tread/canyon.webp', width: 2100, height: 1182,
            alt: 'A small green tank firing at a raider outpost in a canyon, with a soldier in blue behind it.'
          },
          {
            tag: 'Night drive',
            heading: 'Drive in after dark',
            text: 'T works the headlights. F switches between top down and first person.',
            image: 'dead-tread/night.webp', width: 2100, height: 1182,
            alt: 'The tank on a dark road through a field, its headlights lit, with a soldier in blue beside it.'
          }
        ]
      }
    ]
  },
  {
    file: 'agents.html',
    title: 'Agents',
    intro: 'I build AI agents that take on the busywork, so I can stay on the decisions. You can talk to one right here.',
    chat: {
      heading: 'Meet Pan Pal',
      text: 'Ask him about my work, or what an agent could do for yours. He can book you a call with me too.',
      alt: 'Pan Pal, a small panda in a blue cape.'
    },
    team: {
      heading: 'The team behind my work',
      text: 'Each agent has its own job in Forge, the app I run my work in.',
      center: 'I approve',
      roles: [
        ['Operations manager', 'Sends each to-do where it belongs and checks finished work.'],
        ['Campaigns', 'Plans campaigns and builds them as drafts.'],
        ['Socials', 'Writes posts and makes their pictures and videos.'],
        ['Client projects', 'Keeps an eye on each project for the morning digest.'],
        ['Personal assistant', 'Checks in through the day and keeps my reminders.'],
        ['Web worker', 'Looks things up, checks pages and fills in forms.']
      ],
      shot: {
        image: 'workflows/agents.webp', width: 2844, height: 1560,
        alt: 'Forge’s All agents page, with a card for each agent, its role and what it does.',
        caption: 'Every agent has a role and a line on what it does. The names here are samples.',
        offScreen: {
          words: ['role', 'names', 'samples'],
          from: 'The capture itself: under each name is that agent’s role, and all seven agents are made up'
        }
      }
    }
  },
  {
    file: 'automations.html',
    title: 'Workflow Automations',
    intro: 'Four workflows I built and use. Here’s what starts each one, what happens next, and where I step in. Every screen uses sample data.',
    flows: [
      {
        heading: 'From a client call to finished work',
        text: 'The to-dos come out of the call by themselves, and each one keeps the minute it was said.',
        steps: [
          ['Call saved', 'The recording comes in when we hang up.'],
          ['To-dos found', 'Each one is tied to its moment in the call.'],
          ['Tasks built', 'The ones marked Build go to that app’s queue.'],
          ['Report ready', 'It’s online with its email drafted. I send it.']
        ],
        shots: [
          {
            image: 'workflows/call-todos.webp', width: 1392, height: 1312,
            alt: 'Cedar Ridge HVAC’s to-dos from a call, each with its time in the recording and where to put it.',
            caption: 'To-dos from one call at Cedar Ridge HVAC, each with its time in the recording.'
          },
          {
            image: 'workflows/call-report.webp', width: 1392, height: 1312,
            alt: 'The finished report for Cedar Ridge HVAC, online and emailed.',
            caption: 'Two to-dos closed. The report is online, and its email went to Dana once I sent it.'
          }
        ]
      },
      {
        heading: 'From a reply to their own demo',
        text: 'When a cleaning company answers my PolishPoint campaign, they don’t get a generic pitch. They get the app as theirs.',
        steps: [
          ['Lead replies', 'A hot reply starts it.'],
          ['Demo made', 'Their name, logo and colors go on the app.'],
          ['Link ready', 'It’s saved in my reply. I press Send.'],
          ['Follow-up', 'The deal goes on my board with a next step.']
        ],
        shots: [
          {
            image: 'shots/leadstart-replies.webp', width: 1500, height: 950,
            alt: 'LeadStart’s inbox with replies sorted into hot, referrals and objections.',
            caption: 'Every reply comes in labeled. 4 of these 12 are hot.'
          },
          {
            image: 'workflows/demo.webp', width: 2400, height: 1520,
            alt: 'PolishPoint’s dashboard in the Harbor & Pine brand.',
            caption: 'The same app as Harbor & Pine’s own, down to the logo and colors.'
          }
        ]
      },
      {
        heading: 'Deals that don’t go quiet',
        text: 'A follow-up shouldn’t depend on my memory, so Forge checks my deals for me.',
        steps: [
          ['Weekday morning', 'Forge goes through my deals.'],
          ['Due deals found', 'Any deal with a next step due.'],
          ['Emails drafted', 'One for each, ready to read.'],
          ['I press Send', 'Or I change it first.']
        ],
        shots: [
          {
            image: 'workflows/deals.webp', width: 2844, height: 1842,
            alt: 'Forge’s deals board, with two next steps due today.',
            caption: 'Two next steps are due today: Harbor & Pine and Northgate Electric.'
          }
        ]
      },
      {
        heading: 'One digest instead of checking everything',
        text: 'I can see where every client project stands without opening each one.',
        steps: [
          ['Weekday morning', 'It covers the day before.'],
          ['Projects checked', 'One agent run for each client.'],
          ['One digest', 'What got done, and what’s at risk.'],
          ['In my inbox', 'I read it and make the calls.']
        ],
        shots: [
          {
            image: 'workflows/digest.webp', width: 2844, height: 1842,
            alt: 'Forge’s morning digest for Thursday, December 17, with two projects on track and one at risk.',
            caption: 'Two projects on track, one at risk, and one decision Brightway needs from me.'
          }
        ]
      }
    ]
  }
];
