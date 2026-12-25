import type { PlannerTemplate } from '../plannerTypes';

/** Home goal. "Your space" can be a room, a shared shelf or one corner. Tools, power and heat always need an adult. Never change a key after launch. */
export const home: PlannerTemplate = {
  type: 'home',
  titles: ['Make my room and home better', 'Turn my corner into a place I love', 'Learn to look after my home', 'Cook and care for my home'],
  steps: [
    {
      key: 'ho-start', title: 'Know your space',
      parts: [
        {
          key: 'ho-start-look', title: 'Look at your space and choose one corner',
          doneWhen: 'One corner is chosen and you have a photo of how it looks now.',
          tasks: [
            { key: 'ho-start-look-walk', title: 'Walk around your space and write 5 things that bother you', how: ['Your space can be a room, a shared shelf or one corner.', 'Look slowly at the floor, bed, shelf and walls.', 'Write one short line for each thing.'], minutes: 10, small: 'Write 2 things that bother you' },
            { key: 'ho-start-look-photo', title: 'Take 2 photos of your space as it looks now', how: ['Stand at the door and take one photo.', 'Take one close photo of the messiest part.', 'Keep them safe. You will compare them later.'], minutes: 5, small: 'Take 1 photo of the messiest part', count: 2 },
            { key: 'ho-start-look-use', title: 'List 4 things you do in your space', how: ['Think of sleep, study, play and getting ready.', 'Write what is hard about each one.', 'Put a star on the one you do most.'], minutes: 5, small: 'Write the 1 thing you do there most' },
            { key: 'ho-start-look-corner', title: 'Choose 1 small corner to make better first', how: ['Pick a place you can clean in 20 minutes, like a desk or one shelf.', 'If you share it, ask the other person first.', 'Write its name on a page: "My first corner".'], minutes: 5, small: 'Write the name of 1 corner' },
          ],
        },
        {
          key: 'ho-start-tidy', title: 'Tidy your first corner',
          doneWhen: 'Your corner is clean and has only the things you use.',
          tasks: [
            { key: 'ho-start-tidy-empty', title: 'Clear everything out of your corner onto a sheet', how: ['Put an old sheet on the floor or bed.', 'Move every item onto it. Go slowly with things that can break.', 'Look at the empty space for a moment.'], minutes: 10, small: 'Clear only the top of your corner' },
            { key: 'ho-start-tidy-sort', title: 'Sort the things into 3 piles: use, give, throw', how: ['Pick up one item at a time.', 'Ask: "Did I use this in the last 3 months?"', 'Check with a parent before you give or throw anything.'], minutes: 15, small: 'Sort just 10 things' },
            { key: 'ho-start-tidy-wipe', title: 'Clean the empty corner with a dry cloth, then a damp one', how: ['Dust from top to bottom with the dry cloth.', 'Go over it with the damp cloth and let it dry.', 'Keep water away from plugs and wires.'], minutes: 10, small: 'Clean 1 surface with a dry cloth' },
            { key: 'ho-start-tidy-back', title: 'Put back only the things you use', how: ['Put daily things in front.', 'Put the rest behind or below.', 'Take a photo and compare it with your first one.'], minutes: 10, small: 'Put back the 5 things you use most' },
          ],
        },
      ],
    },
    {
      key: 'ho-order', title: 'Give everything a place',
      parts: [
        {
          key: 'ho-order-less', title: 'Clear what you do not need',
          doneWhen: 'Clothes, papers and the floor are sorted, and a give-away bag is ready.',
          tasks: [
            { key: 'ho-order-less-clothes', title: 'Sort your clothes into fits, too small and torn', how: ['Take one shelf or pile at a time.', 'Hold each thing up and choose a pile.', 'Fold the ones that fit and put them back.'], minutes: 20, small: 'Sort 5 clothes' },
            { key: 'ho-order-less-papers', title: 'Sort your old papers and notebooks', how: ['Make 2 piles: keep and finished.', 'Pull out blank pages for rough work.', 'Ask a parent before you recycle the finished pile.'], minutes: 15, small: 'Sort 1 notebook or 10 papers' },
            { key: 'ho-order-less-floor', title: 'Clear the floor under your bed or table', how: ['Pull everything out.', 'Clean the floor with a broom.', 'Put back only what must live there.'], minutes: 15, small: 'Clear just the front part' },
            { key: 'ho-order-less-bag', title: 'Pack a give-away bag and show it to a parent', how: ['Choose clean things that still work.', 'Ask a parent if each one can go.', 'Decide together who could use them.'], minutes: 10, small: 'Pack 2 things to give away' },
          ],
        },
        {
          key: 'ho-order-place', title: 'Make a home for each thing',
          doneWhen: 'Your daily things have fixed places and you can find them fast.',
          tasks: [
            { key: 'ho-order-place-boxes', title: 'Find 3 empty boxes or jars to use for storage', how: ['Look for shoe boxes, tins or jars at home.', 'Ask before you take them.', 'Clean and dry them well.'], minutes: 10, small: 'Find 1 empty box or jar', count: 3 },
            { key: 'ho-order-place-groups', title: 'Put small things into groups, one box for each group', how: ['Try pens, chargers and hair things.', 'Put one group in each box.', 'Keep the boxes where you use them.'], minutes: 10, small: 'Make 1 group and give it a box' },
            { key: 'ho-order-place-labels', title: 'Make a label for each box', how: ['Cut small strips of paper.', 'Write one or two big words on each.', 'Stick them on the front with tape.'], minutes: 10, small: 'Make 1 label' },
            { key: 'ho-order-place-bagspot', title: 'Choose a fixed spot for your school bag, keys and shoes', how: ['Pick places near the door or your bed.', 'Put each thing there now.', 'Tell someone at home where they go.'], minutes: 5, small: 'Choose a fixed spot for your bag' },
          ],
        },
      ],
    },
    {
      key: 'ho-fix', title: 'Fix small things',
      parts: [
        {
          key: 'ho-fix-find', title: 'Find what needs fixing',
          doneWhen: 'You have a short list and an adult has agreed which jobs are safe for you.',
          tasks: [
            { key: 'ho-fix-find-list', title: 'Walk through your home and list 5 small things to fix', how: ['Look for loose handles, torn covers and squeaky doors.', 'Write what and where. Only look, do not repair yet.', 'Leave wires, plugs and gas to adults.'], minutes: 10, small: 'List 2 small things to fix' },
            { key: 'ho-fix-find-agree', title: 'Ask an adult at home which 2 jobs you can do together', how: ['Show your list.', 'Mark each job: safe for me, with an adult, or needs an expert.', 'Circle 2 jobs to start.'], minutes: 10, small: 'Ask an adult about 1 job' },
            { key: 'ho-fix-find-tools', title: 'Make a small fix-it box from things at home', how: ['Look for tape, glue, a needle, thread and a small screwdriver.', 'Ask an adult before you take them.', 'Keep sharp tools with the adult.'], minutes: 10, small: 'Find tape and glue for the box' },
            { key: 'ho-fix-find-learn', title: 'Learn how one job is done before you start it', how: ['Ask an adult to show you, or watch a video together.', 'Write the steps in order.', 'Ask what could go wrong.'], minutes: 15, small: 'Write the first 2 steps of the job' },
          ],
        },
        {
          key: 'ho-fix-repair', title: 'Repair 3 things',
          doneWhen: 'Three small things are repaired and they work.',
          tasks: [
            { key: 'ho-fix-repair-first', title: 'Repair the first thing on your list with an adult', how: ['Keep your tools and steps ready.', 'Do one step, then check it.', 'Test it gently and tick it off.'], minutes: 20, small: 'Prepare the tools for the first job' },
            { key: 'ho-fix-repair-button', title: 'Learn to sew a button with an adult', how: ['Practise on an old cloth first.', 'Go through each hole 4 times.', 'Tie a knot at the back.'], minutes: 20, small: 'Practise 5 simple stitches on old cloth' },
            { key: 'ho-fix-repair-book', title: 'Fix 2 torn books or covers with tape', how: ['Clean the torn edge and line it up.', 'Put the tape on slowly from one end.', 'Press it flat under a heavy book.'], minutes: 10, small: 'Fix 1 torn page', count: 2 },
            { key: 'ho-fix-repair-second', title: 'Fix the second job on your list with an adult', how: ['Read your steps aloud first.', 'Let the adult do any sharp or heavy part.', 'Clean up and take a photo.'], minutes: 20, small: 'Write the steps for the second job' },
          ],
        },
      ],
    },
    {
      key: 'ho-look', title: 'Make it look like you',
      parts: [
        {
          key: 'ho-look-plan', title: 'Plan a cheap new look',
          doneWhen: 'You have a simple drawing, 3 colours and a list of things to make.',
          tasks: [
            { key: 'ho-look-plan-draw', title: 'Draw your space from above with everything in it', how: ['Draw the walls, door and window.', 'Add the bed, table and shelf as boxes.', 'Mark one empty wall or shelf to decorate.'], minutes: 10, small: 'Draw just the wall you will decorate' },
            { key: 'ho-look-plan-colours', title: 'Choose 3 colours that make you feel good', how: ['Look at clothes, magazines and leaves.', 'Put the colours side by side.', 'Use them for everything you make.'], minutes: 5, small: 'Choose 1 main colour' },
            { key: 'ho-look-plan-free', title: 'List 6 things at home you could use to decorate', how: ['Think of old cards, bottles, cloth, string and photos.', 'Ask who owns each one.', 'Tick the ones you may use.'], minutes: 10, small: 'List 2 things you could use' },
            { key: 'ho-look-plan-budget', title: 'Set a small budget for your new look with a parent', how: ['Write what is free and what you would need to buy.', 'Ask a parent what is a fair amount.', 'Cross out anything above it.'], minutes: 10, small: 'Write 1 thing you need and ask its price at home' },
          ],
        },
        {
          key: 'ho-look-make', title: 'Make 4 decorations',
          doneWhen: 'Four things you made are up in your space.',
          tasks: [
            { key: 'ho-look-make-wall', title: 'Make a photo or drawing wall with 6 pictures', how: ['Ask which wall and tape you may use.', 'Lay the pictures on the floor to find a nice order.', 'Put them up at a height you can reach from the floor.'], minutes: 20, small: 'Put up 1 picture' },
            { key: 'ho-look-make-jar', title: 'Turn an old jar into a pen stand or vase', how: ['Clean it and take off the paper.', 'Cover it with paper, thread or paint.', 'Let it dry before you use it.'], minutes: 20, small: 'Clean 1 jar and choose a colour for it' },
            { key: 'ho-look-make-plant', title: 'Start a small plant in a cup or pot', how: ['Ask at home for a cutting. Money plant is easy.', 'Put the stem in clean water, near a window.', 'Change the water twice a week.'], minutes: 15, small: 'Find a sunny spot and a cup for a plant' },
            { key: 'ho-look-make-words', title: 'Write one line that makes you smile and put it up', how: ['Choose your own words, not long ones.', 'Write in big letters with your 3 colours.', 'Put it where you see it each morning.'], minutes: 10, small: 'Write the line on a small note' },
          ],
        },
      ],
    },
    {
      key: 'ho-cook', title: 'Learn to cook simple things',
      parts: [
        {
          key: 'ho-cook-cold', title: 'Make food without heat',
          doneWhen: 'You can make 2 simple things and leave the kitchen clean.',
          tasks: [
            { key: 'ho-cook-cold-rules', title: 'Learn 5 kitchen safety rules from an adult at home', how: ['Ask about knives, gas, hot oil, wet floors and clean hands.', 'Write one rule for each.', 'Put the page in the kitchen.'], minutes: 10, small: 'Learn 2 kitchen safety rules' },
            { key: 'ho-cook-cold-where', title: 'Draw a small map of where things are in your kitchen', how: ['Ask an adult to show you around.', 'Mark salt, spices, plates and dal or rice.', 'Cover the map and test yourself.'], minutes: 10, small: 'Learn where 5 things are' },
            { key: 'ho-cook-cold-snack', title: 'Make a cold snack with an adult', how: ['Try a sandwich, fruit chaat or curd with fruit.', 'Wash your hands and the fruit first.', 'Let the adult help with the knife.'], minutes: 20, small: 'Make 1 glass of lemon water' },
            { key: 'ho-cook-cold-clean', title: 'Clean the kitchen after a meal with someone at home', how: ['Ask which job is yours.', 'Wash or dry the plates, then clean the counter.', 'Put 3 things back in their place.'], minutes: 15, small: 'Clean just the counter' },
          ],
        },
        {
          key: 'ho-cook-warm', title: 'Cook with an adult next to you',
          doneWhen: 'You have cooked one simple dish for your family with an adult.',
          tasks: [
            { key: 'ho-cook-warm-watch', title: 'Watch someone at home cook one dish and write the steps', how: ['Choose a dish you like to eat.', 'Write what goes in, how much and when.', 'Ask how they know it is ready.'], minutes: 20, small: 'Write the list of things that go in' },
            { key: 'ho-cook-warm-help', title: 'Help an adult cook one part of a meal', how: ['Ask for one job, like washing rice or making dough.', 'Do it slowly and ask if it looks right.', 'Stay away from hot oil and steam.'], minutes: 20, small: 'Help by washing the vegetables' },
            { key: 'ho-cook-warm-dish', title: 'Cook one simple dish with an adult next to you', how: ['Try poha, eggs, upma or khichdi.', 'Put everything on the counter before you start.', 'Let the adult handle the gas and hot pots.'], minutes: 30, small: 'Choose the dish and check what you have at home' },
            { key: 'ho-cook-warm-serve', title: 'Give your dish to 2 people at home and ask what to change', how: ['Serve it neatly.', 'Ask: "More salt? Softer? What did you like?"', 'Write one change on your recipe.'], minutes: 10, small: 'Ask 1 person at home what to change', count: 2 },
          ],
        },
      ],
    },
    {
      key: 'ho-routine', title: 'Share the work at home',
      parts: [
        {
          key: 'ho-routine-begin', title: 'Start one family routine',
          doneWhen: 'Your home has one small routine and everyone knows their job.',
          tasks: [
            { key: 'ho-routine-begin-jobs', title: 'List 8 jobs that keep your home running', how: ['Watch for one day and ask at home.', 'Write the job and who does it now.', 'Circle one you could take.'], minutes: 10, small: 'List 3 jobs and who does them' },
            { key: 'ho-routine-begin-talk', title: 'Ask your family to try a 10 minute tidy time', how: ['Choose a calm time, like after dinner.', 'Say: "Can we try this for one week?"', 'Agree on a time that suits most people.'], minutes: 10, small: 'Ask 1 person at home to try it with you' },
            { key: 'ho-routine-begin-chart', title: 'Make a simple job chart for the week', how: ['Write the days on top and names on the side.', 'Let each person choose a job.', 'Put it where everyone can see it.'], minutes: 15, small: 'Write only your own jobs for the week' },
            { key: 'ho-routine-begin-first', title: 'Start the first tidy time today', how: ['Play one song everyone likes.', 'Do your own job first. Do not order others around.', 'Say thank you at the end.'], minutes: 15, small: 'Do your own job for 5 minutes' },
          ],
        },
        {
          key: 'ho-routine-stay', title: 'Keep it going',
          doneWhen: 'The routine has run for 2 weeks and your next corner is chosen.',
          tasks: [
            { key: 'ho-routine-stay-tick', title: 'Check your chart and tick the jobs you did this week', how: ['Be honest. Empty boxes are fine.', 'Look for the day that was hardest.', 'Write one reason.'], minutes: 5, small: "Check only today's job" },
            { key: 'ho-routine-stay-change', title: 'Ask your family what to change in the routine', how: ['Ask: "Is the time right? Is any job too big?"', 'Listen without arguing.', 'Change one thing on the chart.'], minutes: 10, small: 'Ask 1 person at home what to change in it' },
            { key: 'ho-routine-stay-compare', title: 'Compare your first photo with how it looks today', how: ['Take a new photo from the same spot.', 'Put both side by side.', 'Write 3 things that are better.'], minutes: 10, small: 'Write 1 thing that is better now' },
            { key: 'ho-routine-stay-next', title: 'Choose your next corner and write a 3-step plan', how: ['Look at your first list of things that bother you.', 'Pick one that is left.', 'Write what you will clear, clean and add.'], minutes: 10, small: 'Choose the next corner' },
          ],
        },
      ],
    },
  ],
  rhythm: [
    { key: 'ho-rhythm-reset', title: 'Clear your corner and put 10 things back in place', how: ['Set a timer for 10 minutes.', 'Start with the biggest things.', 'Stop when the timer rings.'], minutes: 10, small: 'Put 3 things back in place', count: 10 },
    { key: 'ho-rhythm-dust', title: 'Clean 1 shelf or table properly', how: ['Take everything off it.', 'Go over it with a dry cloth, then a damp one.', 'Put things back neatly.'], minutes: 10, small: 'Clean half of the shelf' },
    { key: 'ho-rhythm-cook', title: 'Cook something simple with an adult', how: ['Choose a dish you know, or one new one.', 'Keep your recipe page next to you.', 'Write one thing you learned.'], minutes: 30, small: 'Prepare the things for the dish' },
    { key: 'ho-rhythm-fix', title: 'Fix 1 small thing with an adult', how: ['Look at your fix list.', 'Agree on who does what.', 'Test it and tick it off.'], minutes: 20, small: 'Add 1 thing to your fix list' },
    { key: 'ho-rhythm-help', title: 'Do 1 job at home that is not yours', how: ['Ask who is tired today.', 'Do one of their jobs well.', 'You do not need to tell everyone.'], minutes: 10, small: 'Help someone at home for 5 minutes' },
    { key: 'ho-rhythm-give', title: 'Find 2 things you no longer use', how: ['Look in one drawer or box.', 'Check that they are clean and work.', 'Ask a parent if you can give them away.'], minutes: 10, small: 'Find 1 thing you no longer use', count: 2 },
    { key: 'ho-rhythm-plant', title: 'Look after your plant', how: ['Touch the soil. Add water only if it feels dry.', 'Take off dry leaves.', 'Turn the pot so all sides get light.'], minutes: 5, small: 'Check if the soil is dry' },
    { key: 'ho-rhythm-new', title: 'Change 1 thing about how your space looks', how: ['Move a picture, a lamp or a box.', 'Ask an adult before you move heavy things.', 'Look from the door. Keep it if you like it.'], minutes: 10, small: 'Move 1 small thing to a better place' },
    { key: 'ho-rhythm-plan', title: 'Pick 3 home jobs for next week', how: ['Look at your list and your chart.', 'Choose one to clean, one to fix, one to make nicer.', 'Write a day next to each.'], minutes: 5, small: 'Pick 1 home job for next week', count: 3 },
  ],
};
