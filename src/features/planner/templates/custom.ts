import type { PlannerTemplate } from '../plannerTypes';

/** The person's own dream: must fit any dream, so it only says "your dream". Never change a key after launch. */
export const custom: PlannerTemplate = {
  type: 'custom',
  titles: ['Make my own dream come true', 'Learn the guitar and play a full song', 'Write and finish my first book', 'Get really good at chess', 'Grow my own small garden'],
  steps: [
    {
      key: 'cu-clear', title: 'Make your dream clear',
      parts: [
        {
          key: 'cu-clear-picture', title: 'Know what you want',
          doneWhen: 'Your dream is written in one clear sentence and hangs where you see it.',
          tasks: [
            { key: 'cu-clear-picture-line', title: 'Write your dream in one clear sentence', how: ['Start with "I want to".', 'Say what you will do or make. Example: "I want to play 3 songs on the guitar."', 'Read it aloud. Change any word that is not clear.'], minutes: 5, small: 'Write your dream in any words you like' },
            { key: 'cu-clear-picture-why', title: 'Write 3 reasons why you want your dream', how: ['Ask yourself: "What will feel good when I can do this?"', 'Write 3 honest reasons, one per line.', 'Circle the strongest one. Read it on hard days.'], minutes: 10, small: 'Write your 1 strongest reason' },
            { key: 'cu-clear-picture-done', title: 'Write 3 signs that will show your dream came true', how: ['Finish this line 3 times: "I will know it worked when I..."', 'Use things you can see or count, like "win 5 chess games" or "eat my own tomato".', 'Tick the sign you want first.'], minutes: 10, small: 'Write 1 sign you can see or count' },
            { key: 'cu-clear-picture-poster', title: 'Draw your dream on one page and put it on a wall', how: ['Draw yourself doing it. Stick figures are fine.', 'Write your dream sentence under the drawing.', 'Put it near your bed or study table.'], minutes: 15, small: 'Draw a quick sketch of your dream' },
          ],
        },
        {
          key: 'cu-clear-path', title: 'Find your starting point',
          doneWhen: 'You know what you can do now and your first 3 small steps.',
          tasks: [
            { key: 'cu-clear-path-now', title: 'Write 3 things you can already do for your dream', how: ['Think of skills, things you own and people who can help.', 'Example for a garden: a sunny spot, 2 old pots, a grandmother who knows plants.', 'Write "I have" in front of each one.'], minutes: 5, small: 'Write 1 thing you can already do', levels: ['beginner', 'tried'] },
            { key: 'cu-clear-path-ask', title: 'Ask 2 people at home how they learned something hard', how: ['Choose family members. Ask: "What was hard at first?"', 'Ask: "What helped you to keep going?"', 'Write their best tip in your notebook.'], minutes: 10, small: 'Ask 1 person at home for a learning tip', count: 2 },
            { key: 'cu-clear-path-parts', title: 'Split your dream into 5 smaller parts', how: ['Write your dream at the top of a page.', 'Below it, write 5 parts. For a book: idea, people, plan, pages, cover.', 'Number them in the order you will do them.'], minutes: 15, small: 'Write the first 2 parts of your dream' },
            { key: 'cu-clear-path-need', title: 'List what you need and what you can get for free', how: ['Write each thing your dream needs.', 'Tick what you have, can make, or can get from family or the school library.', 'Show the rest to a parent. Start with the ticked things.'], minutes: 10, small: 'List 3 things you need to start' },
          ],
        },
      ],
    },
    {
      key: 'cu-skill', title: 'Learn the first skill',
      parts: [
        {
          key: 'cu-skill-find', title: 'Choose what to learn first',
          doneWhen: 'One first skill is chosen and you have a good place to learn it from.',
          tasks: [
            { key: 'cu-skill-find-list', title: 'List 5 small skills your dream needs', how: ['Think of what people who do this can do.', 'Make each skill small. For guitar: hold it, press a string, play 1 chord.', 'Put a star on the easiest one.'], minutes: 10, small: 'List 2 small skills your dream needs' },
            { key: 'cu-skill-find-pick', title: 'Pick 1 skill to learn in the next 2 weeks', how: ['Look at your list. Ask: "Which one do I need before the others?"', 'Circle just that one.', 'Write it on a paper with the date 2 weeks from now.'], minutes: 5, small: 'Pick the easiest skill on your list' },
            { key: 'cu-skill-find-source', title: 'Find 1 good book or video that teaches your first skill', how: ['Try the library, a teacher, or a video search with a parent.', 'Read or watch the first 5 minutes. Is it clear for a beginner?', 'Write its name in your notebook, and use only this one for now.'], minutes: 15, small: 'Write the names of 2 places where you could learn' },
            { key: 'cu-skill-find-helper', title: 'Ask 1 person you know who is good at this for a first tip', how: ['Ask your parents who in the family or at school can do this.', 'Ask that person: "What should a beginner learn first?"', 'Write the answer and say thank you.'], minutes: 10, small: 'Ask a parent who could help you' },
          ],
        },
        {
          key: 'cu-skill-learn', title: 'Try the skill until it feels easier',
          doneWhen: 'You have practised the skill 3 times and can show it once without help.',
          tasks: [
            { key: 'cu-skill-learn-first', title: 'Learn the first small bit and try it 5 times', how: ['Open your book or video at the start.', 'Copy the first bit slowly, one time.', 'Do it 4 more times. Mistakes are normal.'], minutes: 15, small: 'Try the first small bit 2 times', levels: ['beginner', 'tried'] },
            { key: 'cu-skill-learn-steps', title: 'Write the skill as 4 short steps in your own words', how: ['Close the book or video first.', 'Write what you do first, next, then and last.', 'Open it again and fix any step you missed.'], minutes: 10, small: 'Write the first 2 steps from memory', levels: ['beginner', 'tried'] },
            { key: 'cu-skill-learn-hard', title: 'Practise only the hardest bit for 10 minutes', how: ['Find the bit where you always stop or make a mistake.', 'Do only that bit, very slowly.', 'Go a little faster only after 3 good tries.'], minutes: 10, small: 'Practise the hardest bit 3 times, slowly' },
            { key: 'cu-skill-learn-teach', title: 'Teach the skill to 1 person at home', how: ['Show each step slowly and say what you are doing.', 'Let the person ask questions.', 'Write any question you could not answer. Learn that next.'], minutes: 10, small: 'Explain 1 step of the skill to someone at home' },
          ],
        },
      ],
    },
    {
      key: 'cu-tiny', title: 'Make a tiny first version',
      parts: [
        {
          key: 'cu-tiny-plan', title: 'Plan something very small',
          doneWhen: 'You know exactly what tiny thing you will make and when.',
          tasks: [
            { key: 'cu-tiny-plan-idea', title: 'Write 3 tiny things you could finish in one week', how: ['Make them really small: 1 tune, 1 page, 1 pot, 1 short game.', 'Write 3 ideas for your own dream.', 'Cross out any idea that needs more than a week.'], minutes: 10, small: 'Write 1 tiny thing you could finish this week' },
            { key: 'cu-tiny-plan-choose', title: 'Choose 1 tiny thing and write what "finished" means', how: ['Pick the one you feel like starting today.', 'Write: "It is finished when..." Example: "when the story has an ending".', 'Keep it small. You can make a bigger one later.'], minutes: 5, small: 'Choose your tiny thing and circle it' },
            { key: 'cu-tiny-plan-tools', title: 'Collect everything you need in one place', how: ['Read your idea and list the things it needs.', 'Find them at home. Ask before you use things that are not yours.', 'Put them in one box, bag or folder.'], minutes: 10, small: 'Put the 2 most needed things in one place', levels: ['beginner', 'tried'] },
            { key: 'cu-tiny-plan-small-steps', title: 'Write 5 steps to finish your tiny thing', how: ['Start each step with a doing word, like draw, write, plant or play.', 'Each step should take 15 minutes or less.', 'Put a small box to tick next to each step.'], minutes: 10, small: 'Write only the first step' },
          ],
        },
        {
          key: 'cu-tiny-make', title: 'Make it and finish it',
          doneWhen: 'Your tiny first version is finished, even if it is not perfect.',
          tasks: [
            { key: 'cu-tiny-make-start', title: 'Start your tiny thing and do step 1', how: ['Keep your phone and other things away.', 'Do step 1 from your list.', 'Tick the box and leave everything ready for next time.'], minutes: 15, small: 'Work on step 1 for 5 minutes' },
            { key: 'cu-tiny-make-middle', title: 'Work on the next step for 20 minutes', how: ['Look at your list and pick the next open box.', 'Set a timer for 20 minutes and do only this step.', 'Stuck? Write the problem down and do the part you can.'], minutes: 20, small: 'Work on the next step for only 5 minutes' },
            { key: 'cu-tiny-make-finish', title: 'Finish your tiny thing today, even if it is not perfect', how: ['Do the last open steps on your list.', 'Leave out anything extra.', "Write today's date on it or next to it. You made it!"], minutes: 25, small: 'Finish 1 last open step' },
            { key: 'cu-tiny-make-look', title: 'Write 2 things you like and 1 thing to change next time', how: ['Look at, read, play or listen to what you made.', 'Write 2 things that went well.', 'Write 1 change, starting with "Next time I will..."'], minutes: 5, small: 'Write 1 thing you like about it' },
          ],
        },
      ],
    },
    {
      key: 'cu-weekly', title: 'Practise every week',
      parts: [
        {
          key: 'cu-weekly-time', title: 'Make practice a habit',
          doneWhen: 'Your practice days are set and you have finished your first 3 sessions.',
          tasks: [
            { key: 'cu-weekly-time-days', title: 'Choose 3 practice days and a time for each', how: ['Look at your school and tuition times.', 'Pick 3 free times you can keep, like "after my evening snack".', 'Tell your family, so they can help you keep them.'], minutes: 5, small: 'Choose 1 practice day and time' },
            { key: 'cu-weekly-time-place', title: 'Make a small practice place at home', how: ['Choose a quiet corner with good light.', 'Keep the things for your dream there, ready to use.', 'Put your dream drawing where you can see it.'], minutes: 15, small: 'Clear 1 small spot for your practice things' },
            { key: 'cu-weekly-time-chart', title: 'Make a chart with 12 boxes for your next 12 sessions', how: ['Draw 12 boxes on one page.', 'Write a small treat after box 6 and box 12, like choosing the family movie.', 'Colour one box after each session.'], minutes: 10, small: 'Draw 6 boxes for your next 6 sessions' },
            { key: 'cu-weekly-time-session', title: 'Do 1 full session: warm up, learn, then have fun', how: ['Spend 3 minutes on something easy.', 'Spend 10 minutes on something new or hard.', 'Use the last 5 minutes for the part you enjoy most.'], minutes: 20, small: 'Do the easy warm up and one hard bit' },
          ],
        },
        {
          key: 'cu-weekly-better', title: 'Get better in small steps',
          doneWhen: 'You can name 2 things that are better than last month.',
          tasks: [
            { key: 'cu-weekly-better-study', title: 'Look at 1 great example and write 3 things to learn from it', how: ['Pick work by someone you like: a song, a story, a game, a garden.', 'Go through it slowly, 2 times.', 'Write 3 things they do well. Choose one to try.'], minutes: 15, small: 'Write 1 thing you like in a great example' },
            { key: 'cu-weekly-better-copy', title: 'Copy 1 small part of a great example to learn from it', how: ['Pick a very small part: 1 line, 1 move, 1 pattern.', 'Do it the same way they did.', 'This is only for learning. Use what you learned in your own work.'], minutes: 15, small: 'Copy the smallest part you can find' },
            { key: 'cu-weekly-better-weak', title: 'List 3 mistakes you often make and fix 1 today', how: ['Think of your last few sessions.', 'Write 3 mistakes that come again and again.', 'Pick the easiest and practise it the right way 5 times.'], minutes: 15, small: 'Write 1 mistake and how to fix it' },
            { key: 'cu-weekly-better-compare', title: 'Compare your work today with your first try', how: ['Do or make something small now.', 'Put it next to your first tiny version, or remember how that felt.', 'Write 2 things that are better and 1 thing to practise.'], minutes: 10, small: 'Write 1 thing you do better than on day one' },
          ],
        },
      ],
    },
    {
      key: 'cu-show', title: 'Show people you know',
      parts: [
        {
          key: 'cu-show-ready', title: 'Get ready to show it',
          doneWhen: 'One piece is ready to show and 2 people know when.',
          tasks: [
            { key: 'cu-show-ready-select', title: 'Choose 1 thing to show and practise it 2 times', how: ['Pick something you can do well, not the hardest thing.', 'Go through it from start to end, 2 times.', 'Do not stop for small mistakes.'], minutes: 15, small: 'Choose the thing you will show' },
            { key: 'cu-show-ready-intro', title: 'Write 3 lines to say before you show it', how: ['Line 1: what it is.', 'Line 2: why you made it or learned it.', 'Line 3: what was hard. Then say all 3 aloud.'], minutes: 10, small: 'Write 1 line that says what it is' },
            { key: 'cu-show-ready-invite', title: 'Invite 2 family members to see it on a fixed day', how: ['Pick a day and time when they are free.', 'Say it takes only 10 minutes.', 'Write the time on a small card for them.'], minutes: 5, small: 'Invite 1 family member', count: 2 },
            { key: 'cu-show-ready-show', title: 'Show it to your family and enjoy it', how: ['Say your 3 lines first.', 'Show what you made or what you can do.', 'Say thank you, and ask what they liked best.'], minutes: 15, small: 'Show 1 small part to someone at home' },
          ],
        },
        {
          key: 'cu-show-improve', title: 'Use what people tell you',
          doneWhen: 'You showed 3 friends or relatives and made one change from their tips.',
          tasks: [
            { key: 'cu-show-improve-questions', title: 'Write 3 questions that help you to improve', how: ['Try: "Which part did you like most?"', 'Try: "Where did you get lost or bored?" and "What should I try next?"', 'Leave out questions with a yes or no answer.'], minutes: 5, small: 'Write 1 question that helps you to improve' },
            { key: 'cu-show-improve-friends', title: 'Show it to 3 friends or relatives and ask your questions', how: ['Show it at school, or at home when a parent is there.', 'Ask your questions and listen without arguing.', 'Write what they say in their own words.'], minutes: 20, small: 'Show 1 friend and ask 1 question', count: 3 },
            { key: 'cu-show-improve-sort', title: 'Sort their tips into "do now", "later" and "no"', how: ['Read all the tips once.', 'Put a tip in "do now" if 2 people said it or you agree with it.', 'It is your dream, so you can say no to a tip.'], minutes: 10, small: 'Pick the 1 tip that helps you most' },
            { key: 'cu-show-improve-fix', title: 'Make 1 change from your "do now" list', how: ['Pick the tip that is quickest to do.', 'Change only that one thing.', 'Show the change to the person who gave you the tip.'], minutes: 20, small: 'Start the change and work for 5 minutes' },
          ],
        },
      ],
    },
    {
      key: 'cu-big', title: 'Finish one bigger piece',
      parts: [
        {
          key: 'cu-big-build', title: 'Plan and build the bigger piece',
          doneWhen: 'You have a plan with 4 weekly goals and more than half is done.',
          tasks: [
            { key: 'cu-big-build-idea', title: 'Choose 1 bigger piece to finish in 4 weeks', how: ['Think bigger than your tiny version: 1 full song, 1 long story, 5 plants, 1 full game.', 'Pick the one that excites you most.', 'Write what "finished" means for it.'], minutes: 10, small: 'Write 2 ideas for a bigger piece' },
            { key: 'cu-big-build-plan', title: 'Plan 4 small goals, 1 for each week', how: ['Draw 4 boxes, one for each week.', 'Write one goal in each: start, build, finish, make it better.', 'Keep week 4 light, as things often take longer.'], minutes: 15, small: 'Write only the goal for week 1' },
            { key: 'cu-big-build-start', title: 'Make the first part of your bigger piece', how: ['Look at your goal for week 1.', 'Pick the smallest part you can finish now.', 'Work on it, then write what comes next.'], minutes: 25, small: 'Work on the first part for 5 minutes' },
            { key: 'cu-big-build-half', title: 'Check your plan and fix it if you are late', how: ['Tick everything that is done.', 'Too much left? Make the piece smaller, not your sleep.', 'Write the next 3 things to do, in order.'], minutes: 10, small: 'Mark what is done and circle the next job' },
          ],
        },
        {
          key: 'cu-big-finish', title: 'Finish it and be proud',
          doneWhen: 'Your bigger piece is finished, shown to your family and saved.',
          tasks: [
            { key: 'cu-big-finish-last', title: 'List everything left and finish 1 thing on the list', how: ['Write all the small jobs that are still open.', 'Cross out the ones nobody will miss.', 'Do the easiest one right now.'], minutes: 25, small: 'List the 3 most important jobs left' },
            { key: 'cu-big-finish-check', title: 'Check the whole piece from start to end and fix 2 things', how: ['Go through it slowly, like someone who sees it for the first time.', 'Note each problem, but do not stop.', 'Then fix the 2 biggest ones.'], minutes: 20, small: 'Check the first part and fix 1 thing' },
            { key: 'cu-big-finish-party', title: 'Show your bigger piece to your family', how: ['Pick a time after dinner or on a Sunday.', 'Tell them how you began and how long it took.', 'Ask someone to take a photo of you with it.'], minutes: 20, small: 'Show 1 family member your finished piece' },
            { key: 'cu-big-finish-next', title: 'Write 3 things you learned and your next dream step', how: ['Read your first dream sentence again.', 'Write 3 things you can do now that you could not do then.', 'Write one new thing you want to try next.'], minutes: 10, small: 'Write 1 thing you learned' },
          ],
        },
      ],
    },
  ],
  rhythm: [
    { key: 'cu-week-warm', title: 'Practise the basics of your dream for 10 minutes', how: ['Pick 2 basic things you learned at the start.', 'Do each one slowly and well.', 'Stop while it still feels good.'], minutes: 10, small: 'Practise 1 basic thing for 5 minutes' },
    { key: 'cu-week-new', title: 'Learn 1 new small thing for your dream', how: ['Open your book or video at the next part, or ask someone who knows.', 'Learn just one new thing.', 'Try it 3 times today.'], minutes: 15, small: 'Read or watch 5 minutes about something new' },
    { key: 'cu-week-make', title: 'Make 1 tiny new thing in 20 minutes', how: ['Set a timer for 20 minutes.', 'Make something small from start to end.', 'Stop when the timer rings and write the date on it.'], minutes: 20, small: 'Start a tiny new thing and work for 5 minutes' },
    { key: 'cu-week-weak', title: 'Practise the 1 thing you find hardest right now', how: ['Say what is hard in one line.', 'Do it very slowly, 5 times.', 'Write if it felt easier at the end.'], minutes: 10, small: 'Try the hard thing 2 times, slowly' },
    { key: 'cu-week-show', title: 'Show 1 person at home what you did this week', how: ['Pick your favourite thing from the week.', 'Show it in 2 minutes.', 'Ask: "What should I try next?"'], minutes: 5, small: 'Tell someone at home 1 thing you learned' },
    { key: 'cu-week-old', title: 'Improve 1 old piece of your work', how: ['Pick something you made or learned some weeks ago.', 'Find one thing you can do better now.', 'Change it and keep the old one too, if you can.'], minutes: 20, small: 'Look at 1 old piece and write what to change' },
    { key: 'cu-week-star', title: 'Watch or read 1 thing by someone great at this', how: ['Choose a person your parents are fine with.', 'Look for one clever thing they do.', 'Write it down and try it in your next session.'], minutes: 15, small: 'Write 1 question you would ask a great person' },
    { key: 'cu-week-log', title: 'Write 3 lines about your week in your dream notebook', how: ['Line 1: what I did.', 'Line 2: what was hard.', 'Line 3: what I will do next.'], minutes: 5, small: 'Write 1 line about your week' },
    { key: 'cu-week-tidy', title: 'Clean and sort your practice things', how: ['Put everything back in its place.', 'Fix or list anything that is broken or missing.', 'Leave the first thing for next time on top.'], minutes: 10, small: 'Put 3 things back in their place' },
    { key: 'cu-week-goal', title: 'Set 1 small goal for next week', how: ['Look at your last goal. Did it fit in one week?', 'Write one new goal that you can finish.', 'Write the days when you will work on it.'], minutes: 5, small: "Write next week's goal in 5 words" },
  ],
};
