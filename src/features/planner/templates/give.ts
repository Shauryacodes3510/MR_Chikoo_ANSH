import type { PlannerTemplate } from '../plannerTypes';

/** Helping goal. Always with a parent or teacher. Things are collected only from people the family or school knows, never cash. Never change a key after launch. */
export const give: PlannerTemplate = {
  type: 'give',
  titles: ['Help people and make a difference', 'Do something good for my neighbourhood', 'Help animals near me', 'Help other children to learn', 'Make my school kinder'],
  steps: [
    {
      key: 'gi-cause', title: 'Choose one cause',
      parts: [
        {
          key: 'gi-cause-notice', title: 'Notice who needs help',
          doneWhen: 'You have a list of real needs that you saw yourself.',
          tasks: [
            { key: 'gi-cause-notice-list', title: 'List 6 problems you have seen around you', how: ['Think of home, school, your street and animals.', 'Write what you saw, not what you guess.', 'Put a star on any you saw this week.'], minutes: 10, small: 'List 2 problems you have seen' },
            { key: 'gi-cause-notice-watch', title: 'Look for litter, waste or unsafe spots on your way to school', how: ['Go the way you always go, with whoever takes you.', 'Remember 3 things you see.', 'Write them when you reach a safe place.'], minutes: 10, small: 'Write 1 problem you remember from the way' },
            { key: 'gi-cause-notice-ask', title: 'Ask 3 people at home or school what help is needed near you', how: ['Ask family, a teacher or a classmate.', 'Say: "What small thing would make life easier here?"', 'Write their words.'], minutes: 15, small: 'Ask 1 person at home what help is needed', count: 3 },
            { key: 'gi-cause-notice-good', title: 'Find 2 people you know who help others', how: ['Think of a teacher, a relative or a school helper.', 'Write what they do and for whom.', 'Write one thing you could copy.'], minutes: 10, small: 'Write 1 person who helps others and how', count: 2 },
          ],
        },
        {
          key: 'gi-cause-pick', title: 'Pick the one you care about',
          doneWhen: 'Your cause is one clear sentence and an adult knows about it.',
          tasks: [
            { key: 'gi-cause-pick-mark', title: 'Compare your 3 best causes with marks', how: ['Give each one marks from 1 to 5.', 'Ask: Do I care? Can I help safely? Is it near me?', 'Add the marks.'], minutes: 10, small: 'Choose 2 causes and say which you care about more' },
            { key: 'gi-cause-pick-line', title: 'Write your cause in one sentence', how: ['Copy this: "I want to help ___ so that ___."', 'Example: "I want to help young children so that they enjoy reading."', 'Read it aloud.'], minutes: 5, small: 'Fill in only the first blank' },
            { key: 'gi-cause-pick-adult', title: 'Tell a parent or teacher about your cause', how: ['Read your sentence to them.', 'Ask: "Will you guide me?"', 'Agree what you may do alone and what needs an adult.'], minutes: 10, small: 'Tell a parent your cause in one line' },
            { key: 'gi-cause-pick-page', title: 'Make a first page for your helping notebook', how: ['Write your cause at the top.', 'Add the name of your adult guide.', 'Draw a picture of how things could look.'], minutes: 10, small: 'Write your cause on a clean page' },
          ],
        },
      ],
    },
    {
      key: 'gi-learn', title: 'Understand the need',
      parts: [
        {
          key: 'gi-learn-facts', title: 'Learn the facts',
          doneWhen: 'You know 5 facts and 3 things that really help.',
          tasks: [
            { key: 'gi-learn-facts-know', title: 'Write what you know and what you do not know', how: ['Make 2 columns.', 'Be honest. A guess goes in the second column.', 'Circle the most important thing to find out.'], minutes: 10, small: 'Write 2 things you want to find out' },
            { key: 'gi-learn-facts-read', title: 'Read about your cause for 15 minutes', how: ['Use a library book, a newspaper, or search with a parent.', 'Write 5 facts in your own words.', 'Write where each one came from.'], minutes: 15, small: 'Find 1 fact about your cause' },
            { key: 'gi-learn-facts-helps', title: 'Find 3 things that really help', how: ['Read or ask what people have already tried.', 'Write what worked and why.', 'Mark the ones a student can do.'], minutes: 15, small: 'Find 1 thing that really helps', count: 3 },
            { key: 'gi-learn-facts-harm', title: 'Write 3 mistakes a helper could make', how: ['Example: giving things nobody needs, or touching street animals.', 'Ask a parent or teacher for one more.', 'Write what to do instead.'], minutes: 10, small: 'Write 1 mistake to avoid', count: 3 },
          ],
        },
        {
          key: 'gi-learn-talk', title: 'Listen to people who know',
          doneWhen: 'You have talked to 2 people and know what they need most.',
          tasks: [
            { key: 'gi-learn-talk-questions', title: 'Write 5 kind questions about your cause', how: ['Start with What, When or How.', 'Ask what people need, not what is wrong with them.', 'Read them aloud to check they sound kind.'], minutes: 10, small: 'Write 2 kind questions' },
            { key: 'gi-learn-talk-expert', title: 'Talk to a teacher or relative who knows about your cause', how: ['Ask your questions one by one.', 'Listen more than you talk.', 'Write the best advice.'], minutes: 15, small: 'Ask a teacher 1 question about your cause' },
            { key: 'gi-learn-talk-near', title: 'Talk to 1 person who faces the problem, with a parent or teacher', how: ['Choose someone your family or school knows.', 'Ask: "What would help you most?"', 'Say thank you. Do not promise anything.'], minutes: 15, small: 'Write what you would like to ask them' },
            { key: 'gi-learn-talk-need', title: 'Write the top need in one line', how: ['Read all your notes.', 'Find the thing people said most.', 'Finish this: "What they need most is ___."'], minutes: 5, small: 'Circle the need you heard most' },
          ],
        },
      ],
    },
    {
      key: 'gi-small', title: 'Help in small ways',
      parts: [
        {
          key: 'gi-small-home', title: 'Begin at home',
          doneWhen: 'You have done 4 helpful things at home for your cause.',
          tasks: [
            { key: 'gi-small-home-ideas', title: 'List 5 helpful things you can do at home', how: ['Think of saving water, sorting waste, or helping a younger child.', 'Keep only those that fit your cause.', 'Star the easiest one.'], minutes: 10, small: 'List 2 helpful things for home' },
            { key: 'gi-small-home-first', title: 'Do the easiest one today', how: ['Ask a parent if it is fine.', 'Do it from start to end.', 'Write what happened.'], minutes: 15, small: 'Prepare what you need for it' },
            { key: 'gi-small-home-habit', title: 'Turn one helpful act into a daily habit', how: ['Join it to something you do each day, like brushing.', 'Put a note where you will see it.', 'Tick a box each day for a week.'], minutes: 5, small: 'Write the note and put it up' },
            { key: 'gi-small-home-family', title: 'Ask 1 person at home to join your habit', how: ['Show them your ticks.', 'Tell them why it matters to you.', 'Let them do it their own way.'], minutes: 5, small: 'Show your notebook to someone at home' },
          ],
        },
        {
          key: 'gi-small-school', title: 'Help at school or near home',
          doneWhen: "You have helped 3 times outside your own home, with an adult's yes.",
          tasks: [
            { key: 'gi-small-school-kind', title: 'Help 1 classmate with something small', how: ['Notice who is stuck, new or alone.', 'Ask: "Would you like some help?"', 'If they say no, that is fine.'], minutes: 10, small: 'Say hello to a classmate who is alone' },
            { key: 'gi-small-school-teacher', title: 'Ask a teacher which small job needs a helper', how: ['Try the library, plants, notice board or younger classes.', 'Offer one fixed time.', 'Write the day and time.'], minutes: 5, small: 'Write what you will say to the teacher' },
            { key: 'gi-small-school-do', title: 'Do the school job once and note how it went', how: ['Be on time.', 'Ask how they want it done.', 'Write one thing that could be easier.'], minutes: 20, small: 'Do the first 5 minutes of the job' },
            { key: 'gi-small-school-near', title: 'Help one neighbour with a small thing, with a parent', how: ['Choose someone your family knows well.', 'Take a parent along.', 'Carry a bag, water plants or read something aloud.'], minutes: 20, small: 'Ask a parent which neighbour may like some help' },
          ],
        },
      ],
    },
    {
      key: 'gi-team', title: 'Do it with friends',
      parts: [
        {
          key: 'gi-team-gather', title: 'Build a small team',
          doneWhen: 'Three or more people have joined and each has a job.',
          tasks: [
            { key: 'gi-team-gather-invite', title: 'Invite 3 friends or classmates to help', how: ['Tell them your cause in one line.', 'Say how much time it takes.', 'A no is fine. Ask someone else.'], minutes: 10, small: 'Invite 1 friend to help', count: 3 },
            { key: 'gi-team-gather-plan', title: 'Choose one activity your team can do in 1 hour', how: ['Try a clean-up, a reading hour, posters or water bowls for birds.', 'Check that it meets the top need.', 'Pick one that is safe and free.'], minutes: 15, small: 'Write 2 activities your team could do' },
            { key: 'gi-team-gather-yes', title: 'Ask a parent or teacher to agree and to be there', how: ['Tell them what, where and when.', 'Ask what could go wrong.', 'Change the plan if they say so.'], minutes: 10, small: 'Write your plan in 3 lines for a parent' },
            { key: 'gi-team-gather-jobs', title: 'Give each friend one clear job', how: ['Write all the jobs first.', 'Let people choose what they like.', 'Write names next to the jobs.'], minutes: 10, small: 'List the jobs that need to be done' },
          ],
        },
        {
          key: 'gi-team-act', title: 'Do your activity',
          doneWhen: 'The activity is done and you know what went well.',
          tasks: [
            { key: 'gi-team-act-things', title: 'Collect the things you need for the day', how: ['Make a list, like gloves, bags, books or colours.', 'Look at home and school first.', 'Ask a parent before you buy anything.'], minutes: 15, small: 'List the things you need' },
            { key: 'gi-team-act-poster', title: 'Make a small poster for the activity', how: ['Write what, when and which adult is in charge.', 'Use few words and big letters.', 'Ask a teacher or parent where it may go.'], minutes: 20, small: 'Write the words for the poster' },
            { key: 'gi-team-act-day', title: 'Do the activity with your team and an adult', how: ['Start with a 1 minute hello and safety rules.', 'Take a short break in the middle.', 'Leave the place clean.'], minutes: 30, small: 'Prepare the place with 1 friend' },
            { key: 'gi-team-act-after', title: 'Ask your friends what went well and what to change', how: ['Let everyone say one good thing.', 'Then one thing to change.', 'Write both and thank them.'], minutes: 10, small: 'Write 1 thing that went well' },
          ],
        },
      ],
    },
    {
      key: 'gi-collect', title: 'Collect useful things',
      parts: [
        {
          key: 'gi-collect-plan', title: 'Plan your collection',
          doneWhen: 'You know who needs what, and an adult has agreed to the plan.',
          tasks: [
            { key: 'gi-collect-plan-who', title: 'Choose who will get the things, with a parent or teacher', how: ['Pick a school, shelter or group the adult already knows.', 'Let the adult ask what they need.', 'Write their answer.'], minutes: 15, small: 'Ask a parent which place could use some help' },
            { key: 'gi-collect-plan-list', title: 'Write a list of 5 useful things to collect', how: ['Use only what they asked for.', 'Try books, pencils, clean clothes or old newspapers.', 'Write "Things only, no money" on top.'], minutes: 10, small: 'Write the 2 most useful things' },
            { key: 'gi-collect-plan-rules', title: 'Write 4 rules for what you accept', how: ['Example: clean, working, not torn, not expired.', 'Say where people can leave things.', 'Ask an adult to check it.'], minutes: 10, small: 'Write 2 rules for what you accept' },
            { key: 'gi-collect-plan-box', title: 'Make a collection box with a label', how: ['Use a strong carton.', 'Write what you collect and the last date.', 'Ask where it may stand at home or school.'], minutes: 20, small: 'Find a strong box' },
          ],
        },
        {
          key: 'gi-collect-give', title: 'Collect, sort and give',
          doneWhen: "The things have reached people who need them, with an adult's help.",
          tasks: [
            { key: 'gi-collect-give-ask', title: 'Ask 5 people you know for one thing from your list', how: ['Ask family, relatives, friends or classmates.', 'Show the list and say who it is for.', 'Say thank you, even for a no.'], minutes: 20, small: 'Ask 1 person at home for one thing', count: 5 },
            { key: 'gi-collect-give-sort', title: 'Sort everything you collected', how: ['Check each thing with your rules.', 'Put the same things together.', 'Clean what is dusty.'], minutes: 20, small: 'Sort 5 things' },
            { key: 'gi-collect-give-pack', title: 'Pack and count the things', how: ['Use clean bags or boxes.', 'Write what is inside on each one.', 'Write the total in your notebook.'], minutes: 15, small: 'Count what you have so far' },
            { key: 'gi-collect-give-hand', title: 'Give the things, with a parent or teacher', how: ['Go with your adult at a time that suits everyone.', 'Hand them over with a smile and no fuss.', 'Ask before you take any photo of people.'], minutes: 30, small: 'Plan the day with a parent' },
          ],
        },
      ],
    },
    {
      key: 'gi-keep', title: 'Look back and keep going',
      parts: [
        {
          key: 'gi-keep-back', title: 'Look back',
          doneWhen: 'You can say what changed and what you learned.',
          tasks: [
            { key: 'gi-keep-back-count', title: 'Count what you and your team have done', how: ['Write hours, things given and people who joined.', 'Use only true numbers.', 'Circle the one you are proud of.'], minutes: 10, small: 'Count only the hours you helped' },
            { key: 'gi-keep-back-changed', title: 'Ask 2 people at school or home what changed', how: ['Ask someone who was there.', 'Ask: "What helped? What did not?"', 'Write both answers.'], minutes: 10, small: 'Ask 1 person at home what they noticed', count: 2 },
            { key: 'gi-keep-back-story', title: 'Write the story of your work in 10 lines', how: ['Begin with the problem you saw.', 'Say what you did and what you learned.', 'Leave out names of people you helped.'], minutes: 15, small: 'Write the first 3 lines' },
            { key: 'gi-keep-back-thank', title: 'Write a thank-you note to 3 people who helped', how: ['Say what each person did.', 'Say what it made possible.', 'Give the notes by hand.'], minutes: 15, small: 'Write 1 thank-you note', count: 3 },
          ],
        },
        {
          key: 'gi-keep-next', title: 'Make it last',
          doneWhen: 'You have a monthly plan and someone to share the work.',
          tasks: [
            { key: 'gi-keep-next-choose', title: 'Choose what to keep, change and stop', how: ['Make 3 columns.', 'Put each thing you did in one of them.', 'Keep only what you have time for.'], minutes: 10, small: 'Choose 1 thing to keep doing' },
            { key: 'gi-keep-next-month', title: 'Plan one helpful act for each of the next 3 months', how: ['Look at exams and holidays first.', 'Write one small act for each month.', 'Check the plan with your adult.'], minutes: 10, small: 'Plan 1 helpful act for next month' },
            { key: 'gi-keep-next-teach', title: 'Teach a friend or classmate how to do your job', how: ['Write the steps.', 'Do it together once.', 'Next time, let them lead.'], minutes: 20, small: 'Write the steps in 3 lines' },
            { key: 'gi-keep-next-talk', title: 'Tell your class or family about your cause in 2 minutes', how: ['Ask your teacher for a time, or do it at dinner.', 'Say the problem, what you did and how to join.', 'Practise once before.'], minutes: 15, small: 'Practise the first line aloud' },
          ],
        },
      ],
    },
  ],
  rhythm: [
    { key: 'gi-rhythm-act', title: 'Do 1 small helpful act for your cause', how: ['Choose from your list.', 'Ask an adult if you need to go out.', 'Write one line about it.'], minutes: 15, small: 'Choose the act and prepare for it' },
    { key: 'gi-rhythm-learn', title: 'Learn 1 new fact about your cause', how: ['Use a book, a newspaper, or search with a parent.', 'Write it in your own words.', 'Tell it to someone at home.'], minutes: 10, small: 'Read 1 old fact and say it aloud' },
    { key: 'gi-rhythm-thank', title: 'Thank 1 person who helps others', how: ['Choose a teacher, a cleaner at school or a relative.', 'Say what you noticed.', 'A small note is nice too.'], minutes: 5, small: 'Write 1 line of thanks' },
    { key: 'gi-rhythm-listen', title: 'Ask 1 person you know what they need this week', how: ['Ask family, a friend or a classmate.', 'Listen first.', 'Offer one small thing you can really do.'], minutes: 10, small: 'Ask someone at home: "Can I help you?"' },
    { key: 'gi-rhythm-clean', title: 'Clean 1 small shared place with a friend or adult', how: ['Try a classroom corner, stairs or a garden bed.', 'Wear gloves for rubbish. Leave glass and sharp things.', 'Wash your hands after.'], minutes: 20, small: 'Clean 1 desk or shelf that others use' },
    { key: 'gi-rhythm-useful', title: 'Find 3 useful things at home to give away', how: ['Check they are clean and working.', 'Ask a parent if they can go.', 'Put them in your box.'], minutes: 15, small: 'Find 1 useful thing to give away', count: 3 },
    { key: 'gi-rhythm-team', title: 'Talk with your team of friends for 10 minutes', how: ['Ask what each person did.', 'Ask what is hard.', 'Choose the next small act together.'], minutes: 10, small: 'Tell 1 friend what is next' },
    { key: 'gi-rhythm-page', title: "Write this week's page in your helping notebook", how: ['Write what you did.', 'Write how it felt.', 'Write what to do better.'], minutes: 5, small: 'Write 1 line about this week' },
    { key: 'gi-rhythm-plan', title: "Plan next week's helpful act with a parent or teacher", how: ['Look at your month plan.', 'Pick a day and a time.', 'Write what you need to carry.'], minutes: 5, small: 'Choose the day for your next helpful act' },
  ],
};
