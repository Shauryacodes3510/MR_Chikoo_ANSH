import type { PlannerTemplate } from '../plannerTypes';

/** Exploring a dream job as a student. No job applications or adult work. Never change a key after launch. */
export const career: PlannerTemplate = {
  type: 'career',
  titles: ['Get ready for my dream job', 'Become a pilot one day', 'Become a doctor and help people', 'Become a designer', 'Find the job that fits me best'],
  steps: [
    {
      key: 'ca-find', title: 'Find a job that fits you',
      parts: [
        {
          key: 'ca-find-me', title: 'Know what you enjoy',
          doneWhen: 'You have a list of things you like and do well.',
          tasks: [
            { key: 'ca-find-me-like', title: 'List 10 things you enjoy doing', how: ['Think of school, home, games and hobbies.', 'Write small things too, like "fixing things" or "talking to people".', 'Put a star on your top 3.'], minutes: 10, small: 'List 3 things you enjoy doing' },
            { key: 'ca-find-me-good', title: 'Ask 3 people what you are good at', how: ['Ask a parent, a friend and a teacher.', 'Ask: "When did you see me do something well?"', 'Write what they say, even if it surprises you.'], minutes: 15, small: 'Ask 1 person at home what you are good at', count: 3 },
            { key: 'ca-find-me-days', title: 'Write about 2 days when you enjoyed your work', how: ['Think of a school project, a function or a job at home.', 'Write what you did and who was with you.', 'Underline what made it fun.'], minutes: 10, small: 'Write 2 lines about 1 good day' },
            { key: 'ca-find-me-match', title: 'Match your top 3 likes with 2 jobs each', how: ['Write your 3 likes in a column.', 'Next to each, write 2 jobs that use it. "Drawing" can go with designer and architect.', 'Ask someone at home to add one more.'], minutes: 10, small: 'Match 1 like with 2 jobs' },
          ],
        },
        {
          key: 'ca-find-pick', title: 'Pick one job to explore',
          doneWhen: 'One job is chosen, with 3 clear reasons.',
          tasks: [
            { key: 'ca-find-pick-around', title: 'List 10 jobs that people in your family and area do', how: ['Think of relatives, school, hospital, bank and shops.', "Write the job, not the person's name.", 'Circle the jobs you want to know more about.'], minutes: 10, small: 'List 4 jobs that your relatives do' },
            { key: 'ca-find-pick-three', title: 'Find 3 facts about each of your top 3 jobs', how: ['Pick 3 jobs from your lists.', 'Use a book, a teacher, or a web search with a parent.', 'For each job write: what they do, where they work, what they study.'], minutes: 25, small: 'Find 2 facts about 1 job' },
            { key: 'ca-find-pick-table', title: 'Compare your top 3 jobs in a small table', how: ['Write the 3 jobs across the top.', 'Add rows: I like the work, it helps people, I like the subjects.', 'Give marks from 1 to 5 and add them up.'], minutes: 15, small: 'Write 1 good and 1 hard thing about 2 jobs' },
            { key: 'ca-find-pick-choose', title: 'Choose 1 job to explore for the next few months', how: ['Look at your marks, then ask which one makes you curious.', 'Write: "I want to explore being a ___ because ___."', 'You can change it later. This is only a start.'], minutes: 5, small: 'Write the name of the job you are most curious about' },
          ],
        },
      ],
    },
    {
      key: 'ca-real', title: 'See what the job is really like',
      parts: [
        {
          key: 'ca-real-day', title: 'Learn about a normal work day',
          doneWhen: 'You can tell someone what this person does from morning to evening.',
          tasks: [
            { key: 'ca-real-day-watch', title: 'Watch 1 video about a day in your dream job', how: ['Ask a parent to help you find a good one.', 'Write 5 things the person does.', 'Mark the ones that surprised you.'], minutes: 20, small: 'Watch 5 minutes and write 2 things you saw' },
            { key: 'ca-real-day-line', title: 'Draw a work day in your dream job, hour by hour', how: ['Draw a line and mark morning, noon and evening.', 'Write one job for each time, from what you learned.', 'Put a question mark where you are not sure.'], minutes: 15, small: 'Write 3 things the person does before lunch' },
            { key: 'ca-real-day-hard', title: 'Write 3 hard things about the job and how people handle them', how: ['Think of long hours, night work, study years or pressure.', 'Write 3 hard things.', 'Next to each, write one thing that helps, like good sleep or a team.'], minutes: 10, small: 'Write 1 hard thing and what helps' },
            { key: 'ca-real-day-words', title: 'Learn 10 words that people in this job use', how: ['Find them in your video, a book or a web search with a parent.', 'Write each word with an easy meaning.', 'Use 3 of them in your own sentences.'], minutes: 15, small: 'Learn 3 words from the job' },
          ],
        },
        {
          key: 'ca-real-talk', title: 'Talk to someone who knows',
          doneWhen: 'You talked to someone your family knows and wrote 5 useful things.',
          tasks: [
            { key: 'ca-real-talk-who', title: 'Ask a parent who in your family circle knows this job', how: ['Tell them which job you are exploring.', 'Ask about relatives, family friends and teachers. A near job is fine too.', 'Write 2 names and choose one together.'], minutes: 5, small: 'Ask a parent to think of 1 person' },
            { key: 'ca-real-talk-questions', title: 'Write 7 questions about the job', how: ['Start with What, How or Why.', 'Try: "What do you do most of the day?" and "What was hard to learn?"', 'Put your 3 best questions first.'], minutes: 10, small: 'Write 3 questions about the job' },
            { key: 'ca-real-talk-talk', title: 'Talk to that person for 15 minutes, with a parent', how: ['A parent sets the time and stays with you.', 'Ask your best questions first. Listen more than you talk.', 'Write short notes and say thank you at the end.'], minutes: 25, small: 'Ask a parent to pass on 1 question for you' },
            { key: 'ca-real-talk-notes', title: 'Write 5 things you learned and 1 thing to do next', how: ['Read your notes on the same day.', 'Write 5 things in full sentences.', 'Finish with: "So next I will..."'], minutes: 10, small: 'Write the 1 most useful thing you learned' },
          ],
        },
      ],
    },
    {
      key: 'ca-study', title: 'Use your school subjects',
      parts: [
        {
          key: 'ca-study-link', title: 'Know which subjects matter',
          doneWhen: 'You know the 3 subjects that help most and what to study after school.',
          tasks: [
            { key: 'ca-study-link-subjects', title: 'List the school subjects your dream job uses', how: ['Write all your subjects.', 'Next to each, write how the job uses it. A pilot uses maths and physics.', 'Circle the 3 that matter most.'], minutes: 10, small: 'Write 2 subjects and how the job uses them' },
            { key: 'ca-study-link-path', title: 'Draw the study path from your class to the job', how: ['Ask a teacher, or search with a parent.', 'Draw steps: school, stream, course, training, job.', 'Write one question next to any step you do not understand.'], minutes: 20, small: 'Write what people study just before this job' },
            { key: 'ca-study-link-teacher', title: 'Ask 1 teacher how to get better in your key subject', how: ['Go at a free time, not in the middle of class.', 'Say which job you dream of.', 'Ask: "Which 2 topics should I make strong now?"'], minutes: 10, small: 'Write the question you will ask your teacher' },
            { key: 'ca-study-link-other', title: 'Find 2 other ways to reach the same kind of work', how: ['Many jobs have more than one path. A hospital needs nurses and lab staff too.', 'Look for 2 jobs that are close to your dream job.', 'Write what each one studies.'], minutes: 15, small: 'Write 1 job that is close to your dream job' },
          ],
        },
        {
          key: 'ca-study-strong', title: 'Make one key subject stronger',
          doneWhen: 'One weak topic in a key subject is now clear to you.',
          tasks: [
            { key: 'ca-study-strong-topic', title: 'Choose 1 weak topic in your key subject', how: ['Look at your last test or notebook.', 'Find the topic with the most mistakes.', "Write it on a page with today's date."], minutes: 5, small: 'Look at 1 old test and circle a weak topic' },
            { key: 'ca-study-strong-learn', title: 'Learn the weak topic again and write it on half a page', how: ['Read the chapter slowly.', 'Close the book and write what you remember.', 'Open it and add what you missed in another colour.'], minutes: 20, small: 'Read 1 page of the topic and write 2 points' },
            { key: 'ca-study-strong-solve', title: 'Solve 5 questions on the weak topic', how: ['Begin with the 2 easiest questions.', 'Check each answer before you go on.', 'Mark the ones to ask a teacher or a friend about.'], minutes: 20, small: 'Solve 1 easy question on the topic', count: 5 },
            { key: 'ca-study-strong-real', title: 'Find 1 example of the topic in your dream job', how: ['Ask: "Where would this person use it?"', 'Example: a doctor uses ratios to measure medicine.', 'Write the example at the top of your topic page.'], minutes: 10, small: 'Tell someone at home why this subject helps the job' },
          ],
        },
      ],
    },
    {
      key: 'ca-skill', title: 'Build 2 job skills',
      parts: [
        {
          key: 'ca-skill-main', title: 'Learn one skill of the job',
          doneWhen: 'You have practised one real skill of the job at least 3 times.',
          tasks: [
            { key: 'ca-skill-main-list', title: 'List 6 skills that people in this job need', how: ['Use your notes from the video and the talk.', 'Write hand skills, thinking skills and people skills.', 'Star the ones you can start at home.'], minutes: 10, small: 'List 2 skills this job needs' },
            { key: 'ca-skill-main-begin', title: 'Start learning 1 skill with a book or a free lesson', how: ['Pick one starred skill. A designer draws shapes. A pilot reads maps.', 'Find a beginner lesson at the library or with a parent.', 'Do only the first lesson today.'], minutes: 20, small: 'Choose the skill and write why' },
            { key: 'ca-skill-main-practise', title: 'Practise your job skill for 15 minutes', how: ['Do the same small exercise 3 times.', 'Go slowly the first time.', 'Write which try was best and why.'], minutes: 15, small: 'Practise your job skill for 5 minutes' },
            { key: 'ca-skill-main-test', title: 'Test your job skill with 1 small challenge', how: ['Make a challenge that fits. Read a map without help, or draw a cup from 2 sides.', 'Do it alone, with a timer if you like.', 'Write what went well and what to practise.'], minutes: 15, small: 'Write 1 small challenge for your skill' },
          ],
        },
        {
          key: 'ca-skill-people', title: 'Learn to speak and work with people',
          doneWhen: 'You can talk about your dream clearly and you helped a team or a person.',
          tasks: [
            { key: 'ca-skill-people-intro', title: 'Practise talking about yourself for 1 minute', how: ['Say your name, what you like and which job you are exploring.', 'Say it 3 times. Stand straight and speak slowly.', 'Say it once to someone at home.'], minutes: 10, small: 'Say 3 lines about yourself aloud' },
            { key: 'ca-skill-people-listen', title: 'Listen to 1 person for 5 minutes without interrupting', how: ['Ask someone at home about their day.', 'Look at them and do not speak in between.', 'At the end, say back the main points.'], minutes: 10, small: 'Listen to someone for 2 minutes and say back 1 point' },
            { key: 'ca-skill-people-team', title: 'Help 1 classmate or family member with a job', how: ['Ask: "What can I do to help you?"', 'Do your part fully and on time.', 'Write one thing you learned about working with others.'], minutes: 20, small: 'Ask 1 person at home how you can help' },
            { key: 'ca-skill-people-time', title: 'Plan tomorrow like a person at work', how: ['Write the 3 jobs you must do tomorrow.', 'Write a start time next to each.', 'Tomorrow night, tick what you did on time.'], minutes: 5, small: "Write tomorrow's most important job and its time" },
          ],
        },
      ],
    },
    {
      key: 'ca-project', title: 'Do a small project',
      parts: [
        {
          key: 'ca-project-plan', title: 'Choose and plan a project',
          doneWhen: 'You have one small project with a clear plan.',
          tasks: [
            { key: 'ca-project-plan-ideas', title: 'Write 5 small projects that fit your dream job', how: ['Doctor: a first aid chart. Designer: a new poster for your class. Pilot: a model wing test.', 'Write 5 ideas you can do at home or school.', 'Cross out the ones that cost a lot.'], minutes: 10, small: 'Write 2 small project ideas' },
            { key: 'ca-project-plan-choose', title: 'Choose 1 project and write who it helps', how: ['Pick the project you can finish in 2 weeks.', 'Write one line: "This helps ___ to ___."', 'Show it to a parent and ask if it is fine to do.'], minutes: 5, small: 'Circle the project you like best' },
            { key: 'ca-project-plan-steps', title: 'Write 6 steps for your project', how: ['Write what you do first, next and last.', 'Make each step small enough for one day.', 'List what you need. Use things from home first.'], minutes: 10, small: 'Write the first 2 steps of your project' },
            { key: 'ca-project-plan-learn', title: 'Find 3 facts you need for your project', how: ['Write 3 questions your project must answer.', 'Look in a school book, the library, or online with a parent.', 'Write where you found each answer.'], minutes: 15, small: 'Write 1 question your project must answer' },
          ],
        },
        {
          key: 'ca-project-do', title: 'Make it and show it',
          doneWhen: 'The project is finished and 3 people you know have seen it.',
          tasks: [
            { key: 'ca-project-do-start', title: 'Make the first part of your project', how: ['Put everything you need on the table.', 'Do step 1 and step 2 from your plan.', 'Take a photo or write a line about what you did.'], minutes: 25, small: 'Do only step 1 for 5 minutes' },
            { key: 'ca-project-do-finish', title: 'Finish the main part of your project', how: ['Look at your plan and do the next open steps.', 'Leave out extra things for now.', 'Check that it does what you wanted.'], minutes: 30, small: 'Finish 1 small open step' },
            { key: 'ca-project-do-show', title: 'Show your project to 3 people and ask for 1 tip each', how: ['Choose family, friends or a teacher.', 'Say what it is, who it helps and what was hard.', 'Write each tip.'], minutes: 20, small: 'Show your project to 1 person at home', count: 3 },
            { key: 'ca-project-do-page', title: 'Make 1 page about your project for a "my work" file', how: ['Write the project name and the date.', 'Add a photo or a drawing and 3 lines about what you learned.', 'Keep the page safe in a file. You will add more.'], minutes: 15, small: 'Write 3 lines about your project' },
          ],
        },
      ],
    },
    {
      key: 'ca-next', title: 'Plan your next steps',
      parts: [
        {
          key: 'ca-next-check', title: 'Check if the job still fits',
          doneWhen: 'You know what you like about the job and what you are not sure about.',
          tasks: [
            { key: 'ca-next-check-feel', title: 'Write 3 things you love and 3 doubts about the job', how: ['Read all your notes first.', 'Be honest. Doubts are useful.', 'Star one doubt you want to clear up.'], minutes: 10, small: 'Write 1 thing you love and 1 doubt' },
            { key: 'ca-next-check-answer', title: 'Find the answer to your biggest doubt', how: ['Write the doubt as a question.', 'Ask a teacher, a parent, or the person you talked to, with a parent.', 'Write the answer in 2 lines.'], minutes: 15, small: 'Write your doubt as a clear question' },
            { key: 'ca-next-check-place', title: 'Plan 1 visit to a place linked to the job, with a parent', how: ["Think of a museum, a college open day or a parent's friend's office.", 'Ask a parent which place is possible.', 'Write a day and 3 things you want to see.'], minutes: 10, small: 'Write 2 places you would like to see with a parent' },
            { key: 'ca-next-check-decide', title: 'Decide: keep this job, or explore another one', how: ['Read your loves, doubts and answers.', 'Choose "keep going" or "try another job". Both are good.', 'Write one line that says why.'], minutes: 5, small: 'Say your choice and 1 reason aloud' },
          ],
        },
        {
          key: 'ca-next-year', title: 'Make a plan for this year',
          doneWhen: 'A one-page plan for the year is on your wall and your parents know it.',
          tasks: [
            { key: 'ca-next-year-goals', title: 'Write 3 goals for this year: 1 subject, 1 skill, 1 project', how: ['Make each one clear. Example: "Finish 2 projects for my file."', 'Write the month when you want to finish each.', 'Check that it still leaves time for rest and play.'], minutes: 15, small: 'Write 1 goal for this year' },
            { key: 'ca-next-year-events', title: 'List 3 school clubs, contests or events that can help you', how: ['Look at the school board or ask your class teacher.', 'Pick ones that fit your job, like a science fair or an art contest.', 'Write the dates and who to ask.'], minutes: 10, small: 'Ask a teacher about 1 club or event' },
            { key: 'ca-next-year-wall', title: 'Make a one-page plan with 4 boxes and put it up', how: ['Draw 4 boxes, one for every 3 months.', 'Put your goals and events in the right box.', 'Put the page where you see it each day.'], minutes: 15, small: 'Draw the first box and fill it in' },
            { key: 'ca-next-year-parents', title: 'Share your plan with your parents and ask for help', how: ['Pick a calm time, like after dinner.', 'Tell them the job, why you like it and your 3 goals.', 'Ask for one thing that would help, like a quiet hour.'], minutes: 15, small: 'Tell a parent your 3 goals' },
          ],
        },
      ],
    },
  ],
  rhythm: [
    { key: 'ca-week-skill', title: 'Practise 1 job skill for 15 minutes', how: ['Choose the skill you need most now.', 'Do one exercise slowly, then once more.', 'Write the date and what got better.'], minutes: 15, small: 'Practise the easiest part for 5 minutes' },
    { key: 'ca-week-news', title: 'Read 1 story about people in your dream job', how: ['Use a newspaper, a magazine or a web search with a parent.', 'Write what happened in 2 lines.', 'Write one question it gave you.'], minutes: 10, small: 'Read 1 headline and tell someone about it' },
    { key: 'ca-week-word', title: 'Learn 3 new words from your dream job', how: ['Find them in a book, a lesson or the news.', 'Write each word with an easy meaning.', 'Teach one word to someone at home.'], minutes: 5, small: 'Learn 1 new word from the job' },
    { key: 'ca-week-subject', title: 'Solve 5 questions in your key subject', how: ['Pick a topic you did this week.', 'Solve without looking at the answers.', 'Check, then redo the wrong ones.'], minutes: 20, small: 'Solve 2 questions in your key subject', count: 5 },
    { key: 'ca-week-file', title: 'Add 1 new page to your "my work" file', how: ['Choose something you did this month.', 'Add a photo or a drawing and 3 lines.', 'Write the date and one thing you learned.'], minutes: 15, small: 'Choose what goes on the next page' },
    { key: 'ca-week-talk', title: 'Ask 1 adult your family knows about their work, with a parent', how: ['A parent can help you choose the person.', 'Ask: "What is the best and the hardest part?"', 'Write one thing you did not know before.'], minutes: 10, small: 'Ask a parent what they did at work today' },
    { key: 'ca-week-project', title: 'Work on your next small project for 25 minutes', how: ['Look at your steps and pick the next one.', 'Do only that step.', 'Write what comes after it.'], minutes: 25, small: 'Write the next step of your project' },
    { key: 'ca-week-speak', title: 'Talk for 1 minute about something you learned', how: ['Pick one thing from this week.', 'Say what it is, why it matters and one example.', 'Say it again to someone at home, a bit slower.'], minutes: 5, small: 'Say 2 clear sentences about it' },
    { key: 'ca-week-help', title: 'Help 1 person at home or school using your skill', how: ['Look for a small problem you can solve.', 'Ask if they want help first.', 'Ask how it went and write it down.'], minutes: 20, small: 'Find 1 small problem you could help with' },
    { key: 'ca-week-check', title: 'Check your year plan and choose 1 goal for this week', how: ['Tick what is done.', 'Move anything that did not fit.', 'Write one goal and the day for it.'], minutes: 5, small: 'Look at your plan and circle 1 job' },
  ],
};
