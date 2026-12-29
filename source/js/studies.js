// The full case studies, by project code. Each has facts, figures and sections; a section is a heading, paragraphs,
// an optional list of [name, text] and pictures [file in media/study, caption, description for screen readers].
export const VIDEO = { 'ioi-build': [800, 458], 'emb-card': [420, 716], 'emb-splash': [640, 512], 'stp-redeem': [394, 700], 'frg-qilin': [640, 480], 'frg-wyrm': [640, 480], 'frg-mech': [640, 480] };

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

  FRG: {
    facts: [['Made with', 'My drawings, Claude, Blender'], ['Talk', 'Co-Designing Procedural Tools']],
    figures: [['719', 'hand-drawn parts in the kit'], ['44', 'species in the tank'], ['6', 'steps, from tank to release'], ['1', 'of them uses AI']],
    sections: [
      {
        h: 'A prompt isn’t enough',
        p: [
          'In Blade Runner 2049, Ana Stelline designs memories with a small machine full of dials. She turns one, looks, and turns it again. When image generators came out I hoped they would feel like that. They didn’t. I typed a sentence, got one picture, and if a detail was wrong I had to roll again.',
          'Designers need precision, and we need to make choices. Many of those choices can’t be put into words. So I stopped asking AI for the picture and asked it to help me build the machine: a set of parts and rules that makes creatures, where I can trace every result back to something I can change.',
        ],
      },
      {
        h: 'Who does what',
        p: ['I draw the parts and judge the results. Claude writes the code with me. Inside the tool, most of the work is done by rules that always behave the same way. AI has one job in it: in the Compose step, Claude can put a creature together, and only from parts that I drew.'],
        pics: [['frg-map', 'The six steps, and who acts in each: me, the AI, or the rules.', 'Table of the steps Tank, Sketch, Compose, Solid, Shade and Release, with rows for you, AI and rules. The AI row is filled only at Compose']],
      },
      {
        h: 'It started with walking',
        p: ['The first creatures walked. They share one piece of walking code: it picks where each foot should land, and the legs bend to reach it. No frame is animated by hand. The qilin and the long Centiwyrm looked alive, because the drawings already suggested how they would move. Later walkers, built from loose parts, moved correctly and looked terrible. That sent me back to drawing.'],
        pics: [['frg-qilin', 'The qilin, from a model I made in Blender.', 'Green line creature like a deer walking over a grid'], ['frg-wyrm', 'The Centiwyrm. Its legs step in waves.', 'Long segmented green creature walking over a grid'], ['frg-mech', 'A walker with thigh, shin and foot from the kit.', 'Four-legged line machine walking over a grid']],
      },
      {
        h: 'Tank and Sketch',
        p: ['Everything begins in the tank, where 44 species hunt, school and spin cocoons by themselves. I can follow one and take it apart, or start a new one. For a new creature I pick up to six of my drawings. Their parts become its kit, and nothing from outside that kit can get in.'],
        pics: [['frg-tank', 'The tank, with 211 creatures alive.', 'Dark 3D scene with small glowing creatures over a wireframe seabed and a list of species'], ['frg-sketch', 'Six drawings picked, 79 parts in the kit.', 'Grid of white line drawings of creatures, six of them marked, with a panel of parts']],
      },
      {
        h: 'Compose',
        p: [
          'Shuffle, Remix or Claude puts a body together from the kit, mirrored along the spine. The one in these pictures came from Shuffle: 18 parts from three species. I called it the Lantern veil ray.',
          'Then it’s my turn. When I select a part, six other options open around it. They are picked to be far apart, so each is a real choice and not the same wing six times. The idea comes from a 1997 paper called Design Galleries. After three swaps, the ray was made from six species.',
        ],
        pics: [['frg-compose', 'The ray as Shuffle made it.', 'Symmetrical line drawing of a winged creature with a long tail on a grid'], ['frg-bloom', 'One wing selected, after three swaps.', 'The same creature with one wing highlighted and sliders for its place, size and turn']],
      },
      {
        h: 'Solid and Shade',
        p: ['A rule turns each outline into a solid and keeps the drawn line as its edge. Bodies swell into a belly, fins rise to a ridge, and armour stays flat. I can overrule it for any part, or leave a wing as a line. Then I choose the material, the veins and the colours. I kept telling Claude that the first solids looked like plastic, and it took several rounds to get past that.'],
        pics: [['frg-thick', 'Body made solid, wings left as lines.', 'Grey 3D creature whose wings are thin outlines'], ['frg-copper', 'Dark glass with fungus.', 'The creature in dark brown glass with copper-coloured veins'], ['frg-shell', 'Shell with rust.', 'The creature in glossy copper with rust stains']],
      },
      {
        h: 'Release',
        p: ['I give the creature a name and a temperament, choose how many to make, and let them go. A minute later, one of my rays had caught a Fin Puffer. Nobody animated that. The hunting comes from the rules of the tank.'],
        pics: [['frg-release', 'Ready to go: six light-seekers.', 'The finished creature seen from above, with settings for motion, name and temperament'], ['frg-prey', 'The ray holding a Fin Puffer.', 'Close view in the tank of the ray, joined by a dashed line to a round pink creature marked caught']],
      },
      {
        h: 'The same idea for buildings and screens',
        p: [
          'Spire Forge uses the same drawn parts for lighthouses, hives and shrines, with rules for where each piece may go.',
          'Layout Lab points the method at app screens. Generated interfaces usually make up their own components, so you lose control. Here the kit is the app’s real tiles, and rules decide what comes first. On a training day after a good night, the workout leads. Select a tile, and six versions of the screen open beside it.',
        ],
        pics: [['frg-spire', 'Spire Forge.', 'Tool with sliders beside a green line drawing of a tall ornate lighthouse'], ['frg-lab', 'Layout Lab, with six versions of one screen.', 'A phone screen of a health app next to six smaller variations labelled position, size, density, emphasis, spacing and swap']],
      },
    ],
  },

  BIK: {
    facts: [['Time', 'One weekend'], ['Made with', 'Claude, three.js'], ['Runs on', 'Browser, phone and desktop']],
    figures: [['3', 'frames to build on'], ['13', 'slots for parts on every bike'], ['58', 'engines, lamps and other bolt-on parts'], ['3', 'circuits to race on']],
    sections: [
      {
        h: 'A game about swapping parts',
        p: [
          'I had designed three motorbikes and wanted to do more with them than look at them. Bike garage is built around one action: you take a part off, put another one on, and feel the difference on the road. You choose a frame, change its parts, keep it under the weight limit and race it.',
          'I set the direction, drew the first display for the race, picked the references and judged every round. Claude wrote the code and modelled the parts from my briefs.',
        ],
      },
      {
        h: 'How a bike is put together',
        p: ['Every bike has thirteen slots, and every part fits every frame. If you change the frame, the parts you’ve swapped move along with you. Each frame has a character.'],
        list: [
          ['White arch', 'has a long wheelbase. It carries 160 kg of parts and turns the slowest.'],
          ['Gold graphite', 'is short and light. It turns fast, but carries only 124 kg.'],
          ['Dune split', 'sits between them, with a strong engine and a limit of 140 kg.'],
        ],
        pics: [['bik-stripped', 'White arch, stripped to its frame.', 'Bare motorbike frame with empty slots marked by plus signs'], ['bik-apart', 'Gold graphite, taken apart.', 'Motorbike with its parts pulled away from each other and labelled']],
      },
      {
        h: 'One limit instead of money',
        p: [
          'There is no shop and nothing to unlock. The only thing that holds you back is weight, so a big engine means giving something else up. Weight, width and armour are measured from the 3D parts. Power and the traits of wheels and springs are set by hand.',
          'Together they give five scores: top speed, launch, grip, handling and shell. Before you fit a part, you see what it would change. If the bike gets too heavy, the game says by how many kilograms.',
        ],
        pics: [['bik-over', 'Too heavy for its frame. The bar turns gold.', 'Teal motorbike in the garage with a warning about its weight and a panel of paint colours'], ['bik-swaps', 'Six builds with different parts.', 'Six side views of motorbikes with different engines and exhausts']],
      },
      {
        h: 'Fifty-eight parts, one family',
        p: [
          'The parts had to look like they came from one workshop. My brief was about contrast: open trusses against closed blocks, faceted housings against round coils, wide calm faces with sharp edges. The metal stays raw, whatever colour you paint the bike. Orange and copper mean heat or movement and are used for nothing else.',
          'How real engines, dampers and brakes work was looked up first. The shapes, codes and markings are our own.',
        ],
        pics: [['bik-parts', 'Some of the bolt-on parts, photographed in one studio.', 'Grid of small 3D engines, exhausts, springs, hubs and lamps in white, grey and orange']],
      },
      {
        h: 'An interface that works like the bike',
        p: ['The slots are hexagons, laid out where they sit on the bike. The part you have on is in the middle, with its closest relatives around it. Cells never move, so your hand learns where things are. Crimson always means selected, and gold means changed or too much.'],
        list: [
          ['From my Forge', 'came the honeycomb: tap a neighbour and the two trade places.'],
          ['From my Spine Lock animation', 'came the crimson, the lines that draw themselves to a part, and the lock that closes when it lands.'],
          ['From Cyberpunk 2077 and Armored Core 6', 'came the idea of one hard limit for the whole build. Their look stayed out.'],
        ],
        pics: [['bik-kit', 'The game has a page where you can try each piece of its interface.', 'Page titled The interface, taken apart like the bike, with a map of hexagons']],
      },
      {
        h: 'Lit like a film',
        p: ['I wanted it to feel like a scene from a film: a big dark studio, cold light from the ceiling, a coral glow far behind and a wet floor. The picture has shallow focus and a little grain. The first interface sat in frames of embossed metal. I had them replaced with light on clear glass, because the bike should be the only heavy thing on the screen.'],
        pics: [['bik-run', 'One of five delivery runs, at night in the rain.', 'Motorbike riding towards the camera through a dark wet city']],
      },
      {
        h: 'Reading a circuit',
        p: ['There are three circuits: a wet city at night, a bridge over the sea at first light and a dry basin at dusk. Before a race, the game rides one lap in numbers with the bike you built and draws it on the map. Blue is flat out, violet is cornering and red is braking. Change a part, and the colours on the map change too. The small map in the race uses the same three colours.'],
        pics: [['bik-circuit', 'Amber dust, with the lap laid out flat below it.', 'Dark map with one glowing route in blue, violet and red, numbered corners and a speed profile'], ['bik-maps', 'The three circuits on a phone, and the map in the race.', 'Four phone screens, three circuit maps and a race']],
      },
      {
        h: 'The display, twice',
        p: [
          'The first race used the display I had drawn and animated: glowing blue panels with a map on the left and a dial on the right. It looked good in a still. On my phone it covered the road.',
          'So we kept the idea and drew it again as thin lines on nothing but air. On a phone held upright, everything you read is in the sky and everything you touch is in the bottom corners. The middle stays free for the road. After playing it I also asked for a camera behind the bike, which is now the first view.',
        ],
        pics: [['bik-first', 'The first version, from the saddle.', 'Race through a night city with large glowing blue panels in the corners'], ['bik-race', 'The second version, from behind.', 'Two riders on a wet city track with a thin line display'], ['bik-hud', 'On a phone.', 'Two phone screens of a race, one on a bridge and one in a desert']],
      },
      {
        h: 'It crashed on my phone',
        p: [
          'The garage worked on a computer and closed itself on my iPhone. Every hexagon used the same large sheet of part pictures, and Safari’s engine copied the whole sheet for each cell. One small picture per part brought a walk through the garage from 6.3 GB of memory down to about 1.2 GB in our test.',
          'The same phone showed that my first select screen didn’t work, because its tilted panel covered the bike. The new one gives the bike the room and puts its figures in a single row.',
        ],
        list: [
          ['A swap', 'used to redraw the whole bike and took up to 2.4 seconds. Now only the new part is drawn, in 0.4 seconds at most.'],
          ['The menu', 'can be used after 1.6 seconds instead of 8.4, on a simulated phone connection.'],
          ['A slow phone', 'gets fewer pixels first and a simpler picture after that, so the race keeps moving.'],
        ],
        pics: [['bik-flow', 'From the menu to a bike, a circuit and the garage.', 'Four phone screens: menu, bike, circuit and garage']],
      },
      {
        h: 'What I’d work on next',
        p: ['Parts should matter more in the race. In our simulated races, grip wins almost everywhere, while handling and shell hardly pay off. I’d like some parts to do something of their own on the road, and each circuit to ask for a different bike.'],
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
