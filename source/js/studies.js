// The full case studies, by project code. Each has facts, figures and sections; a section is a heading, paragraphs,
// an optional list of [name, text] and pictures [file in media/study, caption, description for screen readers].
export const VIDEO = { 'ioi-build': [800, 458], 'emb-card': [420, 716], 'emb-splash': [640, 512], 'stp-redeem': [394, 700], 'frg-qilin': [640, 480], 'frg-wyrm': [640, 480], 'frg-mech': [640, 480] };

export const STUDIES = {

  CC4: {
    facts: [['Time', '12 to 16 months']],
    figures: [['30 to 70%', 'case completion at one organisation'], ['3.3 to 4.4', 'ease of creating a case, rated by coaches'], ['60+', 'variables in the Employability Index']],
    sections: [
      {
        h: 'A platform for career coaches',
        p: [
          'CC4 is the platform that career coaches at Workforce Singapore use to help more than 50,000 job seekers find work. Before the rework, coaches spent too much of their day feeding it.',
          'They typed the same details into several systems, had no overview of their clients or what was due, and had nowhere quick to look up an unfamiliar industry.',
        ],
        pics: [['cc4-what', 'What a job seeker goes through, from entry to placement.', 'Diagram of the five steps in CC4: entry, assessment, appointment, coaching and placement']],
      },
      {
        h: 'Designing with the coaches',
        p: [
          'We put our printed journey maps and wireframes on the wall. Coaches corrected them, drew their own dashboards and voted, which showed us the problems most of them shared.',
          'Their drawings asked for more than one screen could hold, so we built a single information architecture from what they had in common.',
        ],
        pics: [['cc4-workshop', 'Journey maps and dashboards, marked up by coaches.', 'Photos of printed wireframes covered in handwriting and sticky notes'], ['cc4-ia', 'From the coaches’ drawings to one shared structure.', 'Raw drawings, the structures taken from them and the combined information architecture']],
      },
      {
        h: 'Keeping what we learned',
        p: ['Some improvements took over a year to ship, so our notes had to last. We built a research repository that links every observation to the insight it supports, so anyone could look up why we had decided something.'],
        pics: [['cc4-repo', 'Observations on the left, the insight they add up to on the right.', 'Tagged photos of workshop notes next to a written insight with its evidence']],
      },
      {
        h: 'A redesign that won two more years',
        p: ['I turned the shared structure into a concept for the whole platform and presented it to the group director at Workforce Singapore. They backed it and renewed the project for two years, focused on looking up unfamiliar jobs, cutting admin and giving coaches advice based on data.'],
        pics: [['cc4-before', 'The page as it was, and the proposal.', 'Two versions of a client page side by side, labelled present and proposal']],
      },
      {
        h: 'Role Informer Tool',
        p: ['A coach enters a job title and gets the salary range, skills, industry outlook and related jobs. It combines live search with a language model, so each part can be traced to its source. Coaches at NTU and SG Enable were interested in using it too.'],
        pics: [['cc4-rit', 'Looking up a job before a session.', 'Slide with the Role Informer Tool search form and its results for a financial analyst']],
      },
      {
        h: 'Upcoming tasks and banners',
        p: [
          'Coaches lose track of follow-ups when they have many clients. Now they see what is due at login, and banners inside each case say what is missing. We refined these with A/B tests and unmoderated tests on Maze.',
          'We also connected FormSG and the appointment system, so clients can book and fill in assessments themselves.',
        ],
        pics: [['cc4-tasks', 'Everything that is due, in one list.', 'Upcoming tasks table with example clients'], ['cc4-banners', 'Heat maps from the banner tests.', 'Slide with test results for the banners']],
      },
      {
        h: 'Employability Index',
        p: ['Our data scientists built a model, using more than 60 variables, that estimates how likely someone is to find a job within 90 days. The screen shows what is helping, what is in the way and what the client can change.'],
        pics: [['cc4-index', 'The score, what it is made of, and what to do about it.', 'Slide showing an employability score, a radar chart and written explanations']],
      },
      {
        h: 'Why an earlier AI feature failed',
        p: ['The Career Health Index was doing badly, and the first idea was to improve its model. Research pointed elsewhere: coaches did not trust a score they could not question. We redesigned it so they could check, overrule and add to it. Satisfaction with the feature rose from 56.8% to 70%, and with its interface from 57.1% to 76.7%.'],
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
          'Clients expect their coach to know their field, and no one can know them all. Coaches spent about 27 minutes per client looking things up and still went in unsure. Their tools returned job listings and long blocks of text.',
          'I led the UX from proof of concept to rollout: interviews, surveys, dashboard design and testing with coaches and the public.',
        ],
        pics: [['ioi-board', 'A coach’s dashboard, built from modules.', 'Industry Occupation Insights with a list of modules and an industry trends chart']],
      },
      {
        h: 'Two tools that fell short',
        p: [
          'Our first tool used a language model to suggest related jobs. Coaches didn’t want suggestions. They wanted to understand the industry.',
          'The second was the Role Informer Tool in [[CC4|CC4]]. Few used it, because it took too long to make sense of during a session. So we stopped adding features and looked at how coaches decide with a client in front of them.',
        ],
        pics: [['ioi-survey', 'What coaches told us, sorted by stage and type.', 'Charts from the feedback repository']],
      },
      {
        h: 'Three signals',
        p: ['We boiled public employment data down to demand, growth and stability, each marked high, mid or low. A coach can tell in seconds if an industry is worth raising, and explain the rating.'],
        pics: [['ioi-signals', 'How each signal is rated.', 'Table of what high, mid and low mean for demand, growth and stability'], ['ioi-graph', 'The employment data behind the ratings. Graph by Christine Yong, data engineer.', 'Scatter plot of employment change by industry size']],
      },
      {
        h: 'Coaches build their own dashboard',
        p: ['Each insight is a module: trends, salaries, career paths, skills. Coaches pick the ones they need, save the layout and share it live. We could have automated the choice, and decided against it to keep the coach in charge.'],
        pics: [['ioi-build', 'Adding a module to an empty dashboard.', 'Screen recording of an industry module being added to the dashboard'], ['ioi-widgets', 'Six of the modules.', 'Career path, related roles, occupation, industry, personality and skills modules']],
      },
      {
        h: 'The working prototype',
        p: ['Two modules from the prototype dashboard, running on sample data. One sets out a route from a current role to a target role. The other shows how much Industry 4.0 changes each job.'],
        pics: [['ioi-proto-path', 'Career path module.', 'A current role and a target role beside a map of three career tracks'], ['ioi-proto-map', 'Job transformation map.', 'Three cards for high, medium and low impact job roles']],
      },
      {
        h: 'What changed',
        p: [
          'Research per client went from 27 minutes to 10. 94.4% of coaches found the tool easy to use, 83.4% said it made them more effective, and Workforce Singapore’s ACE division asked for a faster rollout.',
          'Other answers were less flattering. Most coaches had not noticed the time saved, rated usefulness 2.75 out of 5 and used it only with some clients. Next time I would design for that from the start.',
        ],
      },
      {
        h: 'What I took from it',
        p: ['Coaches trusted the dashboard because they could see where every number came from. That led to what I now research at NYU: how much a system can do for people before they lose their say in it.'],
      },
      {
        h: 'Where it could go',
        p: ['Not yet built: a coach describes a session in plain words and gets a first layout, arranged only from checked data. The open question is whether that takes less effort than dragging it into place.'],
      },
    ],
  },

  C18: {
    facts: [['Time', '180 days']],
    figures: [['2 months', 'to ship the referral module and the fee calculator'], ['3', 'reusable design patterns'], ['7', 'new components']],
    sections: [
      {
        h: 'Getting the team organised',
        p: ['CC4’s design files and our research both needed order. I wrote a 90-day plan, the team agreed to it, and this is what we got done in the first 180 days.'],
        pics: [['c18-files', 'The first audit: which screens existed and which were out of date.', 'Spreadsheet tracking the status of each Figma file']],
      },
      {
        h: 'Two plugins',
        p: [
          'We kept forgetting our page naming rules, so I wrote a small Figma plugin that creates and names the pages for a new sprint.',
          'The second, [[MRK|Markers]], tags screens so you can search them, turn a set from green to red when something changes, and see what is where. It was approved for the Figma Community.',
        ],
        pics: [['c18-marker', 'Searching for a marker.', 'The Markers plugin open over a referral form in Figma']],
      },
      {
        h: 'One file for work, one for the truth',
        p: ['We split the design file in two: a working file by sprint, which can be messy, and a main file by feature, which holds only what has been checked. I also cleaned up the library with 7 new components and patterns for search, empty states and terms.'],
        pics: [['c18-workflow', 'How work moved between the library, the main file and a sprint’s working file.', 'Design workflow diagram: the design library feeds the main branch, each sprint starts a working file and tracker, and changes return to the main branch at the end'], ['c18-library', 'Components in the main file.', 'Library page with transaction and case components']],
      },
      {
        h: 'Research that others could follow',
        p: ['I introduced A/B and unmoderated usability tests, wrote a guide to each method for product owners, and kept a wiki of what we tested and decided for the next designer.'],
        pics: [['c18-guide', 'The guide for product owners.', 'Guide to A/B testing, card sorting, surveys, usability tests and focus groups']],
      },
      {
        h: 'What shipped',
        p: ['In two months we designed, tested and shipped the referral module and a new course fee calculator, working from user flows I drew with the developers.'],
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
        p: ['hi!Carnival was Singtel’s first game, in the hi! app for prepaid customers. Many were migrant workers with different languages, some new to mobile games, so it needed one button and no instructions. As one of two designers I did the concept, interface, backgrounds, animation and music. Darryl drew the fish and hi!Buddy.'],
        pics: [['hcv-screens', 'From the app to the first catch.', 'Twelve screens of the finished game']],
      },
      {
        h: 'The first idea failed',
        p: ['Our first prototype asked you to tap when a moving line reached the yellow part. We built it in Unity, tested it, and only half of the people understood it.'],
        pics: [['hcv-first', 'The first version. Half of our testers did not understand it.', 'Wireframes of the first game with a red line on a bar']],
      },
      {
        h: 'Then we went fishing',
        p: ['Everyone knows how fishing works. Tap, the hook goes up, and you catch what it touches. Every tester understood it on the first try.'],
        pics: [['hcv-test', 'The fishing prototype.', 'Prototype with a hook, fish and a large tap button']],
      },
      {
        h: 'Learning by playing',
        p: ['The first round is a safe room where you try until you catch a fish. Only then does the game ask for a leaderboard name and show your tickets, drawn as an icon so there is nothing to translate.'],
        pics: [['hcv-safe', 'The safe room.', 'First screen of the tutorial with a hook and one button']],
      },
      {
        h: 'A reason to come back',
        p: ['You get new bait every day, and some fish give you extra. A banner in the app explains the game the first time you see it and shrinks after that.'],
        pics: [['hcv-loop', 'The daily loop.', 'Diagram: collect bait, fish, catch a fish, invite friends, earn more bait'], ['hcv-banner', 'The banner, full size and shrunk.', 'The hi! app with the hi!Carnival banner at the top']],
      },
      {
        h: 'Going underwater',
        p: ['Opening the game sinks the app into the sea, animated in CSS so it runs on any phone. I drew the storyboard, interface and backgrounds.'],
        pics: [['hcv-story', 'The storyboard.', 'Pencil sketches of eleven moments in the game'], ['hcv-final', 'All screens.', 'Overview of the final screens on a dark background']],
      },
      {
        h: 'Results',
        p: ['People played 2.2 million times in two months, monthly active users rose 20%, and the project won the Singtel CEO Award for Innovation and Engagement. It returned for Christmas, Valentine’s Day and Chinese New Year, with an ang bao fish. It was the first project of my career.'],
      },
    ],
  },

  STP: {
    facts: [['Time', '3 months'], ['Team', 'With a design director and a product director']],
    figures: [['97%', 'finished onboarding'], ['200', 'people surveyed']],
    sections: [
      {
        h: 'Walk, and get mobile data',
        p: ['StepUp, made with the insurer AIA, gave Singtel customers mobile data for walking. It was the first service in the MySingtel app unrelated to phones, and AIA needed names, genders and dates of birth. I designed the onboarding, prototypes and animation.'],
        pics: [['stp-board', 'Working out the pitch on a whiteboard.', 'Whiteboard with sketches of the first screens']],
      },
      {
        h: 'What people wanted',
        p: ['We surveyed 200 people. Free data was a strong reason to join, and people aged 40 to 60 already knew wellness apps. With the design and product directors I cut onboarding to what it really had to ask.'],
      },
      {
        h: 'The banner that was too modest',
        p: ['My first banner took as little room as possible, and testers missed the point of it. They wanted to see their steps, so the final banner is bigger and shows your progress.'],
        pics: [['stp-first', 'First version.', 'Four versions of a small banner in the MySingtel app'], ['stp-banner', 'Final version, before and after joining.', 'Two app screens, one with an invitation and one with a step count']],
      },
      {
        h: 'Three ways to ask for your details',
        p: [
          'We tested three designs. The playful one looked out of place at Singtel, and large brand graphics distracted people. We chose one question per screen.',
          'I had also built a sliding scale for weight and was sure it would be fun. Five testers found it inaccurate and slower than typing, so I dropped it.',
        ],
        pics: [['stp-one', 'Cute and playful.', 'Sign-up screens with animal faces'], ['stp-two', 'Brand graphics.', 'Sign-up screens with a large red shape'], ['stp-three', 'One question per screen. This one shipped.', 'Eight plain sign-up screens with small illustrations']],
      },
      {
        h: 'Learning by claiming a reward',
        p: ['Normally you reach a milestone before you can claim anything. I suggested a 1GB voucher at the end of onboarding, so people learned rewards by claiming one.'],
        pics: [['stp-redeem', 'From sign-up to the first reward.', 'Screen recording of the onboarding and the first voucher'], ['stp-reward', 'Notifications, vouchers and a little confetti.', 'Seven screens that show progress and rewards']],
      },
      {
        h: 'Results',
        p: ['97% of those who started onboarding finished it. I still use what I learned from the weight scale: an interaction has to earn its place.'],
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
          'In my first month at Singtel, my boss asked me to get everyone to agree on a button. There were three, and I naively thought the designers only needed to talk. It did not go as planned.',
          'A year later a new director had three of us start a design system. Only then did I see the real problem: thirty designers couldn’t see each other’s work, and the same component had different names in design and code.',
        ],
        pics: [['emb-workshop', 'Three days with designers and developers, on one wall.', 'Wall covered with coloured sticky notes sorted into columns']],
      },
      {
        h: 'Building the first version',
        p: ['After a workshop, we made app and web components, published them every sprint and wrote a guide for each.'],
        pics: [['emb-cards', 'A page of the guide.', 'Guide page for a card component with rules for its use']],
      },
      {
        h: 'Two sprints on a grey line',
        p: [
          'I once spent two sprints getting five designers to agree on the grey of a divider. I don’t recommend it.',
          'A RACI chart made decisions faster, but at our 90-day retrospective people said they felt shut out. They were right. We had been keeping the system to ourselves.',
        ],
      },
      {
        h: 'Opening it up',
        p: ['We put unfinished work on a shared board for comments, I suggested a newsletter each sprint, and I wrote copy guidelines and templates with the copywriters.'],
        pics: [['emb-news', 'The newsletter.', 'Ember newsletter listing completed and current work'], ['emb-wip', 'The board for work in progress.', 'A design with comments from other designers']],
      },
      {
        h: 'Single, married or complicated',
        p: ['“Atoms” and “molecules” confused people, so I described components by how attached they are. Married ones stay as they are, complicated ones change in parts, single ones mix freely. People remembered it.'],
        pics: [['emb-legend', 'The legend from the guide.', 'Slide explaining married, complicated and single components']],
      },
      {
        h: 'Motion',
        p: ['Motion was my main part. Our one-off animations didn’t match, so I sorted interactions into five groups that designers could use without inventing motion.'],
        pics: [['emb-groups', 'The five groups.', 'Slide with buttons and links, small controls, clickables, forms and complex interactions'], ['emb-card', 'A card opens into a page.', 'Animation of a photo card growing into a full page']],
      },
      {
        h: 'Hello in every language',
        p: ['I also designed a splash screen where Singtel’s dots draw “hello” in several languages, kept light with Lottie. The team changed before it reached the app.'],
        pics: [['emb-splash', 'The dots at work.', 'Animation of dots drawing a greeting on red'], ['emb-hello', 'Hello, namaste, 你好.', 'Three greetings in white on red']],
      },
      {
        h: 'Where it is now',
        p: ['After a year a trailer introduced Ember to the 80 engineers, and more began to contribute. After a reorganisation the development team took it over, and many components are still in use. It taught me to listen to other designers, even when it was hard to hear.'],
      },
    ],
  },

  RRM: {
    facts: [['Time', '10 weeks']],
    sections: [
      {
        h: 'News apps feel the same',
        p: ['Most news apps are endless feeds, and saved articles are never opened again. I looked at what people do with a newspaper: pick one, stack a few, sit down to read, and cut out what they want to keep or share.'],
        pics: [['rrm-cover', 'The Reading Room.', 'Title slide with the app on a phone']],
      },
      {
        h: 'A room to read in',
        p: ['Set a goal, join a reading group or ask an expert. Articles can become a short quiz for language learners or to check understanding.'],
      },
      {
        h: 'A sidebar that keeps up',
        p: ['A timeline of short updates runs beside the article, with icons for photo, interview, breaking news and eyewitness.'],
        pics: [['rrm-side', 'Updates next to the article.', 'Phone with an article and a timeline, next to a legend of four icons']],
      },
      {
        h: 'Clips and stacks',
        p: ['Cut out a paragraph, add a note and stack it with others. A clip sent to a friend leads to the whole article.'],
      },
      {
        h: 'Where it got to',
        p: ['The Reading Room stayed a concept, taken as far as a prototype.'],
      },
    ],
  },

  REL: {
    facts: [['Made of', '3D print, servo motors, OLED, camera'], ['Shown at', 'IDM Summer Showcase, 2026'], ['Shortlisted', 'Design X Edge']],
    sections: [
      {
        h: 'Old myths in new machines',
        p: [
          'A reliquary holds something sacred. Cyber Reliquary is a series of zines and objects that does this for the myths behind technology. The Singularity borrows from the Bible’s end of the world, and fear of AI turning on its makers is as old as the Enuma Elish. I put these stories under glass to ask why we still live by them.',
        ],
      },
      {
        h: 'The Witness',
        p: ['Ezekiel’s angel is a wheel of fire covered in eyes, and it begins with “do not be afraid”. Look at the Witness and it folds its wings and shuts its eye, while the camera keeps following your face. We have given cameras what those texts gave to God: they see everything and never look back.'],
      },
      {
        h: 'Drawing the angel',
        p: ['I started with ink, then tried many outlines, looking for one that felt old and engineered at once.'],
        pics: [['rel-sketch', 'The first sketch.', 'Loose ink drawing of an eye with wings and limbs'], ['rel-forms', 'Trying out forms.', 'Sheet of black wing and body shapes'], ['rel-wings', 'A later version, with the eye in the middle.', 'Symmetrical black silhouette with six wings around an eye']],
      },
      {
        h: 'Building it',
        p: ['I modelled it and printed the wings in parts. A round screen is the eye and servos move the wings. A laptop finds faces in the camera picture and tells the ESP32 when to close and open.'],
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
          'In Blade Runner 2049, Ana Stelline designs memories by turning dials and looking. I hoped image generators would feel like that. Instead I typed a sentence, got one picture, and had to roll again if a detail was wrong.',
          'Designers need precision, and many choices can’t be put into words. So I asked AI to help me build the machine: parts and rules that make creatures, where every result traces back to something I can change.',
        ],
      },
      {
        h: 'Who does what',
        p: ['I draw the parts and judge the results, and Claude writes the code with me. Inside the tool, rules do most of the work. AI has one job: in Compose, it can put a creature together, only from parts I drew.'],
        pics: [['frg-map', 'The six steps, and who acts in each: me, the AI, or the rules.', 'Table of the steps Tank, Sketch, Compose, Solid, Shade and Release, with rows for you, AI and rules. The AI row is filled only at Compose']],
      },
      {
        h: 'It started with walking',
        p: ['The first creatures walked, sharing one piece of code that places each foot. The qilin and Centiwyrm looked alive because the drawings suggested how to move. Later walkers built from loose parts moved correctly and looked terrible, which sent me back to drawing.'],
        pics: [['frg-qilin', 'The qilin, from a model I made in Blender.', 'Green line creature like a deer walking over a grid'], ['frg-wyrm', 'The Centiwyrm. Its legs step in waves.', 'Long segmented green creature walking over a grid'], ['frg-mech', 'A walker with thigh, shin and foot from the kit.', 'Four-legged line machine walking over a grid']],
      },
      {
        h: 'Tank and Sketch',
        p: ['In the tank, 44 species hunt, school and spin cocoons by themselves. For a new creature I pick up to six drawings, and their parts become its only kit.'],
        pics: [['frg-tank', 'The tank, with 211 creatures alive.', 'Dark 3D scene with small glowing creatures over a wireframe seabed and a list of species'], ['frg-sketch', 'Six drawings picked, 79 parts in the kit.', 'Grid of white line drawings of creatures, six of them marked, with a panel of parts']],
      },
      {
        h: 'Compose',
        p: [
          'Shuffle, Remix or Claude assembles a mirrored body from the kit. This one came from Shuffle: 18 parts from three species. I called it the Lantern veil ray.',
          'Then it’s my turn. Selecting a part opens six options picked to be far apart, an idea from a 1997 paper called Design Galleries. After three swaps, the ray drew on six species.',
        ],
        pics: [['frg-compose', 'The ray as Shuffle made it.', 'Symmetrical line drawing of a winged creature with a long tail on a grid'], ['frg-bloom', 'One wing selected, after three swaps.', 'The same creature with one wing highlighted and sliders for its place, size and turn']],
      },
      {
        h: 'Solid and Shade',
        p: ['A rule turns each outline into a solid and keeps the drawn line as its edge. I can overrule it, then choose material, veins and colours. It took several rounds with Claude before the solids stopped looking like plastic.'],
        pics: [['frg-thick', 'Body made solid, wings left as lines.', 'Grey 3D creature whose wings are thin outlines'], ['frg-copper', 'Dark glass with fungus.', 'The creature in dark brown glass with copper-coloured veins'], ['frg-shell', 'Shell with rust.', 'The creature in glossy copper with rust stains']],
      },
      {
        h: 'Release',
        p: ['I name the creature, set its temperament and release it. A minute later one of my rays had caught a Fin Puffer. Nobody animated that; it comes from the rules of the tank.'],
        pics: [['frg-release', 'Ready to go: six light-seekers.', 'The finished creature seen from above, with settings for motion, name and temperament'], ['frg-prey', 'The ray holding a Fin Puffer.', 'Close view in the tank of the ray, joined by a dashed line to a round pink creature marked caught']],
      },
      {
        h: 'The same idea for buildings and screens',
        p: [
          'Spire Forge uses the same drawn parts for lighthouses, hives and shrines.',
          'Layout Lab points the method at app screens, where generated interfaces usually invent components. Here the kit is the app’s real tiles and rules decide what comes first. Select a tile and six versions open beside it.',
        ],
        pics: [['frg-spire', 'Spire Forge.', 'Tool with sliders beside a green line drawing of a tall ornate lighthouse'], ['frg-lab', 'Layout Lab, with six versions of one screen.', 'A phone screen of a health app next to six smaller variations: the same data as three other components, then position, size and emphasis changes']],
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
          'I had designed three motorbikes and wanted to do more than look at them. In Bike garage you swap a part and feel the difference on the road, within a weight limit.',
          'I set the direction, drew the first race display, picked references and judged every round. Claude wrote the code and modelled parts from my briefs.',
        ],
      },
      {
        h: 'How a bike is put together',
        p: ['Every bike has thirteen slots, every part fits every frame, and swapped parts move with you to a new frame.'],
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
          'There is no shop and nothing to unlock. Weight is the only limit, so a big engine means giving something up. Weight, width and armour are measured from the 3D parts; power, wheels and springs are set by hand.',
          'Together they give five scores: top speed, launch, grip, handling and shell. You see what a part would change, and how far over weight you are, before you fit it.',
        ],
        pics: [['bik-over', 'Too heavy for its frame. The bar turns gold.', 'Teal motorbike in the garage with a warning about its weight and a panel of paint colours'], ['bik-swaps', 'Six builds with different parts.', 'Six side views of motorbikes with different engines and exhausts']],
      },
      {
        h: 'Fifty-eight parts, one family',
        p: [
          'The parts had to look like one workshop made them: open trusses against closed blocks, faceted housings against round coils. The metal stays raw, and orange and copper only mean heat or movement.',
          'We looked up how real engines, dampers and brakes work. The shapes, codes and markings are our own.',
        ],
        pics: [['bik-parts', 'Some of the bolt-on parts, photographed in one studio.', 'Grid of small 3D engines, exhausts, springs, hubs and lamps in white, grey and orange']],
      },
      {
        h: 'An interface that works like the bike',
        p: ['The slots are hexagons, laid out where they sit on the bike, with the fitted part in the middle and its relatives around it. Cells never move. Crimson means selected, gold means changed or too much.'],
        list: [
          ['From my Forge', 'came the honeycomb: tap a neighbour and the two trade places.'],
          ['From my Spine Lock animation', 'came the crimson, the lines that draw themselves to a part, and the lock that closes when it lands.'],
          ['From Cyberpunk 2077 and Armored Core 6', 'came the idea of one hard limit for the whole build. Their look stayed out.'],
        ],
        pics: [['bik-kit', 'The game has a page where you can try each piece of its interface.', 'Page titled The interface, taken apart like the bike, with a map of hexagons']],
      },
      {
        h: 'Lit like a film',
        p: ['I wanted a film scene: a dark studio, cold ceiling light, a coral glow and a wet floor. The first interface used embossed metal frames. I had them replaced with light on clear glass, so the bike is the only heavy thing on screen.'],
        pics: [['bik-run', 'One of five delivery runs, at night in the rain.', 'Motorbike riding towards the camera through a dark wet city']],
      },
      {
        h: 'Reading a circuit',
        p: ['The three circuits are a wet city at night, a sea bridge at first light and a dry basin at dusk. Before a race the game simulates a lap with your bike and colours the map: blue is flat out, violet cornering, red braking.'],
        pics: [['bik-circuit', 'Amber dust, with the lap laid out flat below it.', 'Dark map with one glowing route in blue, violet and red, numbered corners and a speed profile'], ['bik-maps', 'The three circuits on a phone, and the map in the race.', 'Four phone screens, three circuit maps and a race']],
      },
      {
        h: 'The display, twice',
        p: [
          'The first race used the display I had drawn: glowing panels, a map and a dial. It looked good in a still, but on my phone it covered the road.',
          'We redrew it as thin lines. On an upright phone you read in the sky and touch in the bottom corners, and the road stays clear. I also asked for a camera behind the bike, now the first view.',
        ],
        pics: [['bik-first', 'The first version, from the saddle.', 'Race through a night city with large glowing blue panels in the corners'], ['bik-race', 'The second version, from behind.', 'Two riders on a wet city track with a thin line display'], ['bik-hud', 'On a phone.', 'Two phone screens of a race, one on a bridge and one in a desert']],
      },
      {
        h: 'It crashed on my phone',
        p: [
          'The garage worked on a computer and closed itself on my iPhone. Every hexagon used one large sheet of part pictures, and Safari’s engine copied it for each cell. One small picture per part cut memory in our test from 6.3 GB to about 1.2 GB.',
          'My first select screen also failed there, its tilted panel covering the bike. The new one gives the bike the room.',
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
        p: ['Parts should matter more in the race. In simulations, grip wins almost everywhere and handling and shell hardly pay off. I’d like some parts to act on the road and each circuit to ask for a different bike.'],
      },
    ],
  },

};
