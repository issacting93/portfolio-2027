// The full case studies, by project code. Each has facts, figures and sections; a section is a heading, paragraphs,
// an optional list of [name, text] and pictures [file in media/study, caption, description for screen readers].
export const VIDEO = { 'ioi-build': [800, 458], 'emb-card': [420, 716], 'emb-splash': [640, 512], 'stp-redeem': [394, 700] };

export const STUDIES = {
  PSC: {
    facts: [['Time', '6 months']],
    figures: [['75%', 'less time spent on reporting'], ['155', 'people use it every week'], ['5+', 'data sources in one place'], ['90%', 'improvement in user satisfaction']],
    sections: [
      {
        h: 'Product data was everywhere',
        p: [
          'GovTech tracked the health of its products in more than five separate systems, with spreadsheets and Confluence decks in between. Leaders could not see the return on a product. Teams scored themselves by different criteria. Every quarterly review took days of collecting numbers by hand, and mistakes slipped in.',
          'I was asked to bring this into one dashboard that product managers, directors and senior leaders could all use.',
        ],
      },
      {
        h: 'Four groups, four levels of detail',
        p: ['Before drawing any screens I mapped what each group needed to know. Interviews showed that they were asking for different amounts of the same data.'],
        list: [
          ['Senior leaders', 'want to see at a glance how a product is doing.'],
          ['Programme directors', 'need the whole portfolio and its trends from quarter to quarter.'],
          ['Product managers', 'need a quick way to enter data, with the basics filled in for them.'],
          ['Everyone else', 'wants to look up what other teams are working on.'],
        ],
        pics: [['psc-roles', 'What each group needed from the scorecard.', 'Slide listing the needs of senior leaders, programme directors, product managers and everyone else'], ['psc-views', 'The same data in four views.', 'Four dashboard screens, one for each group']],
      },
      {
        h: 'The management dashboard',
        p: ['Leaders can scan the whole portfolio, filter it, and open any product. Red bars point out the products that changed most. One table shows team make-up, VCR and spending together. In the last 30 days we measured, 12 people at director level and above had used it.'],
        pics: [['psc-manage', 'The management dashboard.', 'Dashboard with the highest and lowest VCR changes beside a table of products']],
      },
      {
        h: 'Data people can trust',
        p: ['Nobody uses a dashboard they don’t believe. We added tags that show when data has been verified and how fresh it is, and a step-by-step setup that helps product managers fill in what is missing. Manual errors in reporting fell by 75%.'],
        pics: [['psc-trust', 'Guided setup and verified tags.', 'Slide showing the onboarding steps and the verified, on track and scaling tags'], ['psc-risk', 'Products at risk and gaps in a team are now visible.', 'Slide showing VCR changes and the number of people in each role']],
      },
      {
        h: 'How we worked',
        p: ['The redesign came in phases: onboarding first, then finding things, then views by role, then testing with real users. Along the way I built a set of more than 25 components, so that charts, navigation and forms behave the same everywhere.'],
        pics: [['psc-phases', 'The phases, with the problem each one solved.', 'Slide with four phases, their problems and actions']],
      },
    ],
  },

  CC4: {
    facts: [['Time', '12 to 16 months']],
    figures: [['30 to 70%', 'case completion at one organisation'], ['3.3 to 4.4', 'ease of creating a case, rated by coaches'], ['60+', 'variables in the Employability Index']],
    sections: [
      {
        h: 'A platform for career coaches',
        p: [
          'CC4 is the platform that career coaches at Workforce Singapore use to help people find work. More than 50,000 job seekers are on it. Before the rework, coaches spent too much of their day feeding it.',
          'They typed the same details into several systems. They had no overview of their clients or of what was due. When a client asked about an unfamiliar industry, they had nowhere quick to look. The platform stored cases, but it gave coaches little help with them.',
        ],
        pics: [['cc4-what', 'What a job seeker goes through, from entry to placement.', 'Diagram of the five steps in CC4: entry, assessment, appointment, coaching and placement']],
      },
      {
        h: 'Designing with the coaches',
        p: [
          'We printed our journey maps and wireframes and put them on the wall. Coaches corrected them, drew their own dashboards, explained them to each other and voted. That showed us which problems most of them shared.',
          'Their drawings asked for more than one screen could hold, so we looked for what the drawings had in common and built a single information architecture from it.',
        ],
        pics: [['cc4-workshop', 'Journey maps and dashboards, marked up by coaches.', 'Photos of printed wireframes covered in handwriting and sticky notes'], ['cc4-ia', 'From the coaches’ drawings to one shared structure.', 'Raw drawings, the structures taken from them and the combined information architecture']],
      },
      {
        h: 'Keeping what we learned',
        p: ['Some of these improvements took over a year to ship, so our notes had to last. We set up a research repository in which every observation is coded and linked to the insight it supports. Anyone on the team could look up why we had decided something.'],
        pics: [['cc4-repo', 'Observations on the left, the insight they add up to on the right.', 'Tagged photos of workshop notes next to a written insight with its evidence']],
      },
      {
        h: 'A redesign that won two more years',
        p: ['I turned the shared structure into a concept for the whole platform and presented it to the group director at Workforce Singapore. They backed it, and the project was renewed for two years. From then on we worked on three things: looking up unfamiliar jobs, cutting down the admin, and giving coaches advice based on data.'],
        pics: [['cc4-before', 'The page as it was, and the proposal.', 'Two versions of a client page side by side, labelled present and proposal']],
      },
      {
        h: 'Role Informer Tool',
        p: ['A coach enters a job title and gets the salary range, the skills it needs, how the industry is doing and which related jobs to consider. It combines live search results with a language model, so the answer is current and each part can be traced to its source. Coaches at NTU and SG Enable were interested in using it too.'],
        pics: [['cc4-rit', 'Looking up a job before a session.', 'Slide with the Role Informer Tool search form and its results for a financial analyst']],
      },
      {
        h: 'Upcoming tasks and banners',
        p: [
          'Coaches told us that they lose track of follow-ups when they have many clients. Now they see what is due as soon as they log in, with a link to the page where they can do it. Banners inside each case say what is missing. We compared versions in A/B tests and refined them with unmoderated tests on Maze.',
          'We also connected FormSG and the appointment system, so that clients can book and fill in assessments themselves.',
        ],
        pics: [['cc4-tasks', 'Everything that is due, in one list.', 'Upcoming tasks table with example clients'], ['cc4-banners', 'Heat maps from the banner tests.', 'Slide with test results for the banners']],
      },
      {
        h: 'Employability Index',
        p: ['Our data scientists built a model that estimates how likely someone is to find a job within 90 days. It uses more than 60 variables. The screen turns the score into something to talk about: it shows what is helping, what is in the way, and what the client can change.'],
        pics: [['cc4-index', 'The score, what it is made of, and what to do about it.', 'Slide showing an employability score, a radar chart and written explanations']],
      },
      {
        h: 'Why an earlier AI feature failed',
        p: ['The Career Health Index was doing badly, and the first idea was to improve its model. Surveys and usability studies pointed somewhere else. Coaches did not trust a score they could not question, placed in a process they could not change. We redesigned it so that coaches could check the result, overrule it and add their own view. Satisfaction with the feature rose from 56.8% to 70%, and with its interface from 57.1% to 76.7%.'],
      },
      {
        h: 'Results',
        p: ['At one organisation, the share of cases that were completed went from 30% to 70%. Coaches rated creating a case 4.4 out of 5, up from 3.3. We tested every three months throughout. The next step was [[IOI|Industry Occupation Insights]].'],
      },
    ],
  },

  IOI: {
    facts: [['Time', '12 months']],
    figures: [['27 to 10', 'minutes of research per client, as reported by coaches'], ['94.4%', 'of coaches found it easy to use'], ['219', 'people took part in the research']],
    sections: [
      {
        h: 'Nobody knows every industry',
        p: [
          'Clients expect a career coach to know their field. No one can know all of them. Coaches at Workforce Singapore spent about 27 minutes per client looking things up, and still went into sessions unsure. The tools they had returned job listings and long blocks of text, which are hard to use when you have ten minutes left with someone.',
          'I led the UX from the first proof of concept to the rollout: interviews, surveys, the design of the dashboard, and testing with coaches and the public.',
        ],
        pics: [['ioi-board', 'A coach’s dashboard, built from modules.', 'Industry Occupation Insights with a list of modules and an industry trends chart']],
      },
      {
        h: 'Two tools that fell short',
        p: [
          'We started with a tool that used a language model to suggest related jobs. Coaches found that they didn’t want suggestions. They wanted to understand the industry.',
          'The second was the Role Informer Tool in [[CC4|CC4]]. Few coaches used it, and we asked them why. The information was there, but it took too long to make sense of it during a session. So we stopped adding features and looked at how coaches make decisions while a client is sitting in front of them.',
        ],
        pics: [['ioi-survey', 'What coaches told us, sorted by stage and type.', 'Charts from the feedback repository']],
      },
      {
        h: 'Three signals',
        p: ['We boiled the public data down to demand, growth and stability, each marked high, mid or low. A coach can tell in seconds if an industry is worth bringing up. The thresholds come from employment data, so a coach can explain where a rating comes from.'],
        pics: [['ioi-signals', 'How each signal is rated.', 'Table of what high, mid and low mean for demand, growth and stability'], ['ioi-graph', 'The employment data behind the ratings. Graph by Christine Yong, data engineer.', 'Scatter plot of employment change by industry size']],
      },
      {
        h: 'Coaches build their own dashboard',
        p: ['Each insight is a separate module: industry trends, salaries, career paths, skills. Coaches drag in the ones they need, save the layout for similar clients, and share it live in the session. The system does not choose for them. We could have automated that, and decided against it, because it keeps the coach in charge of the session.'],
        pics: [['ioi-build', 'Adding a module to an empty dashboard.', 'Screen recording of an industry module being added to the dashboard'], ['ioi-widgets', 'Six of the modules.', 'Career path, related roles, occupation, industry, personality and skills modules']],
      },
      {
        h: 'What changed',
        p: [
          'Coaches said their research for a client went from 27 minutes to 10. 94.4% found the tool easy to use, and 83.4% said it made them more effective. Workforce Singapore’s ACE division asked for a faster rollout.',
          'Other answers were less flattering. Most coaches had not noticed that they were saving time, and they rated its usefulness 2.75 out of 5. They reached for it with certain clients and left it alone with others. I would design for that from the start next time.',
        ],
      },
      {
        h: 'What I took from it',
        p: ['Coaches trusted the dashboard because they could see where every number came from and decide what to do with it. That made me want to study how much a system can do for people before they lose their say in it, which is what I now research at NYU.'],
      },
      {
        h: 'Where it could go',
        p: ['None of this has been built. A coach could describe a session in plain words and get a first layout to adjust. The model would only be allowed to arrange figures from a checked database, never to make them up. The open question is whether describing what you want takes less effort than dragging it into place.'],
      },
    ],
  },

  C18: {
    facts: [['Time', '180 days']],
    figures: [['2 months', 'to ship the referral module and the fee calculator'], ['3', 'reusable design patterns'], ['7', 'new components']],
    sections: [
      {
        h: 'Getting the team organised',
        p: ['The design files behind CC4 needed order, and so did the way we did research. I wrote a 90-day plan for both, and the team agreed to it. This is what we got done in the first 180 days.'],
        pics: [['c18-files', 'The first audit: which screens existed and which were out of date.', 'Spreadsheet tracking the status of each Figma file']],
      },
      {
        h: 'Two plugins',
        p: [
          'We kept forgetting to name pages the way we had agreed. So I wrote a small Figma plugin that creates and names the pages for a new sprint.',
          'The second one, [[MRK|Markers]], lets you tag screens. You can search for a tag across the file, turn all markers of one kind from green to red when something changes, and build an overview of what is where. It was approved for the Figma Community and anyone can use it.',
        ],
        pics: [['c18-marker', 'Searching for a marker.', 'The Markers plugin open over a referral form in Figma']],
      },
      {
        h: 'One file for work, one for the truth',
        p: ['We split the design file in two. The working file is organised by sprint and can be messy. The main file is organised by feature and holds only what has been checked. I also cleaned up the library, with 7 new components and patterns for things like search, empty states and terms and conditions.'],
        pics: [['c18-library', 'Components in the main file.', 'Library page with transaction and case components']],
      },
      {
        h: 'Research that others could follow',
        p: ['I introduced A/B tests and unmoderated usability tests, and we made a guide for product owners that explains each method and how much effort it takes. For the referral module we kept a wiki of what we tested, what we learned and what we decided, so that the next designer would not have to start over.'],
        pics: [['c18-guide', 'The guide for product owners.', 'Guide to A/B testing, card sorting, surveys, usability tests and focus groups']],
      },
      {
        h: 'What shipped',
        p: ['In two months we designed, tested and delivered the referral module and a new course fee calculator. I drew the user flows that we used to agree on the details, and worked with the developers to build them.'],
        pics: [['c18-flows', 'User flows for creating and editing a training referral.', 'Large map of screens in Figma']],
      },
    ],
  },

  HCV: {
    facts: [['Time', '2 months'], ['Team', 'With Darryl, illustration']],
    figures: [['2.2M', 'sessions in two months'], ['+20%', 'monthly active users'], ['100%', 'of testers learned it on the first try']],
    sections: [
      {
        h: 'A game for people who don’t play games',
        p: ['hi!Carnival was Singtel’s first game, inside the hi! app for prepaid customers. Many of them were migrant workers who spoke different languages, and some had never played a mobile game. It had to make sense to everyone, with one button and no instructions. I was one of two designers. I did the concept, interface, backgrounds, animation and music, and Darryl drew the fish and hi!Buddy.'],
        pics: [['hcv-screens', 'From the app to the first catch.', 'Twelve screens of the finished game']],
      },
      {
        h: 'The first idea failed',
        p: ['In our first prototype a line moved along a bar, and you had to tap when it reached the yellow part. We built it in Unity and tested it. Only half of the people understood what to do.'],
        pics: [['hcv-first', 'The first version. Half of our testers did not understand it.', 'Wireframes of the first game with a red line on a bar']],
      },
      {
        h: 'Then we went fishing',
        p: ['Everyone knows how fishing works. Tap, and the hook goes up. If it touches a fish, you catch it. We tested this version, and every person understood it on the first try.'],
        pics: [['hcv-test', 'The fishing prototype.', 'Prototype with a hook, fish and a large tap button']],
      },
      {
        h: 'Learning by playing',
        p: ['The first round is a safe room: you can try as often as you like until you catch your first fish. Only then does the game ask for a name for the leaderboard, and after that it shows your tickets. They are drawn as an icon, so there was nothing to translate.'],
        pics: [['hcv-safe', 'The safe room.', 'First screen of the tutorial with a hook and one button']],
      },
      {
        h: 'A reason to come back',
        p: ['You get new bait every day, and some fish give you extra. A banner in the app explains the game the first time you see it and shrinks after that.'],
        pics: [['hcv-loop', 'The daily loop.', 'Diagram: collect bait, fish, catch a fish, invite friends, earn more bait'], ['hcv-banner', 'The banner, full size and shrunk.', 'The hi! app with the hi!Carnival banner at the top']],
      },
      {
        h: 'Going underwater',
        p: ['When you open the game, the app sinks into the sea. I animated this in CSS so that it would run on any phone. I drew the storyboard, the interface and the backgrounds.'],
        pics: [['hcv-story', 'The storyboard.', 'Pencil sketches of eleven moments in the game'], ['hcv-final', 'All screens.', 'Overview of the final screens on a dark background']],
      },
      {
        h: 'Results',
        p: ['People played 2.2 million times in two months, and monthly active users went up by 20%. The project won the Singtel CEO Award for Innovation and Engagement. The game was later updated for Christmas, Valentine’s Day and Chinese New Year, when we added an ang bao fish. It was the first project of my career, and I got to use everything I knew.'],
      },
    ],
  },

  STP: {
    facts: [['Time', '3 months'], ['Team', 'With a design director and a product director']],
    figures: [['250K', 'sign-ups in three months'], ['97%', 'finished onboarding'], ['200', 'people surveyed']],
    sections: [
      {
        h: 'Walk, and get mobile data',
        p: ['StepUp gave Singtel customers mobile data for walking. It was made with the insurer AIA and was the first service in the MySingtel app that had nothing to do with phones. People open that app to pay a bill or top up, so a wellness service was the last thing they expected. AIA also needed their name, gender and date of birth. I designed the onboarding, the prototypes and the animation.'],
        pics: [['stp-board', 'Working out the pitch on a whiteboard.', 'Whiteboard with sketches of the first screens']],
      },
      {
        h: 'What people wanted',
        p: ['We surveyed 200 people. Free data was a strong reason to join, and people between 40 and 60 already knew wellness apps. With the design and product directors I decided what onboarding really had to ask for. We moved the longer questions to a later part of the app.'],
      },
      {
        h: 'The banner that was too modest',
        p: ['My first banner took up as little room as possible, so that it wouldn’t get in the way. In testing, people did not see the point of it. They wanted to see their steps. The final banner takes more space and shows your progress every time you open the app.'],
        pics: [['stp-first', 'First version.', 'Four versions of a small banner in the MySingtel app'], ['stp-banner', 'Final version, before and after joining.', 'Two app screens, one with an invitation and one with a step count']],
      },
      {
        h: 'Three ways to ask for your details',
        p: [
          'We tested three designs. The first was cute and playful, and looked out of place at Singtel. The second had large brand graphics that distracted people. The third kept to one question per screen, and we chose it.',
          'I had also built a sliding scale for entering your weight, and I was sure it would be fun. I tested it with five people. It was inaccurate and slower than typing a number, so I dropped it.',
        ],
        pics: [['stp-one', 'Cute and playful.', 'Sign-up screens with animal faces'], ['stp-two', 'Brand graphics.', 'Sign-up screens with a large red shape'], ['stp-three', 'One question per screen. This one shipped.', 'Eight plain sign-up screens with small illustrations']],
      },
      {
        h: 'Learning by claiming a reward',
        p: ['Normally you would have to reach a milestone before you could claim anything. I suggested giving everyone a 1GB voucher at the end of onboarding. People claimed it right away and learned how rewards work by doing it.'],
        pics: [['stp-redeem', 'From sign-up to the first reward.', 'Screen recording of the onboarding and the first voucher'], ['stp-reward', 'Notifications, vouchers and a little confetti.', 'Seven screens that show progress and rewards']],
      },
      {
        h: 'Results',
        p: ['250,000 people signed up in the first three months, and 97% of those who started onboarding finished it. I still use what I learned from the weight scale: an interaction has to earn its place.'],
      },
    ],
  },

  EMB: {
    facts: [['Time', '18 months'], ['Team', '30 designers, 80+ engineers']],
    figures: [['3', 'designers started it'], ['18', 'months from first workshop to handover'], ['5', 'groups of interaction']],
    sections: [
      {
        h: 'Which button should we use?',
        p: [
          'In my first month at Singtel, my boss asked me to get everyone to agree on a button. There were three: the old one, the current one, and one that somebody had just proposed. I was optimistic and naive, and thought that the designers only needed to sit down and talk. It did not go as planned.',
          'A year later a new director joined and had three of us start a design system. Only then did I see what the button had been about. Thirty designers were working on their own projects. They couldn’t see what others had made, and the same component had different names in design and in code.',
        ],
        pics: [['emb-workshop', 'Three days with designers and developers, on one wall.', 'Wall covered with coloured sticky notes sorted into columns']],
      },
      {
        h: 'Building the first version',
        p: ['We began with that workshop. Then we made components for app and web, published them every sprint, and wrote a guide for each: its name, its measurements, and when to use it.'],
        pics: [['emb-cards', 'A page of the guide.', 'Guide page for a card component with rules for its use']],
      },
      {
        h: 'Two sprints on a grey line',
        p: [
          'Designers have strong opinions, as they should. I once spent two sprints getting five designers to agree on the grey of a divider. I don’t recommend it.',
          'We introduced a RACI chart to make clear who decides what. Things moved faster, but in our 90-day retrospective people told us they felt shut out. They were right. We had been keeping the system to ourselves.',
        ],
      },
      {
        h: 'Opening it up',
        p: ['We put unfinished work on a shared board where anyone could comment. I suggested a newsletter at the start of each sprint. I also wrote copy guidelines with the copywriters, with templates for logins, errors, dates and forms.'],
        pics: [['emb-news', 'The newsletter.', 'Ember newsletter listing completed and current work'], ['emb-wip', 'The board for work in progress.', 'A design with comments from other designers']],
      },
      {
        h: 'Single, married or complicated',
        p: ['Words like “atoms” and “molecules” confused people. I suggested describing components by how attached they are. Married ones must stay as they are. Complicated ones can be changed in parts. Single ones are free to mix. People remembered it, and it made our conversations easier.'],
        pics: [['emb-legend', 'The legend from the guide.', 'Slide explaining married, complicated and single components']],
      },
      {
        h: 'Motion',
        p: ['Motion was my main part. We had animated components one at a time, and they didn’t match. I went through all of them and sorted the interactions into five groups, so that a designer could add motion without inventing it.'],
        pics: [['emb-groups', 'The five groups.', 'Slide with buttons and links, small controls, clickables, forms and complex interactions'], ['emb-card', 'A card opens into a page.', 'Animation of a photo card growing into a full page']],
      },
      {
        h: 'Hello in every language',
        p: ['I also designed a splash screen in which Singtel’s dots draw “hello” in several languages. It was exported from After Effects with Lottie, so it stayed light. The team changed before it could go into the app.'],
        pics: [['emb-splash', 'The dots at work.', 'Animation of dots drawing a greeting on red'], ['emb-hello', 'Hello, namaste, 你好.', 'Three greetings in white on red']],
      },
      {
        h: 'Where it is now',
        p: ['After a year we made a trailer to introduce Ember to the 80 engineers, and more of them began to contribute. After a reorganisation the development team took it over, and many of its components are still in use. It taught me to listen to other designers, also when it was hard to hear.'],
      },
    ],
  },

  RRM: {
    facts: [['Time', '10 weeks']],
    sections: [
      {
        h: 'News apps feel the same',
        p: ['Most news apps are an endless feed built for the next swipe. There is no quiet place to read, saved articles are never opened again, and you read alone. I went back to the newspaper and looked at what people do with it: they pick one at the newsstand, stack a few for later, sit down to read, and cut out what they want to keep or pass on.'],
        pics: [['rrm-cover', 'The Reading Room.', 'Title slide with the app on a phone']],
      },
      {
        h: 'A room to read in',
        p: ['In the reading room you can set a goal, join a reading group or ask an expert. Articles can become a short quiz, which helps if you are learning a language or want to check that you understood.'],
      },
      {
        h: 'A sidebar that keeps up',
        p: ['In a newspaper, the sidebar is the small story next to the main one. Here it is a timeline of short updates that runs beside the article you’re reading. Icons show if an update is a photo, an interview, breaking news or an eyewitness.'],
        pics: [['rrm-side', 'Updates next to the article.', 'Phone with an article and a timeline, next to a legend of four icons']],
      },
      {
        h: 'Clips and stacks',
        p: ['You can cut out a paragraph, add a note, and put it on a stack with others. When you send a clip to a friend, it leads them to the whole article.'],
      },
    ],
  },

  REL: {
    facts: [['Made of', '3D print, servo motors, OLED, camera']],
    sections: [
      {
        h: 'Old myths in new machines',
        p: [
          'A reliquary is a container that was built to hold something sacred. Cyber Reliquary is a series of zines and objects that does this for the myths behind technology. The Singularity borrows from the end of the world in the Bible. The worry about AI turning on its makers is as old as the Enuma Elish. I put these stories under glass, to ask why we still live by them.',
        ],
      },
      {
        h: 'The Witness',
        p: ['In the Book of Ezekiel, an angel is a wheel of fire covered in eyes, and the first thing people need to hear is “do not be afraid”. The Witness is that kind of angel. When you look at it, it folds its wings and shuts its eye. The camera behind it keeps following your face. We have put cameras everywhere and given them what those texts gave to God: they see everything, and never look back at us.'],
      },
      {
        h: 'Drawing the angel',
        p: ['I started with ink, then tried many outlines, looking for one that felt old and engineered at once.'],
        pics: [['rel-sketch', 'The first sketch.', 'Loose ink drawing of an eye with wings and limbs'], ['rel-forms', 'Trying out forms.', 'Sheet of black wing and body shapes'], ['rel-wings', 'A later version, with the eye in the middle.', 'Symmetrical black silhouette with six wings around an eye']],
      },
      {
        h: 'Building it',
        p: ['I modelled it in 3D and printed the wings in parts. A round screen inside the sphere is the eye, and servo motors move the wings. A laptop finds faces in the camera picture and tells the ESP32 when to close, hide and open again.'],
        pics: [['rel-model', 'The 3D model.', 'Grey 3D model of a sphere with wings on a round base'], ['rel-parts', 'Printed parts.', 'Printed wing segments and sphere on a table'], ['rel-eye', 'The screen in its socket.', 'Close view of the white sphere with a round screen'], ['rel-build', 'All wings on.', 'The sculpture with white and green wings on cardboard']],
      },
      {
        h: 'On show',
        p: ['For the exhibition I painted the body gold. A screen behind the angel shows visitors what it sees: themselves.'],
        pics: [['rel-show', 'At the exhibition.', 'The Witness in front of a screen with the camera picture'], ['rel-done', 'The finished piece.', 'White and gold sculpture with a blue eye by a window']],
      },
    ],
  },

  HUD: {
    sections: [
      {
        h: 'City and community, on one page',
        p: ['In an emergency, city staff and residents often know different things. The playbook gives them a set of questions to work through together. The city speaks first, the community answers, and someone reads both back. Where the two accounts differ, they mark it, and that is where the plan changes.'],
        pics: [['hud-mat', 'The digital version, filled in with a made-up example.', 'Two columns of answers, city and community, with a mark where they differ']],
      },
    ],
  },
};
