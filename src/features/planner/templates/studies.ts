import type { PlannerTemplate } from '../plannerTypes';

/** Studies goal. Never change a key after launch. */
export const studies: PlannerTemplate = {
  type: 'studies',
  titles: ['Get better marks this year', 'Get strong in my weakest subject', 'Be ready for my exams without panic'],
  steps: [
    {
      key: 'su-weak', title: 'Find your weak spots',
      parts: [
        {
          key: 'su-weak-list', title: 'List what you know and what you do not',
          doneWhen: 'Every chapter of 2 subjects has a green, yellow or red mark.',
          tasks: [
            { key: 'su-weak-list-feel', title: 'Write all your subjects and give each a comfort mark out of 10', how: ['10 means "I could teach it". 1 means "I feel lost".', 'Write the first number that comes to mind.', 'Circle the 2 lowest subjects.'], minutes: 5, small: 'Circle the 2 subjects that feel hardest', levels: ['beginner', 'tried'] },
            { key: 'su-weak-list-colour', title: 'Mark every chapter of your hardest subject green, yellow or red', how: ['Open the contents page of the book.', 'Green: I can solve it. Yellow: half sure. Red: lost.', 'No colour pens? Write G, Y or R.'], minutes: 10, small: 'Mark only the first 5 chapters' },
            { key: 'su-weak-list-second', title: 'Make a green, yellow and red list for your second hardest subject', how: ['Copy the chapter names into your notebook.', 'Read one heading inside each chapter before you decide.', 'Count how many reds you have.'], minutes: 15, small: 'List only the red chapters you already know about' },
          ],
        },
        {
          key: 'su-weak-proof', title: 'Check with real questions',
          doneWhen: 'You have tried 5 questions each from 3 weak chapters.',
          tasks: [
            { key: 'su-weak-proof-old', title: 'Find 5 questions you lost marks on in old tests', how: ['Take out any old test paper or checked notebook.', 'Copy the 5 questions and their chapter names.', 'Next to each, write: forgot, did not understand, or careless.'], minutes: 10, small: 'Find 2 questions you lost marks on' },
            { key: 'su-weak-proof-red', title: 'Try 5 end-of-chapter questions from a red chapter, book closed', how: ['Pick the first 5 short questions.', "Write what you can. Blank answers are fine, they're useful clues.", 'Check with the book and note your score.'], minutes: 20, small: 'Try 2 questions from a red chapter' },
            { key: 'su-weak-proof-yellow', title: 'Test 2 yellow chapters with 5 questions each', how: ['Do 5 questions from the first, then 5 from the second.', 'Give yourself 1 mark for each right answer.', '4 or 5 right: make it green. Less than 3: make it red.'], minutes: 30, small: 'Test 1 yellow chapter with 2 questions' },
            { key: 'su-weak-proof-green', title: 'Check a green chapter with its 3 hardest questions', how: ['Go to the last questions of the exercise.', 'Solve them without notes.', 'If you miss 2 or more, change green to yellow.'], minutes: 20, small: 'Check a green chapter with 1 hard question', levels: ['doing'] },
          ],
        },
        {
          key: 'su-weak-choose', title: 'Choose where to start',
          doneWhen: '3 chapters are written in the order you will study them.',
          tasks: [
            { key: 'su-weak-choose-ask', title: 'Ask a teacher or an older student you know which topics matter most', how: ['Ask in class or with a parent: "Which 3 topics come again and again?"', 'Write them down in the same order.', 'Match them with your red chapters.'], minutes: 10, small: 'Write the question you will ask your teacher' },
            { key: 'su-weak-choose-three', title: 'Pick 3 chapters to fix first', how: ['Choose red ones that carry many marks.', 'Put one easier chapter first, for a quick win.', 'Number them 1, 2 and 3.'], minutes: 5, small: 'Pick just the first chapter to fix' },
            { key: 'su-weak-choose-dates', title: 'Write a finish date next to each of your 3 chapters', how: ['Look at your school test dates.', 'Give each chapter about one week.', 'Leave 2 empty days for surprises.'], minutes: 10, small: 'Write a date for chapter 1' },
          ],
        },
      ],
    },
    {
      key: 'su-slot', title: 'Fix a daily slot',
      parts: [
        {
          key: 'su-slot-time', title: 'Find your best time',
          doneWhen: 'You have picked one study time and told your family.',
          tasks: [
            { key: 'su-slot-time-day', title: 'Write what you did in each hour of yesterday', how: ['Start from when you woke up.', 'Write school, travel, food, phone, play and sleep.', 'Circle 2 places where 20 minutes was free.'], minutes: 10, small: 'Write only the hours after school', levels: ['beginner', 'tried'] },
            { key: 'su-slot-time-try', title: 'Study 10 minutes in the morning and 10 in the evening, and compare', how: ['Do the same kind of work both times.', 'After each, write how fresh you felt from 1 to 5.', 'The higher number is your time.'], minutes: 20, small: 'Study for 5 minutes in the morning and rate it' },
            { key: 'su-slot-time-fix', title: 'Choose one study time and tell your family', how: ['Tie it to something you do daily, like "after my evening snack".', 'Write it on paper: "I study at ___."', 'Ask your family to keep that time quiet if they can.'], minutes: 5, small: 'Write your study time on paper' },
            { key: 'su-slot-time-hard', title: 'Move your hardest subject to the time you feel most awake', how: ['Look at last week and find your freshest study time.', 'Put the hardest subject there for 5 days.', 'Move easy reading or copying to a tired time.'], minutes: 5, small: 'Write which subject goes in your best time', levels: ['doing'] },
          ],
        },
        {
          key: 'su-slot-place', title: 'Set up your place',
          doneWhen: 'Your spot is ready and the phone has its own place.',
          tasks: [
            { key: 'su-slot-place-clean', title: 'Set up one study spot with only 4 things on it', how: ['Any corner, table or floor mat works.', 'Keep book, notebook, pen and water. Move the rest away.', 'Sit there once and check the light.'], minutes: 10, small: 'Clear the spot and put your pen and notebook there' },
            { key: 'su-slot-place-phone', title: 'Choose a phone parking place away from your study spot', how: ['Pick another room, or give it to a family member.', 'Use a wall clock for time instead.', 'Test it for one 10 minute study round.'], minutes: 10, small: 'Put the phone in another room for 5 minutes' },
            { key: 'su-slot-place-bag', title: "Pack a study kit for tomorrow's session", how: ['Decide the chapter and page now.', 'Keep the book open at that page, with paper and pen.', 'Tomorrow, sit down and start at once.'], minutes: 5, small: 'Write the page number you will start from' },
          ],
        },
        {
          key: 'su-slot-streak', title: 'Do it 5 days in a row',
          doneWhen: 'Your chart has 5 ticks for 5 study days.',
          tasks: [
            { key: 'su-slot-streak-chart', title: 'Draw a 5-day chart and tick your first study day', how: ['Draw 5 boxes and write the dates.', 'Study one 15 minute round, then tick box 1.', 'Stick the chart near your study spot.'], minutes: 20, small: 'Draw the chart and study for 3 minutes' },
            { key: 'su-slot-streak-rounds', title: 'Do 2 rounds of 10 minutes with a 3 minute break', how: ['Write one target for each round, like "read page 20".', 'In the break, stand, drink water and skip the phone.', 'Write if you met each target.'], minutes: 25, small: 'Do 1 round of 5 minutes with one target', levels: ['beginner', 'tried'] },
            { key: 'su-slot-streak-long', title: 'Finish one 25 minute round without getting up', how: ['Keep water and everything you need close.', 'When a thought comes, write it on a slip and go back.', 'Count the slips at the end. Try for fewer tomorrow.'], minutes: 30, small: 'Do one 5 minute round with a distraction slip', levels: ['tried', 'doing'] },
            { key: 'su-slot-streak-backup', title: 'Write a backup plan for busy days', how: ['List 2 things that usually break your study time.', 'For each, write: "If this happens, I will study at ___."', 'Choose a tiny 5 minute task for very bad days.'], minutes: 5, small: 'Write 1 "If this happens, I will..." line' },
          ],
        },
      ],
    },
    {
      key: 'su-learn', title: 'Learn one chapter at a time',
      parts: [
        {
          key: 'su-learn-map', title: 'See the whole chapter first',
          doneWhen: 'Your first chapter is split into small topics on one page.',
          tasks: [
            { key: 'su-learn-map-scan', title: 'Look through your first chapter and write all its headings', how: ['Turn every page. Read only headings, pictures and boxes.', 'Write the headings in order.', 'Put a question mark on the ones that look new.'], minutes: 10, small: 'Write the first 3 headings' },
            { key: 'su-learn-map-split', title: 'Split the chapter into 4 small parts, one for each day', how: ['Keep about 2 or 3 pages in each part.', 'Cut where a new heading starts.', 'Write a day next to each part.'], minutes: 5, small: 'Mark where part 1 ends' },
            { key: 'su-learn-map-ask', title: 'Turn 5 headings into questions', how: ['"Photosynthesis" becomes "How do plants make food?"', 'Leave 3 empty lines below each question.', 'You will fill these in as you read.'], minutes: 10, small: 'Turn 2 headings into questions' },
          ],
        },
        {
          key: 'su-learn-read', title: 'Read and understand it',
          doneWhen: 'You can explain each part of the chapter in your own words.',
          tasks: [
            { key: 'su-learn-read-one', title: 'Read part 1 and write its main idea in 3 lines', how: ['Read one paragraph, then stop.', 'Close the book and say what it meant.', 'After the last page, write 3 lines in your own words.'], minutes: 20, small: 'Read 1 page and write 1 line about it' },
            { key: 'su-learn-read-example', title: 'Copy one solved example, then solve it again without looking', how: ['For maths or science, pick the first solved example.', 'Copy it and write "why" next to each step.', 'Cover it and do it alone. No example? Do this with a diagram.'], minutes: 15, small: 'Write "why" next to each step of 1 example' },
            { key: 'su-learn-read-words', title: 'Make a list of 6 key words from the chapter with easy meanings', how: ['Pick the bold words or the ones you do not know.', 'Write each meaning in simple words.', 'Use any language that helps you understand.'], minutes: 10, small: 'Write the meaning of 3 key words' },
            { key: 'su-learn-read-teach', title: 'Teach one topic to someone at home in 3 minutes', how: ['Speak without the book, as if they are in Class 5.', 'Give one example from daily life.', 'Where you get stuck, read that part again.'], minutes: 10, small: 'Explain 1 topic aloud to yourself' },
            { key: 'su-learn-read-link', title: 'Write 3 links between this chapter and an older one', how: ['Look for the same formula, word, place or idea.', 'Write: "This is like ___ because ___."', 'Check one link with a teacher or classmate.'], minutes: 10, small: 'Write 1 link to an older chapter', levels: ['doing'] },
          ],
        },
        {
          key: 'su-learn-note', title: 'Make a one-page note',
          doneWhen: 'The whole chapter fits on one page that you wrote yourself.',
          tasks: [
            { key: 'su-learn-note-page', title: 'Write a one-page note for the chapter from memory', how: ['Close the book and write everything you remember.', 'Open it and add missed points in another colour.', 'The added points are what you must revise.'], minutes: 25, small: 'Write 5 points you remember' },
            { key: 'su-learn-note-draw', title: 'Draw one diagram, timeline or formula box from the chapter', how: ['Choose the one your teacher spends most time on.', 'Draw it large and label it from memory.', 'Compare with the book and fix the labels.'], minutes: 15, small: 'Draw it roughly and label 3 things' },
            { key: 'su-learn-note-doubts', title: 'Write your 3 biggest doubts and ask one in class', how: ['Write exactly where you get lost: page, line or step.', 'Ask a teacher or a classmate about one doubt.', 'Write the answer in your own words.'], minutes: 10, small: 'Write 1 doubt clearly, with the page number' },
          ],
        },
      ],
    },
    {
      key: 'su-test', title: 'Test yourself',
      parts: [
        {
          key: 'su-test-quick', title: 'Do quick tests',
          doneWhen: 'You have done 3 short tests and written each score.',
          tasks: [
            { key: 'su-test-quick-recall', title: 'Answer the questions you made from headings, book closed', how: ['Cover the answers with a sheet of paper.', 'Write short answers, then check them.', 'Put a star on the ones you missed.'], minutes: 10, small: 'Answer 2 of those questions from memory' },
            { key: 'su-test-quick-cards', title: 'Make 10 question cards from scrap paper', how: ['Cut paper into small pieces.', 'Question on the front, answer on the back.', 'Go through them once. Keep wrong ones in a separate pile.'], minutes: 20, small: 'Make 3 question cards' },
            { key: 'su-test-quick-solve', title: 'Solve 5 book questions with a 15 minute timer', how: ['Pick questions you have not done before.', 'Skip one if you are stuck for 3 minutes.', 'Mark them yourself and write your score.'], minutes: 20, small: 'Solve 1 question with a 5 minute timer' },
            { key: 'su-test-quick-quiz', title: 'Ask a family member or friend to quiz you with 10 questions', how: ['Give them your cards or the book.', "Answer aloud. They shouldn't give hints.", 'Write your score out of 10.'], minutes: 10, small: 'Ask them for 3 quick questions' },
          ],
        },
        {
          key: 'su-test-chapter', title: 'Take a full chapter test',
          doneWhen: 'One chapter test is done, checked and scored.',
          tasks: [
            { key: 'su-test-chapter-make', title: 'Make a 20 mark test from your chapter', how: ['Pick 5 one-mark, 3 two-mark and 3 three-mark questions.', 'Take them from the exercise or old tests.', 'Write them on a clean page and leave it for tomorrow.'], minutes: 15, small: 'Pick 4 questions for your test' },
            { key: 'su-test-chapter-take', title: 'Take your chapter test in 30 minutes without help', how: ['Keep the book and phone in another room.', 'Do the easy questions first.', 'Stop when the time ends, even if you are not done.'], minutes: 30, small: 'Answer the 2 hardest questions only' },
            { key: 'su-test-chapter-check', title: 'Check your chapter test and write the score at the top', how: ['Compare each answer with the book.', 'Give half marks for half answers, like a teacher does.', 'Circle every place where you lost a mark.'], minutes: 15, small: 'Check the first 3 answers' },
            { key: 'su-test-chapter-hard', title: 'Write 3 tricky questions a teacher could ask, and answer them', how: ['Mix two ideas, or start with "What if..."', 'Write a full answer for each.', 'Swap with a classmate if you can.'], minutes: 25, small: 'Write 1 tricky question and its answer', levels: ['tried', 'doing'] },
          ],
        },
      ],
    },
    {
      key: 'su-fix', title: 'Fix mistakes',
      parts: [
        {
          key: 'su-fix-book', title: 'Start a mistake notebook',
          doneWhen: '10 mistakes are written with the right way next to them.',
          tasks: [
            { key: 'su-fix-book-start', title: 'Start a mistake notebook with your last 5 mistakes', how: ['Use the back pages of any notebook.', 'Draw 3 columns: my mistake, why, the right way.', 'Take the mistakes from your last tests.'], minutes: 15, small: 'Write 1 mistake, why, and the right way' },
            { key: 'su-fix-book-type', title: 'Sort your mistakes into 4 types and count each', how: ['Types: forgot, did not understand, read it wrong, careless.', 'Write F, U, R or C next to each mistake.', 'The biggest group shows what to work on.'], minutes: 10, small: 'Mark the type of 3 mistakes' },
            { key: 'su-fix-book-rule', title: 'Write 3 checking rules for the mistakes you repeat', how: ['Example: "Check the minus sign" or "Underline what is asked".', 'Keep each rule under 6 words.', 'Read them before every test.'], minutes: 5, small: 'Write 1 checking rule for yourself' },
          ],
        },
        {
          key: 'su-fix-redo', title: 'Get them right this time',
          doneWhen: 'You have solved 10 old mistakes correctly without help.',
          tasks: [
            { key: 'su-fix-redo-again', title: 'Solve 5 old mistakes again from a blank page', how: ['Copy only the question. Hide the answer.', 'Solve it fully, step by step.', 'Tick it if right. If wrong, plan to try again in 2 days.'], minutes: 20, small: 'Solve 1 old mistake again', count: 5 },
            { key: 'su-fix-redo-same', title: 'Find 3 new questions like the one you got wrong and solve them', how: ['Look in the same exercise for the same type.', 'Say the method aloud before you write.', 'Check after each one, not at the end.'], minutes: 20, small: 'Find and solve 1 similar question' },
            { key: 'su-fix-redo-help', title: 'Ask a teacher or classmate to explain 1 mistake you cannot fix', how: ['Show your own steps first, so they see where it went wrong.', 'Repeat the explanation back to them.', 'Redo the question alone the same day.'], minutes: 15, small: 'Write what confuses you, ready to ask' },
            { key: 'su-fix-redo-weak', title: 'Reread the 2 pages behind your most common mistake', how: ['Find the exact pages in the book.', 'Read slowly and stop at every example.', 'Write one line: "Now I know that ___."'], minutes: 10, small: 'Reread just the half page that matters most' },
          ],
        },
        {
          key: 'su-fix-next', title: 'Repeat for the next chapters',
          doneWhen: 'Chapters 2 and 3 on your list are studied and tested.',
          tasks: [
            { key: 'su-fix-next-two', title: 'Study the first 3 pages of chapter 2 on your list', how: ['Write the headings first, then read.', 'After each page, write one line from memory.', 'Mark anything unclear with a question mark.'], minutes: 25, small: 'Read 1 page and write 1 line' },
            { key: 'su-fix-next-note', title: 'Finish a one-page note for chapter 2', how: ['Write from memory first.', 'Fill the gaps from the book in another colour.', 'Add 2 questions you think will be asked.'], minutes: 30, small: 'Write the 5 biggest points of chapter 2' },
            { key: 'su-fix-next-three', title: 'Test yourself on chapter 3 before you study it', how: ['Try 5 questions with the book closed.', 'See which topics you already know.', 'Read only the parts you missed.'], minutes: 20, small: 'Try 2 questions from chapter 3' },
            { key: 'su-fix-next-colour', title: 'Update your green, yellow and red chapter list', how: ['Change a colour only if a test score proves it.', 'Count your reds and compare with day one.', 'Write the next chapter to fix.'], minutes: 5, small: 'Update the colour of 1 chapter' },
          ],
        },
      ],
    },
    {
      key: 'su-paper', title: 'Do full papers',
      parts: [
        {
          key: 'su-paper-ready', title: 'Know the paper',
          doneWhen: 'You have one full paper and a time plan for it.',
          tasks: [
            { key: 'su-paper-ready-get', title: 'Get 2 old or sample papers for one subject', how: ['Ask your teacher, a senior you know or a classmate.', 'With a parent, you can also check your board website.', 'Keep them clean. Write answers in a notebook.'], minutes: 10, small: 'Ask a classmate for 1 old paper' },
            { key: 'su-paper-ready-pattern', title: 'Write how many marks each section of the paper carries', how: ['Read the paper and list its sections.', 'Write number of questions and marks for each.', 'Star the section where you can score most easily.'], minutes: 10, small: 'Find the section with the most marks' },
            { key: 'su-paper-ready-time', title: 'Make a time plan for the paper', how: ['Divide the minutes by the marks.', 'Example: 180 minutes for 80 marks is about 2 minutes a mark.', 'Keep the last 10 minutes for checking.'], minutes: 10, small: 'Write how many minutes section A should take' },
          ],
        },
        {
          key: 'su-paper-do', title: 'Write 2 full papers',
          doneWhen: '2 papers are finished, checked and scored.',
          tasks: [
            { key: 'su-paper-do-a', title: 'Write section A of a paper with a timer', how: ['Sit as if you are in the exam hall.', 'Use the minutes from your time plan.', 'Leave a blank and move on if you get stuck.'], minutes: 30, small: 'Answer the first 5 short questions with a timer' },
            { key: 'su-paper-do-long', title: 'Write 2 long answers in full, with headings and points', how: ['Spend 2 minutes listing points before you write.', 'Use short points, a diagram or an example.', 'Match the length to the marks.'], minutes: 25, small: 'List the points for 1 long answer' },
            { key: 'su-paper-do-rest', title: 'Finish the rest of your paper in one more sitting', how: ['Start where you stopped, with a fresh timer.', 'Do the questions you are sure of first.', 'Write something for every question.'], minutes: 30, small: 'Finish 1 more question from the paper' },
            { key: 'su-paper-do-score', title: 'Check your paper and write marks lost in each section', how: ['Use the book or the marking guide if you have it.', 'Add up the marks lost, section by section.', 'Copy new mistakes into your mistake notebook.'], minutes: 20, small: 'Check only section A' },
            { key: 'su-paper-do-faster', title: 'Redo your slowest section and finish it 5 minutes faster', how: ['Look at your times and pick the slowest section.', 'Cut long sentences and extra steps you do not need.', 'Compare both your score and your time.'], minutes: 30, small: 'Redo 1 slow question against the clock', levels: ['tried', 'doing'] },
          ],
        },
      ],
    },
    {
      key: 'su-revise', title: 'Revise',
      parts: [
        {
          key: 'su-revise-plan', title: 'Make a revision plan',
          doneWhen: 'Each chapter has a revision day before the exam.',
          tasks: [
            { key: 'su-revise-plan-count', title: 'Count the days to your exam and the chapters left', how: ['Write the exam date and count the days.', 'Count chapters: red, yellow and green.', 'Divide chapters by days to get your daily number.'], minutes: 5, small: 'Write the exam date and the days left' },
            { key: 'su-revise-plan-table', title: 'Draw a revision table with one or two chapters a day', how: ['Put red chapters early and green ones later.', 'Mix subjects so no day feels heavy.', 'Leave the last day only for one-page notes.'], minutes: 15, small: 'Fill in the first 3 days of the table' },
            { key: 'su-revise-plan-space', title: 'Mark each chapter for a second look after 3 days', how: ['Look at the day you first revise a chapter.', 'Count 3 days ahead and write it again, smaller.', 'The second look needs only 10 minutes.'], minutes: 10, small: 'Mark the second look for 1 chapter' },
          ],
        },
        {
          key: 'su-revise-do', title: 'Revise from memory',
          doneWhen: 'You have revised 5 chapters without reading them first.',
          tasks: [
            { key: 'su-revise-do-blank', title: 'Write all you remember from one old chapter on a blank page', how: ['Set 10 minutes and keep writing.', 'Compare with your one-page note.', 'Learn only the points you missed.'], minutes: 15, small: 'Write 5 things you remember from it' },
            { key: 'su-revise-do-formula', title: 'Write 10 formulas, dates or definitions from memory', how: ['Choose the ones you mix up most.', 'Check, then write the wrong ones 2 more times.', 'Say them once before you sleep.'], minutes: 10, small: 'Write 3 formulas or dates from memory' },
            { key: 'su-revise-do-mix', title: 'Solve 6 mixed questions from 3 different chapters', how: ['Take 2 questions from each chapter.', 'Shuffle them so you must choose the method yourself.', 'Check and mark which chapter was weakest.'], minutes: 25, small: 'Solve 2 questions from different chapters' },
            { key: 'su-revise-do-explain', title: 'Teach a classmate or friend the topic they find hardest', how: ['Ask which topic they are stuck on.', 'Explain it with one example and one drawing.', 'Give them a question to try. Help only after they do.'], minutes: 20, small: 'Explain 1 small doubt to a friend', levels: ['tried', 'doing'] },
          ],
        },
        {
          key: 'su-revise-calm', title: 'Get ready for the exam day',
          doneWhen: 'Your bag, your sleep time and your exam-day plan are ready.',
          tasks: [
            { key: 'su-revise-calm-bag', title: 'Pack your exam bag using a checklist', how: ['List pens, pencil, scale, eraser, water and admit card.', 'Tick each one as you put it in.', 'Test both pens on paper.'], minutes: 10, small: 'Write the exam bag checklist' },
            { key: 'su-revise-calm-plan', title: 'Write your plan for the first 10 minutes of the exam', how: ['Read the whole paper once and breathe slowly.', 'Tick the questions you know best and start there.', 'Write this plan in 3 short lines.'], minutes: 5, small: 'Write the first thing you will do in the exam' },
            { key: 'su-revise-calm-sleep', title: 'Set a fixed sleep time for the 3 nights before the exam', how: ['Choose a time that gives you at least 8 hours.', 'Stop new chapters one hour before it.', 'Ask a parent to remind you.'], minutes: 5, small: "Write tonight's sleep time" },
            { key: 'su-revise-calm-worry', title: 'Write 3 exam worries and one action for each', how: ['Write the worry in plain words.', 'Next to it, write one thing you can do about it.', 'Share the biggest one with a parent, teacher or friend.'], minutes: 10, small: 'Write 1 worry and 1 action for it' },
          ],
        },
      ],
    },
  ],
  rhythm: [
    { key: 'su-rhythm-solve', title: 'Solve 5 questions from the chapter taught this week', how: ['Do them without looking at the solved example.', 'Mark them yourself.', 'Copy any wrong one into your mistake notebook.'], minutes: 20, small: 'Solve 1 question from this week' },
    { key: 'su-rhythm-recall', title: "Write 5 things you learned in today's classes from memory", how: ['Keep all books closed.', 'Write one line for each subject.', 'Check the one you are least sure of.'], minutes: 5, small: "Write 2 things from today's classes" },
    { key: 'su-rhythm-mistake', title: 'Redo 2 questions from your mistake notebook', how: ['Pick the oldest ones without a tick.', 'Solve them on a blank page.', 'Tick them when right.'], minutes: 10, small: 'Redo 1 question from the notebook', count: 2 },
    { key: 'su-rhythm-cards', title: 'Go through 10 question cards and pull out the wrong ones', how: ['Say the answer before you flip the card.', 'Put wrong ones in a small pile.', 'Repeat the small pile once more.'], minutes: 10, small: 'Go through 4 cards' },
    { key: 'su-rhythm-next', title: "Read 2 pages of tomorrow's lesson before class", how: ['Look at headings and pictures first.', 'Read slowly and underline one new word.', 'Write one question to ask in class.'], minutes: 10, small: "Read only the headings of tomorrow's lesson" },
    { key: 'su-rhythm-teach', title: 'Explain one new topic to someone at home', how: ['Use simple words and one real example.', 'Let them ask you one question.', 'Read again the part you could not answer.'], minutes: 10, small: 'Explain it aloud to yourself in 2 minutes' },
    { key: 'su-rhythm-old', title: 'Revise one chapter you have not opened for 2 weeks', how: ['Write what you remember first.', 'Compare with your one-page note.', 'Solve 2 questions from it.'], minutes: 20, small: 'Read the one-page note of an old chapter' },
    { key: 'su-rhythm-timed', title: 'Write one long answer with a 10 minute timer', how: ['Pick a question worth 5 marks.', 'List your points for one minute, then write.', 'Compare with the book and add one missed point.'], minutes: 15, small: 'List the points for 1 long answer in 3 minutes' },
    { key: 'su-rhythm-note', title: 'Add this week to your one-page chapter note', how: ['Choose the 3 most important points of the week.', 'Add one drawing, formula or date.', 'Remove anything you now know very well.'], minutes: 15, small: 'Add 1 point to your chapter note' },
    { key: 'su-rhythm-doubt', title: 'Clear 1 doubt with a teacher or classmate', how: ['Write the doubt with its page number.', 'Ask it in class or in the break.', 'Write the answer in your own words.'], minutes: 10, small: 'Write 1 doubt clearly, ready to ask' },
    { key: 'su-rhythm-mini', title: 'Take a 10 mark mini test on your weakest topic', how: ['Pick 5 questions of 2 marks each.', 'Keep the book in another room.', 'Write the score and the date on your chart.'], minutes: 25, small: 'Take a 2 question test on that topic' },
    { key: 'su-rhythm-week', title: "Plan next week's study on half a page", how: ['Write tests and homework that are coming.', 'Pick one weak topic to fix.', 'Give each study day one clear job.'], minutes: 10, small: 'Write the one topic you will fix next week' },
  ],
};
