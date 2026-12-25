import type { GoalLevel, PlannerTemplate } from '../plannerTypes';

// Movement, sleep and skills only. Never weight, calories, body targets or diets (docs/CHIKOO_PLANNER.md 3.5).
const EARLY: GoalLevel[] = ['beginner', 'tried'];
const LATER: GoalLevel[] = ['tried', 'doing'];
const PRO: GoalLevel[] = ['doing'];

export const fitness: PlannerTemplate = {
  type: 'fitness',
  titles: ['Get fit and active', 'Move every day', 'Get better at one sport', 'Sleep on time and feel fresh'],
  steps: [
    {
      key: 'fi-start',
      title: 'Start moving',
      parts: [
        {
          key: 'fi-start-now',
          title: 'See where you are today',
          doneWhen: 'You have written down 3 results from today, such as seconds of balance.',
          tasks: [
            {
              key: 'fi-now-balance', title: 'Time how long you can balance on each leg', minutes: 5,
              how: ['Stand near a wall so you can catch yourself.', 'Lift one foot and count the seconds until it touches down.', 'Do the other leg. Write both numbers and today\'s date.'],
              small: 'Time just one leg and write the seconds down.',
            },
            {
              key: 'fi-now-march', title: 'March on the spot for 3 minutes and note how you feel', minutes: 10, levels: EARLY,
              how: ['Set a 3-minute timer. Lift your knees and swing your arms.', 'Go slow enough that you can still talk. Stop if anything hurts.', 'Write one word: easy, okay or hard.'],
              small: 'March for 1 minute and write easy, okay or hard.',
            },
            {
              key: 'fi-now-list', title: 'Write down every time you moved yesterday', minutes: 5,
              how: ['Think from morning to night: stairs, walking, games, chores.', 'Write a rough number of minutes next to each one.', 'Circle the one you enjoyed most.'],
              small: 'Write 2 times you moved yesterday.',
            },
            {
              key: 'fi-now-moves', title: 'Test 3 moves for 30 seconds each and write your scores', minutes: 15, levels: LATER, count: 3,
              how: ['Warm up for 3 minutes first by marching and circling your arms.', 'Do squats, wall push-ups and star jumps. Rest 1 minute between them.', 'Count only the neat ones. Stop if it hurts.'],
              small: 'Test squats only, for 30 seconds, and write the score.',
            },
          ],
        },
        {
          key: 'fi-start-warm',
          title: 'Learn a warm-up and a cool-down',
          doneWhen: 'You can do both from memory, without looking at your notes.',
          tasks: [
            {
              key: 'fi-warm-learn', title: 'Learn a 4-move warm-up: march, arm circles, hip circles, slow squats', minutes: 10, levels: EARLY,
              how: ['Do each move for 30 seconds, slowly.', 'Do all four again without stopping in between.', 'Write the 4 names on paper and stick it on your wall.'],
              small: 'Learn the first 2 moves: march and arm circles.',
            },
            {
              key: 'fi-warm-cool', title: 'Learn a 3-stretch cool-down for legs, back and shoulders', minutes: 10,
              how: ['Legs: put one heel in front, keep that leg straight and lean forward gently.', 'Back: sit on your heels and reach your arms forward on the floor.', 'Shoulders: pull one arm across your chest. Hold each stretch 20 seconds, never to pain.'],
              small: 'Learn only the leg stretch, 20 seconds on each side.',
            },
            {
              key: 'fi-warm-teach', title: 'Teach your warm-up to 1 person at home', minutes: 10,
              how: ['Ask someone at home to stand next to you.', 'Say the name of each move, then do it together for 30 seconds.', 'Notice which move you forgot. Practise that one again.'],
              small: 'Show them 2 moves from the warm-up.',
            },
            {
              key: 'fi-warm-sport', title: 'Add 2 moves to your warm-up that match your sport', minutes: 10, levels: LATER, count: 2,
              how: ['Think which body parts your sport uses most.', 'Pick a gentle move for each, such as side steps for badminton.', 'Do your full warm-up once with the new moves in it.'],
              small: 'Add 1 new move and try it for 30 seconds.',
            },
          ],
        },
        {
          key: 'fi-start-basics',
          title: 'Learn 4 basic moves safely',
          doneWhen: 'You can do 8 neat squats, wall push-ups and lunges, and hold a plank for 15 seconds.',
          tasks: [
            {
              key: 'fi-basic-squat', title: 'Practise 2 sets of 8 squats with a chair behind you', minutes: 10, levels: EARLY, count: 2,
              how: ['Stand with feet as wide as your shoulders, chair behind you.', 'Sit back until you just touch the chair, then stand up.', 'Keep your heels down. Rest 1 minute between sets. Stop if your knees hurt.'],
              small: 'Do 1 set of 8 slow chair squats.',
            },
            {
              key: 'fi-basic-push', title: 'Practise 2 sets of 8 push-ups against a wall', minutes: 10, levels: EARLY, count: 2,
              how: ['Stand one arm away from the wall with hands flat at chest height.', 'Bend your elbows till your nose is near the wall, then push back.', 'Keep your body straight like a ruler. Rest 1 minute between sets.'],
              small: 'Do 1 set of 8 wall push-ups.',
            },
            {
              key: 'fi-basic-plank', title: 'Hold a plank 3 times, for 10 to 20 seconds each', minutes: 10, count: 3,
              how: ['Rest on your forearms and toes. New to it? Keep your knees down.', 'Keep your back flat and keep breathing.', 'Stop as soon as your back sinks or hurts. Rest 1 minute between holds.'],
              small: 'Hold 1 plank with your knees down.',
            },
            {
              key: 'fi-basic-lunge', title: 'Do 6 slow lunges on each leg while holding a wall', minutes: 10,
              how: ['Take a big step forward and touch the wall for balance.', 'Bend both knees a little, then push back up.', 'Go only as low as feels comfortable. Stop if it hurts.'],
              small: 'Do 3 lunges on each leg.',
            },
            {
              key: 'fi-basic-check', title: 'Film 5 squats from the side and fix one thing', minutes: 15, levels: LATER,
              how: ['Lean a phone on a book and record yourself. Keep the video private.', 'Check: are your heels down and your chest up?', 'Pick one thing to fix, then do 5 more squats.'],
              small: 'Do 5 squats beside a mirror and check your heels.',
            },
          ],
        },
        {
          key: 'fi-start-days',
          title: 'Move on 5 different days',
          doneWhen: 'You have 5 ticks on paper, one for each day you moved.',
          tasks: [
            {
              key: 'fi-days-chart', title: 'Draw a chart with 5 empty boxes and hang it where you see it', minutes: 5,
              how: ['Draw 5 boxes on paper, big enough for a tick.', 'Write "I moved today" on top.', 'Stick it near your bed or study table. Tick the first box today if you moved.'],
              small: 'Draw the 5 boxes on the back of a notebook.',
            },
            {
              key: 'fi-days-dance', title: 'Dance to 3 songs without sitting down', minutes: 15, count: 3,
              how: ['Pick 3 songs you love. Make the first one slow.', 'Clear some space and move any way you like.', 'Walk slowly for 1 minute at the end and drink water.'],
              small: 'Dance to 1 song.',
            },
            {
              key: 'fi-days-walk', title: 'Walk for 10 minutes with someone from your family', minutes: 10, levels: EARLY,
              how: ['Ask a parent or an adult at home to come along.', 'Walk fast enough to feel warm but still able to talk.', 'Turn back after 5 minutes so you reach home on time.'],
              small: 'Walk around inside your home for 5 minutes.',
            },
            {
              key: 'fi-days-circuit', title: 'Do 3 rounds of squats, star jumps and plank', minutes: 20, levels: LATER, count: 3,
              how: ['Warm up first with your own warm-up.', 'One round: 8 squats, 10 star jumps, 15 seconds of plank. Rest 1 minute.', 'Slow down if you can\'t talk. Stop if it hurts, and finish with stretches.'],
              small: 'Do 1 slow round.',
            },
          ],
        },
      ],
    },
    {
      key: 'fi-sleep',
      title: 'Fix your sleep time',
      parts: [
        {
          key: 'fi-sleep-see',
          title: 'See how you sleep now',
          doneWhen: 'You have written your sleep and wake times for 3 nights.',
          tasks: [
            {
              key: 'fi-see-log', title: 'Make a sleep page and fill in last night', minutes: 5,
              how: ['Draw 3 columns: slept at, woke at, how I felt.', 'Fill in last night. A guess is fine.', 'Keep the page and a pen next to your bed for the next 2 nights.'],
              small: 'Write only when you slept and woke up last night.',
            },
            {
              key: 'fi-see-count', title: 'Count how many hours you slept on your last 3 nights', minutes: 5,
              how: ['Take the sleep and wake time for each night.', 'Count the hours between them and write the 3 numbers.', 'Compare: ages 6 to 12 need 9 to 12 hours, and ages 13 to 18 need 8 to 10.'],
              small: 'Count the hours for last night only.',
            },
            {
              key: 'fi-see-thief', title: 'Find 2 things that kept you awake this week', minutes: 5, count: 2,
              how: ['Think about your last hour before bed: phone, homework, noise, light.', 'Write the 2 that stole the most sleep.', 'Put a star on the one you could change yourself.'],
              small: 'Write 1 thing that kept you awake.',
            },
            {
              key: 'fi-see-compare', title: 'Compare your best and worst sleep night this week', minutes: 10, levels: LATER,
              how: ['Pick the night you woke up fresh and the night you did not.', 'For both, write what you did in the last hour before bed.', 'Write one difference you want to repeat.'],
              small: 'Write what you did before your best night.',
            },
          ],
        },
        {
          key: 'fi-sleep-time',
          title: 'Choose your sleep and wake time',
          doneWhen: 'Both times are written near your bed and a parent knows them.',
          tasks: [
            {
              key: 'fi-time-pick', title: 'Pick one wake time and count back to find your bedtime', minutes: 10,
              how: ['Write the time you must wake up on a school or work day.', 'Count back the hours you need. Up at 6:30 with 9 hours means asleep by 9:30.', 'Write both times on a small card near your bed.'],
              small: 'Write your wake time and your bedtime on a card.',
            },
            {
              key: 'fi-time-parent', title: 'Tell a parent your new bedtime and ask for one kind of help', minutes: 5,
              how: ['Show them the card with your 2 times.', 'Ask for one thing, such as an earlier dinner or lower TV sound.', 'Write what you both agreed.'],
              small: 'Show the card to one person at home.',
            },
            {
              key: 'fi-time-shift', title: 'Move your bedtime 15 minutes earlier tonight', minutes: 5, levels: EARLY,
              how: ['Set an alarm 30 minutes before the new bedtime. It means "start getting ready".', 'When it rings, brush your teeth and switch off screens.', 'Lie down at the new time, even if you are not sleepy yet.'],
              small: 'Set tonight\'s "get ready" alarm.',
            },
            {
              key: 'fi-time-weekend', title: 'Set a weekend wake time within 1 hour of your weekday time', minutes: 5, levels: LATER,
              how: ['Look at when you wake up on weekdays and on Sunday.', 'Choose a Sunday time that is no more than 1 hour later.', 'Set the alarm now and plan one nice thing for that morning.'],
              small: 'Set the Sunday alarm.',
            },
          ],
        },
        {
          key: 'fi-sleep-wind',
          title: 'Build a calm last 30 minutes',
          doneWhen: 'You have followed your 3-step bedtime list on 3 nights.',
          tasks: [
            {
              key: 'fi-wind-list', title: 'Write a 3-step bedtime list', minutes: 5,
              how: ['Choose 3 calm things, such as brush teeth, pack your bag, read 2 pages.', 'Put them in order and write how long each one takes.', 'Stick the list next to your bed and follow it tonight.'],
              small: 'Write 2 calm things you will do tonight.',
            },
            {
              key: 'fi-wind-phone', title: 'Choose a phone parking spot away from your bed and use it tonight', minutes: 5,
              how: ['Pick a place outside your bedroom, or as far from the bed as you can.', 'Put the charger there now.', 'Park the phone 30 minutes before bedtime. Use a clock for the alarm.'],
              small: 'Move your charger away from the bed.',
            },
            {
              key: 'fi-wind-breathe', title: 'Practise slow breathing for 10 breaths in bed', minutes: 5,
              how: ['Lie down and put one hand on your belly.', 'Breathe in while you count to 4, breathe out while you count to 6.', 'Do 10 breaths. If you feel dizzy, breathe normally.'],
              small: 'Do 4 slow breaths tonight.',
            },
            {
              key: 'fi-wind-room', title: 'Fix 2 things that make your sleeping place noisy, bright or hot', minutes: 15, count: 2, levels: LATER,
              how: ['Lie down for 1 minute and notice light, noise and heat.', 'Fix 2 of them: close a curtain, move a lamp, ask for a fan.', 'Check again tonight whether it feels better.'],
              small: 'Fix 1 thing, such as closing the curtain.',
            },
          ],
        },
        {
          key: 'fi-sleep-week',
          title: 'Keep your sleep time for a week',
          doneWhen: 'You slept within 30 minutes of your bedtime on 5 out of 7 nights.',
          tasks: [
            {
              key: 'fi-week-grid', title: 'Draw a 7-night grid and tick last night if you were on time', minutes: 5,
              how: ['Draw 7 boxes and write one weekday in each.', 'On time means within 30 minutes of your bedtime.', 'Tick or leave it blank. A blank is information, not a failure.'],
              small: 'Draw 7 boxes on your bedtime card.',
            },
            {
              key: 'fi-week-morning', title: 'Open a curtain and stretch for 5 minutes right after waking up', minutes: 5,
              how: ['Get up at the first alarm and let daylight in.', 'Reach up, bend side to side and roll your shoulders.', 'Drink a glass of water and tick your sleep grid.'],
              small: 'Open the curtain and do one big stretch.',
            },
            {
              key: 'fi-week-homework', title: 'Pack your bag and lay out tomorrow\'s clothes before dinner', minutes: 10,
              how: ['Check tomorrow\'s timetable.', 'Pack books, bottle and anything you need to give a teacher.', 'Put clothes and shoes in one place, so nothing is left for bedtime.'],
              small: 'Pack only your bag.',
            },
            {
              key: 'fi-week-review', title: 'Look at your sleep grid and change one rule', minutes: 10, levels: LATER,
              how: ['Count your ticks. Look at the nights you missed.', 'Write the reason for each missed night in 3 words or less.', 'Change one rule, such as an earlier alarm, and write it on your card.'],
              small: 'Count your ticks and write the number.',
            },
          ],
        },
      ],
    },
    {
      key: 'fi-learn',
      title: 'Learn one activity properly',
      parts: [
        {
          key: 'fi-learn-pick',
          title: 'Pick your activity',
          doneWhen: 'You have written one activity, where you will do it and what you need.',
          tasks: [
            {
              key: 'fi-pick-list', title: 'List 5 activities you could do near home', minutes: 5, levels: EARLY,
              how: ['Think of skipping, yoga, badminton, cricket, dance, cycling or kabaddi.', 'Next to each one write: what do I need, and where can I do it?', 'Cross out anything that costs too much or is too far.'],
              small: 'List 2 activities you like.',
            },
            {
              key: 'fi-pick-try', title: 'Try 2 activities for 10 minutes each', minutes: 25, count: 2, levels: EARLY,
              how: ['Choose 2 from your list that you can do today.', 'Warm up, then try each for 10 minutes. Go outside only with a parent\'s okay.', 'Give each one a fun score out of 10.'],
              small: 'Try 1 activity for 5 minutes and give it a fun score.',
            },
            {
              key: 'fi-pick-final', title: 'Choose 1 activity for the next month and write why', minutes: 5,
              how: ['Ask: is it fun, is it close, can I do it 2 times a week?', 'Pick the one with the most yes answers.', 'Write: "I will learn ___ because ___." Show it to a parent.'],
              small: 'Write the name of your activity in big letters.',
            },
            {
              key: 'fi-pick-weak', title: 'Pick the 1 skill in your sport that you avoid the most', minutes: 10, levels: LATER,
              how: ['Write 5 skills your sport needs.', 'Score yourself from 1 to 5 on each one, honestly.', 'Circle the lowest. That is what you train next.'],
              small: 'Write the one skill you avoid.',
            },
          ],
        },
        {
          key: 'fi-learn-basics',
          title: 'Learn the basics',
          doneWhen: 'You can explain 3 basic rules or moves of your activity to someone.',
          tasks: [
            {
              key: 'fi-base-watch', title: 'Watch 1 beginner lesson on your activity and write 3 tips', minutes: 15,
              how: ['Ask a parent to help you find a lesson by a coach.', 'Pause whenever you see something useful.', 'Write 3 tips in your own words. Try one of them right away.'],
              small: 'Watch 3 minutes and write 1 tip.',
            },
            {
              key: 'fi-base-safe', title: 'Write 3 safety rules for your activity', minutes: 10,
              how: ['Think about shoes, space, water, heat and who should be with you.', 'Write 3 rules, such as "no cycling without a helmet".', 'Add this one below them: stop if it hurts, and tell an adult.'],
              small: 'Write 1 safety rule and follow it today.',
            },
            {
              key: 'fi-base-stance', title: 'Practise the starting position of your activity 10 times', minutes: 10, levels: EARLY,
              how: ['Find out how to stand, sit or hold the bat, rope or racket.', 'Get into position, hold 5 seconds, then relax. Do it 10 times.', 'Ask someone at home to check it looks like the lesson.'],
              small: 'Get into position 3 times.',
            },
            {
              key: 'fi-base-explain', title: 'Explain one tricky rule or move in 1 minute, out loud', minutes: 10, levels: LATER,
              how: ['Pick something that beginners in your sport get wrong.', 'Explain it to a friend or family member in simple words.', 'If they look confused, show it with your body and try again.'],
              small: 'Say the explanation once to the mirror.',
            },
          ],
        },
        {
          key: 'fi-learn-drill',
          title: 'Practise 3 core skills',
          doneWhen: 'You have practised 3 skills and written a score for each one.',
          tasks: [
            {
              key: 'fi-drill-list', title: 'Write the 3 most useful skills of your activity', minutes: 5,
              how: ['Ask a friend or relative who plays it, or use your lesson notes.', 'Example for skipping: rhythm, soft landing, quick feet.', 'Put the easiest one first.'],
              small: 'Write the 1 skill you will start with.',
            },
            {
              key: 'fi-drill-one', title: 'Practise your first skill slowly for 10 minutes', minutes: 15,
              how: ['Warm up for 3 minutes.', 'Do the skill at half speed and care only about doing it neatly.', 'Rest whenever it gets messy. Write what got easier.'],
              small: 'Practise the first skill for 4 minutes.',
            },
            {
              key: 'fi-drill-score', title: 'Try your second skill 10 times and count the good ones', minutes: 10,
              how: ['Warm up, then decide what a "good one" looks like.', 'Try it 10 times with a short rest in the middle.', 'Write your score, such as 4 out of 10, with the date.'],
              small: 'Try it 5 times and write your score.',
            },
            {
              key: 'fi-drill-third', title: 'Practise your third skill in 3 rounds of 2 minutes', minutes: 15, count: 3,
              how: ['Warm up. Set a 2-minute timer for each round.', 'Rest 1 minute between rounds and shake your arms and legs.', 'In the last round, change one small thing and see if it helps.'],
              small: 'Do 1 round of 2 minutes.',
            },
            {
              key: 'fi-drill-hard', title: 'Repeat your weakest skill 20 times with one small change', minutes: 20, levels: PRO,
              how: ['Warm up, then do 5 tries and notice what goes wrong.', 'Change one thing: your feet, your grip or your timing.', 'Do 15 more with that change. Stop early if anything hurts.'],
              small: 'Do 5 tries with the one change.',
            },
          ],
        },
      ],
    },
    {
      key: 'fi-week',
      title: 'Build a weekly routine',
      parts: [
        {
          key: 'fi-plan-make',
          title: 'Make your weekly plan',
          doneWhen: 'Your plan shows at least 3 active days and 1 rest day, with times.',
          tasks: [
            {
              key: 'fi-plan-slots', title: 'Mark 3 free slots in your week for movement', minutes: 10, count: 3,
              how: ['Write your week from Monday to Sunday with school, tuition and work.', 'Find 3 slots when you are free and not too tired.', 'Write the exact time in each one, such as Tuesday 5:30.'],
              small: 'Mark 1 slot for this week.',
            },
            {
              key: 'fi-plan-fill', title: 'Fill each slot in your week with one kind of movement', minutes: 10,
              how: ['Mix them: one day for skill, one for strong moves, one for fun.', 'Write it next to the time, such as "Tuesday: skipping".', 'Write "rest" on at least 1 day. Rest is part of the plan.'],
              small: 'Fill in just your next slot.',
            },
            {
              key: 'fi-plan-tell', title: 'Show your weekly plan to a parent and fix any clash', minutes: 5,
              how: ['Ask: "Does any of this clash with family plans?"', 'Move the slot if it does.', 'Hang the final plan where everyone at home can see it.'],
              small: 'Tell a parent the day of your next session.',
            },
            {
              key: 'fi-plan-hard-easy', title: 'Mark each day in your plan as easy, medium or hard', minutes: 5, levels: LATER,
              how: ['Write E, M or H next to every day.', 'Check that no 2 hard days are next to each other.', 'Swap days until every hard day is followed by an easy one or rest.'],
              small: 'Mark only your hard days and check they are apart.',
            },
          ],
        },
        {
          key: 'fi-plan-ready',
          title: 'Make it easy to begin',
          doneWhen: 'Your things are in one place and you have a rainy-day plan.',
          tasks: [
            {
              key: 'fi-ready-kit', title: 'Put everything you need to move in one bag or corner', minutes: 5,
              how: ['Collect shoes, clothes, bottle, towel and your rope, bat or mat.', 'Put them in one place that you pass every day.', 'Tell people at home that this is your fitness corner.'],
              small: 'Put your shoes and bottle in one place.',
            },
            {
              key: 'fi-ready-link', title: 'Link your session to something you already do', minutes: 5,
              how: ['Pick a daily habit, such as coming home or finishing homework.', 'Write: "After I ___, I will put on my shoes."', 'Try it once right now, so it feels normal.'],
              small: 'Fill in the sentence: "After I ___, I will put on my shoes."',
            },
            {
              key: 'fi-ready-rain', title: 'Write a 10-minute indoor plan for rain, heat or exams', minutes: 10,
              how: ['Pick 4 quiet moves, such as squats, plank, wall push-ups, stretches.', 'Write 1 minute for each and repeat the list twice.', 'Do one round now to test it. Keep the plan in your fitness corner.'],
              small: 'Write 2 indoor moves for a rainy day.',
            },
            {
              key: 'fi-ready-block', title: 'Write what stopped you last time and one fix for it', minutes: 5, levels: LATER,
              how: ['Remember the last time you stopped exercising.', 'Write the real reason: exams, boredom, tiredness, no company.', 'Write one fix: "If ___ happens, I will do my 5-minute version."'],
              small: 'Write the main reason you stopped last time.',
            },
          ],
        },
        {
          key: 'fi-plan-run',
          title: 'Do your first full week',
          doneWhen: 'You did at least 3 sessions from your plan in 7 days.',
          tasks: [
            {
              key: 'fi-run-strong', title: 'Do 2 rounds of 5 strong moves at home', minutes: 15, count: 2,
              how: ['Warm up for 3 minutes.', 'One round: 8 squats, 8 wall push-ups, 6 lunges a side, 15-second plank, 8 heel raises.', 'Rest 2 minutes between rounds. Stop if it hurts, and stretch at the end.'],
              small: 'Do 1 round of any 3 moves.',
            },
            {
              key: 'fi-run-skill', title: 'Do your planned skill session and write one line about it', minutes: 20,
              how: ['Warm up, then practise one skill from your activity for 12 minutes.', 'Slow down when it gets messy. Drink water.', 'Stretch, then write what went well in one line.'],
              small: 'Practise one skill for 4 minutes.',
            },
            {
              key: 'fi-run-stretch', title: 'Stretch 5 body parts on your rest day', minutes: 10, count: 5,
              how: ['Go gently: neck, shoulders, back, hips and legs.', 'Hold each for 20 seconds and breathe slowly.', 'A light pull is fine. Pain means stop.'],
              small: 'Stretch 2 body parts that feel tight.',
            },
            {
              key: 'fi-run-steps', title: 'Climb stairs or do step-ups for 5 minutes, holding the rail', minutes: 10,
              how: ['Use safe stairs or one low step.', 'Go at a pace where you can still talk. Put your whole foot on the step.', 'Rest whenever you need. Stop if your knees hurt or you feel dizzy.'],
              small: 'Do step-ups for 2 minutes.',
            },
            {
              key: 'fi-run-review', title: 'Review your week and change 1 thing in the plan', minutes: 10,
              how: ['Count how many planned sessions you did.', 'Put a star on the best one and a question mark on the hardest one.', 'Change one thing: the time, the day or the activity.'],
              small: 'Count your sessions and write the number.',
            },
          ],
        },
      ],
    },
    {
      key: 'fi-join',
      title: 'Join others',
      parts: [
        {
          key: 'fi-join-buddy',
          title: 'Find a fitness buddy',
          doneWhen: 'One friend or family member has done a session with you.',
          tasks: [
            {
              key: 'fi-buddy-ask', title: 'Ask 2 friends or family members to do a session with you', minutes: 5, count: 2,
              how: ['Pick people you know well and who are kind.', 'Say: "I do 15 minutes of ___ on Saturday. Want to join me?"', 'If one says no, that\'s okay. Ask the other.'],
              small: 'Ask 1 person at home.',
            },
            {
              key: 'fi-buddy-mirror', title: 'Play the mirror game with someone for 5 minutes', minutes: 10,
              how: ['Stand face to face. One person moves, the other copies like a mirror.', 'Swap after 1 minute. Use squats, stretches, balances and silly moves.', 'End with a high five and slow breathing.'],
              small: 'Play the mirror game for 2 minutes.',
            },
            {
              key: 'fi-buddy-session', title: 'Do one 15-minute session with your buddy', minutes: 20,
              how: ['Agree on the time and place. If you go out, take a parent.', 'Warm up together, then each person picks 2 moves.', 'Ask them at the end: "What should we do next time?"'],
              small: 'Do 3 moves together at home.',
            },
            {
              key: 'fi-buddy-plan', title: 'Teach your buddy 1 skill and let them teach you one', minutes: 15, levels: LATER,
              how: ['Show your skill slowly 2 times, then let them try.', 'Say one thing they did well before you correct anything.', 'Swap roles and be a good student.'],
              small: 'Show your buddy one move.',
            },
          ],
        },
        {
          key: 'fi-join-game',
          title: 'Play a game with people you know',
          doneWhen: 'You have played 1 active game with 3 or more people.',
          tasks: [
            {
              key: 'fi-game-pick', title: 'Pick a game that 4 people can play in a small space', minutes: 5,
              how: ['Think of kho-kho, langdi, catch, badminton or a dance battle.', 'Check that you have the space and the things you need.', 'Write the rules in 3 lines so nobody argues.'],
              small: 'Write the name of 1 game everyone knows.',
            },
            {
              key: 'fi-game-invite', title: 'Invite 3 people you know to play this week', minutes: 10, count: 3,
              how: ['Ask cousins, classmates or neighbours your family knows.', 'Tell them the game, day, time and place. Get a parent\'s okay first.', 'Write who said yes.'],
              small: 'Invite 1 person.',
            },
            {
              key: 'fi-game-play', title: 'Play your game for 20 minutes with a parent\'s okay', minutes: 30,
              how: ['Warm everyone up for 3 minutes.', 'Play fair, share turns and take water breaks.', 'If someone gets hurt, stop the game and call an adult.'],
              small: 'Play a 5-minute game of catch with 1 person.',
            },
            {
              key: 'fi-game-lead', title: 'Lead a 5-minute warm-up for the group', minutes: 10, levels: LATER,
              how: ['Write 5 moves in order, 1 minute each.', 'Stand where everyone can see you and count out loud.', 'Watch the slowest person and go at their speed.'],
              small: 'Lead 2 warm-up moves for 1 person.',
            },
          ],
        },
        {
          key: 'fi-join-place',
          title: 'Look at a class, team or club',
          doneWhen: 'You and a parent have looked at 2 options and chosen yes, no or later.',
          tasks: [
            {
              key: 'fi-place-list', title: 'List 3 places to play or learn, together with a parent', minutes: 10, count: 3,
              how: ['Start with your school team, a society ground or a nearby class.', 'Write the days, timings and fees for each. Free ones count too.', 'Circle the one that is easiest to reach.'],
              small: 'Ask a parent about 1 place nearby.',
            },
            {
              key: 'fi-place-questions', title: 'Write 4 questions to ask the coach or PE teacher', minutes: 5,
              how: ['Ask about beginners, timing, fees and safety.', 'Example: "Is there a group for someone new like me?"', 'Leave space under each question for the answer.'],
              small: 'Write the 1 question that matters most to you.',
            },
            {
              key: 'fi-place-visit', title: 'Visit 1 class or practice with a parent and watch', minutes: 30,
              how: ['Go with a parent and stay together.', 'Notice: is the coach kind, do people get turns, is it safe?', 'Ask your questions, then talk about it at home before you decide.'],
              small: 'Ask your PE teacher or a parent one question about it.',
            },
            {
              key: 'fi-place-role', title: 'Offer to help your team with 1 small job', minutes: 10, levels: PRO,
              how: ['Ask the coach or captain what would help.', 'Pick one job: collecting balls, keeping score or helping a new player.', 'Do it at the next practice and ask how it went.'],
              small: 'Tell the captain you can help next time.',
            },
          ],
        },
      ],
    },
    {
      key: 'fi-fun',
      title: 'Take on a fun challenge',
      parts: [
        {
          key: 'fi-fun-choose',
          title: 'Choose your challenge',
          doneWhen: 'Your challenge has a date and a finish line that anyone can check.',
          tasks: [
            {
              key: 'fi-choose-ideas', title: 'Write 5 challenges that sound fun', minutes: 5,
              how: ['Think of skills: 50 skips in a row, a dance routine, 10 clean serves.', 'Keep it about what you can do, never how you look.', 'Put a star on the one that makes you smile.'],
              small: 'Write 2 challenges that sound fun.',
            },
            {
              key: 'fi-choose-test', title: 'Try your challenge once and write your starting score', minutes: 10,
              how: ['Warm up well first.', 'Do as much as you can neatly. Stop if it hurts.', 'Write the score and date. This is your start, so any number is fine.'],
              small: 'Try the easiest part of the challenge once.',
            },
            {
              key: 'fi-choose-date', title: 'Set a challenge date 2 to 4 weeks from today', minutes: 5,
              how: ['Check for exams, trips and festivals.', 'Pick a day and write: "On ___ I will ___."', 'Ask a parent to keep that time free.'],
              small: 'Pick the date and circle it on a calendar.',
            },
            {
              key: 'fi-choose-level', title: 'Set an easy, a good and a dream finish for your challenge', minutes: 10, levels: LATER,
              how: ['Easy: a little above your starting score.', 'Good: needs steady practice. Dream: only if everything goes well.', 'Write all 3. Reaching the easy one already counts as a win.'],
              small: 'Write your easy finish.',
            },
          ],
        },
        {
          key: 'fi-fun-train',
          title: 'Get ready for it',
          doneWhen: 'You have done 4 practice sessions for your challenge.',
          tasks: [
            {
              key: 'fi-train-split', title: 'Break your challenge into 3 smaller parts', minutes: 10,
              how: ['Example for a dance: first part, middle part, end.', 'Write what "done" looks like for each part.', 'Give each part its own practice day.'],
              small: 'Write the first small part.',
            },
            {
              key: 'fi-train-hardest', title: 'Practise the hardest part for 10 minutes', minutes: 15,
              how: ['Warm up for 3 minutes.', 'Go slowly, and rest after every few tries.', 'Write what helped. Stop for today if anything hurts.'],
              small: 'Practise the hardest part for 4 minutes.',
            },
            {
              key: 'fi-train-half', title: 'Do half of your challenge without stopping', minutes: 15,
              how: ['Warm up, then aim for half your finish line.', 'Keep a steady speed instead of starting fast.', 'Cool down and write how the last minute felt.'],
              small: 'Do a quarter of your challenge.',
            },
            {
              key: 'fi-train-rest', title: 'Plan an easy day and an early night before the big day', minutes: 5,
              how: ['Write only light stretching on the day before.', 'Lay out your clothes, shoes and water bottle.', 'Set your "get ready for bed" alarm.'],
              small: 'Lay out your clothes for the big day.',
            },
            {
              key: 'fi-train-full', title: 'Do a full practice run at an easy speed', minutes: 25, levels: PRO,
              how: ['Copy the real day: same place, same time, same shoes.', 'Do the whole challenge at an easy speed and take breaks if you need.', 'Write one thing to change before the big day.'],
              small: 'Practise only the start and the finish.',
            },
          ],
        },
        {
          key: 'fi-fun-do',
          title: 'Do the challenge and look back',
          doneWhen: 'You tried the challenge, wrote your result and picked what comes next.',
          tasks: [
            {
              key: 'fi-do-day', title: 'Do your challenge with 1 person you know watching', minutes: 30,
              how: ['Ask a family member or friend to watch and count.', 'Warm up, start slowly and drink water. Stop if it hurts.', 'Write the result, whatever it is. Trying it is the win.'],
              small: 'Do the first 5 minutes of your challenge.',
            },
            {
              key: 'fi-do-compare', title: 'Compare your result with your starting score', minutes: 5,
              how: ['Put the 2 scores side by side.', 'Write one reason for the change. Practice, sleep and rest all count.', 'If the score went down, write what you would do differently.'],
              small: 'Write the 2 scores next to each other.',
            },
            {
              key: 'fi-do-thank', title: 'Thank 1 person who helped you get here', minutes: 5,
              how: ['Think who joined you, taught you or drove you somewhere.', 'Tell them one exact thing that helped.', 'Ask what they would like to try with you next.'],
              small: 'Say thank you to one person at home.',
            },
            {
              key: 'fi-do-next', title: 'Write your next 4 weeks in 3 lines', minutes: 10,
              how: ['Line 1: what you will keep, such as 3 sessions a week.', 'Line 2: one new skill you want to learn.', 'Line 3: the day you will check again. Hang it in your fitness corner.'],
              small: 'Write the one habit you will keep.',
            },
          ],
        },
      ],
    },
  ],
  rhythm: [
    {
      key: 'fi-rhythm-mix', title: 'Do 3 rounds of your 4 favourite moves', minutes: 20, count: 3,
      how: ['Warm up for 3 minutes.', 'Do 8 of each move, then rest 1 minute.', 'Finish with your cool-down. Stop if it hurts.'],
      small: 'Do 1 round of your favourite moves.',
    },
    {
      key: 'fi-rhythm-walk', title: 'Take a 15-minute walk with family and spot 5 birds or trees', minutes: 15,
      how: ['Ask a parent or an adult at home to walk with you.', 'Walk briskly, but stay able to talk.', 'Name what you spot and see who finds more.'],
      small: 'Walk with someone at home for 5 minutes.',
    },
    {
      key: 'fi-rhythm-skill', title: 'Try one skill 20 times and beat last week\'s score', minutes: 15,
      how: ['Warm up and look at your last score.', 'Try 20 times with a rest in the middle.', 'Write the new score. Lower is okay, it shows you what to practise.'],
      small: 'Try the skill 5 times.',
    },
    {
      key: 'fi-rhythm-stretch', title: 'Do a 10-minute full-body stretch', minutes: 10,
      how: ['Start at the neck and move down to the feet.', 'Hold each stretch for 20 seconds and breathe slowly.', 'Never push into pain.'],
      small: 'Stretch your legs and back for 5 minutes.',
    },
    {
      key: 'fi-rhythm-balance', title: 'Beat your best one-leg balance time', minutes: 5,
      how: ['Stand near a wall for safety.', 'Try 3 times on each leg.', 'Write your best time and the date.'],
      small: 'Try once on each leg.',
    },
    {
      key: 'fi-rhythm-sleep', title: 'Write your last 3 bedtimes and pick tonight\'s', minutes: 5,
      how: ['Write when you slept on the last 3 nights.', 'Check if they are within 30 minutes of your bedtime.', 'Set tonight\'s "get ready" alarm.'],
      small: 'Set the "get ready for bed" alarm.',
    },
    {
      key: 'fi-rhythm-screen', title: 'Swap 10 minutes of screen time for movement', minutes: 10,
      how: ['Put your phone in another room and set a 10-minute timer.', 'Dance, skip, stretch or tidy your room fast.', 'Notice how you feel after and write one word.'],
      small: 'Move for 5 minutes before you open any app.',
    },
    {
      key: 'fi-rhythm-buddy', title: 'Do one session with a friend or family member', minutes: 20,
      how: ['Ask them today and agree on a time.', 'Each of you picks 3 moves or one game.', 'If you go out, take a parent.'],
      small: 'Do 3 moves with someone at home.',
    },
    {
      key: 'fi-rhythm-new', title: 'Learn 1 new move and add it to your list', minutes: 10,
      how: ['Pick a move from a lesson, your PE class or a friend.', 'Do it slowly 5 times and check your position.', 'Write its name and one tip. Skip it if it hurts.'],
      small: 'Try one new stretch for 1 minute.',
    },
    {
      key: 'fi-rhythm-chores', title: 'Turn 2 chores into a workout', minutes: 15, count: 2,
      how: ['Pick active chores, such as sweeping, carrying clothes or washing a cycle.', 'Do them a little faster than usual, with a straight back.', 'Tell your family the job is done.'],
      small: 'Do 1 active chore with music.',
    },
    {
      key: 'fi-rhythm-plan', title: 'Plan your next 3 sessions with a day and time', minutes: 5, count: 3,
      how: ['Look at your week and find 3 free slots.', 'Write what you will do in each one.', 'Leave a rest day after a hard day.'],
      small: 'Plan only your next session.',
    },
    {
      key: 'fi-rhythm-calm', title: 'Do 5 minutes of slow breathing and shoulder rolls', minutes: 5,
      how: ['Sit straight with both feet on the floor.', 'Breathe in for 4 counts and out for 6.', 'Roll your shoulders back 10 times at the end.'],
      small: 'Take 5 slow breaths and roll your shoulders.',
    },
    {
      key: 'fi-rhythm-game', title: 'Play an active game for 20 minutes with people you know', minutes: 25,
      how: ['Get a parent\'s okay for the place and time.', 'Warm up, then play fair and share turns.', 'Drink water in the break. Stop if someone is hurt.'],
      small: 'Play catch for 5 minutes.',
    },
  ],
};
