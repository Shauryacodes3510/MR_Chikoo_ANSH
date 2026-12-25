import type { PlannerTemplate } from '../plannerTypes';

/** Speaking, singing, acting or dancing in front of people. Never change a key after launch. */
export const stage: PlannerTemplate = {
  type: 'stage',
  titles: ['Speak on stage without fear', 'Sing in front of my whole school', 'Act in a school play', 'Perform at my school annual day'],
  steps: [
    {
      key: 'sg-piece', title: 'Choose what you will perform',
      parts: [
        {
          key: 'sg-piece-pick', title: 'Pick your piece',
          doneWhen: 'One short speech, song, poem or scene is chosen.',
          tasks: [
            { key: 'sg-piece-pick-kind', title: 'Choose what you want to do on stage', how: ['Write: speaking, singing, acting, dancing.', 'Give each one marks from 1 to 5 for how much fun it is.', 'Circle the one with the most marks.'], minutes: 5, small: 'Say which one feels like the most fun', levels: ['beginner', 'tried'] },
            { key: 'sg-piece-pick-watch', title: 'Watch 2 performers you like and write what they do well', how: ['Ask a parent to help you find good videos.', 'Watch the hands, eyes, voice and feet.', 'Write 2 good things about each performer.'], minutes: 20, small: 'Watch 1 performer for 5 minutes', count: 2 },
            { key: 'sg-piece-pick-list', title: 'List 5 short pieces you could perform', how: ['Think of poems, songs, speeches and scenes from school books.', 'Each piece should take 1 to 3 minutes.', 'Ask someone at home to add one idea.'], minutes: 10, small: 'List 2 pieces you already know a little' },
            { key: 'sg-piece-pick-choose', title: 'Choose 1 piece and read it aloud 2 times', how: ['Pick the one you like to say or sing.', 'Read it slowly the first time.', 'The second time, change your voice where the feeling changes.'], minutes: 10, small: 'Read your favourite piece aloud once' },
          ],
        },
        {
          key: 'sg-piece-learn', title: 'Learn it by heart',
          doneWhen: 'You can do the whole piece without looking at the paper.',
          tasks: [
            { key: 'sg-piece-learn-meaning', title: 'Write what each part of your piece means', how: ['Split the piece into 3 or 4 parts.', 'Write one line for each part in your own words.', 'Add the feeling: happy, sad, angry or calm.'], minutes: 10, small: 'Write the feeling of the first part' },
            { key: 'sg-piece-learn-first', title: 'Learn the first half by heart', how: ['Read one line, look up and say it.', 'Add the next line and say both.', 'Go on like this until you reach the middle.'], minutes: 15, small: 'Learn the first 2 lines by heart' },
            { key: 'sg-piece-learn-second', title: 'Learn the second half by heart', how: ['Say the first half once from memory.', 'Learn the new lines one by one.', 'Join both halves at the end.'], minutes: 15, small: 'Learn the last 2 lines by heart' },
            { key: 'sg-piece-learn-full', title: 'Say the full piece 3 times without the paper', how: ['Put the paper on the other side of the room.', 'Forgot a line? Say what you remember and go on.', 'Look at the paper only at the end.'], minutes: 10, small: 'Say the first half without the paper' },
          ],
        },
      ],
    },
    {
      key: 'sg-body', title: 'Train your voice and body',
      parts: [
        {
          key: 'sg-body-voice', title: 'Make your voice clear',
          doneWhen: 'Someone in the next room can understand every word.',
          tasks: [
            { key: 'sg-body-voice-breath', title: 'Practise 5 slow breaths, then speak on each breath out', how: ['Put a hand on your stomach and feel it move out.', 'Breathe in for 4 counts and out for 4.', 'On each breath out, say one line of your piece.'], minutes: 5, small: 'Practise 3 slow breaths and say your first line' },
            { key: 'sg-body-voice-clear', title: 'Say 3 tongue twisters slowly, then faster', how: ['Try "She sells sea shells" or one in your own language.', 'Say it slowly 3 times. Move your lips a lot.', 'Go faster only when each word is clear.'], minutes: 5, small: 'Say 1 tongue twister 3 times' },
            { key: 'sg-body-voice-loud', title: 'Test your voice from across the room', how: ['Ask someone at home to stand far away.', 'Say 5 lines without shouting. Open your mouth wide.', 'Ask which words were not clear, then say them again.'], minutes: 10, small: 'Say 2 lines to someone across the room' },
            { key: 'sg-body-voice-pause', title: 'Mark 5 places to stop for a second in your piece', how: ['Read it and find the important words.', 'Draw a line before each one.', 'Perform it with the stops. Silence makes people listen.'], minutes: 10, small: 'Mark 2 places to stop for a second' },
          ],
        },
        {
          key: 'sg-body-move', title: 'Stand and move well',
          doneWhen: 'You can do the piece with steady feet, open hands and eyes up.',
          tasks: [
            { key: 'sg-body-move-stand', title: 'Practise standing still and strong for 2 minutes', how: ['Feet a little apart, shoulders down, hands at your sides.', 'Stand like this in front of a mirror for 1 minute.', 'Then say your piece without moving your feet.'], minutes: 5, small: 'Hold a strong pose for 30 seconds', levels: ['beginner', 'tried'] },
            { key: 'sg-body-move-hands', title: 'Choose 3 hand moves that fit your words', how: ['Find 3 words where your hands can help.', 'Try a big move and a small move for each.', 'Keep the ones that feel natural.'], minutes: 10, small: 'Choose 1 hand move for 1 word' },
            { key: 'sg-body-move-eyes', title: 'Put 3 paper faces on the wall and look at each one', how: ['Draw 3 faces and put them left, middle and right.', 'Say one line to each face.', 'Look for the whole line, then move on.'], minutes: 15, small: 'Say 3 lines to 1 spot on the wall' },
            { key: 'sg-body-move-face', title: 'Practise 4 feelings in front of a mirror', how: ['Try happy, sad, angry and surprised.', 'Say the same line with each feeling.', 'Pick the one that fits your piece best.'], minutes: 5, small: 'Say 1 line with 2 different feelings' },
          ],
        },
      ],
    },
    {
      key: 'sg-record', title: 'Record yourself in private',
      parts: [
        {
          key: 'sg-record-first', title: 'Make and study a first recording',
          doneWhen: 'You have watched one recording and know 2 things to work on.',
          tasks: [
            { key: 'sg-record-first-place', title: 'Set up a quiet place to record', how: ['Choose a room with light on your face.', 'Rest the phone on some books, as high as your eyes.', 'Record 10 seconds to test the sound.'], minutes: 10, small: 'Record a 10 second test' },
            { key: 'sg-record-first-take', title: 'Record your full piece one time, just for you', how: ['Do one warm up breath.', 'Record from start to end. Do not stop for mistakes.', 'Keep it private. Do not post it.'], minutes: 10, small: 'Record only your first 4 lines' },
            { key: 'sg-record-first-good', title: 'Watch your recording and write 3 good things', how: ['Many people feel odd when they see themselves. That is normal.', 'Watch it one time and only look for good things.', 'Write 3, even small ones.'], minutes: 10, small: 'Write 1 good thing about your recording' },
            { key: 'sg-record-first-fix', title: 'Listen again and choose 2 things to work on', how: ['Listen once without looking at the picture.', 'Then watch once without sound.', 'Write 2 things only, like "slower" or "look up".'], minutes: 10, small: 'Choose 1 thing to work on' },
          ],
        },
        {
          key: 'sg-record-better', title: 'Fix it and record again',
          doneWhen: 'Your new recording is better than the first in 2 ways.',
          tasks: [
            { key: 'sg-record-better-one', title: 'Practise your first fix 5 times', how: ['Pick the lines where the problem is.', 'Do just those lines, slowly.', 'Then do them once at normal speed.'], minutes: 10, small: 'Practise your first fix 2 times' },
            { key: 'sg-record-better-two', title: 'Practise your second fix in the full piece', how: ['Do the piece once and think only of this fix.', 'Clap softly each time you forget it.', 'Do it again and try for fewer claps.'], minutes: 10, small: 'Practise your second fix on 3 lines' },
            { key: 'sg-record-better-open', title: 'Make your first 10 seconds stronger', how: ['Try 3 ways to begin: a stop, a question or a strong first line.', 'Do each one standing up.', 'Keep the one that you like most.'], minutes: 10, small: 'Try 1 new way to begin' },
            { key: 'sg-record-better-again', title: 'Record your piece again and compare it with the first', how: ['Record it once from start to end.', 'Watch the old one, then the new one.', 'Write 2 things that are better now.'], minutes: 15, small: 'Record 1 minute and compare it' },
          ],
        },
      ],
    },
    {
      key: 'sg-home', title: 'Perform for your family',
      parts: [
        {
          key: 'sg-home-ready', title: 'Get ready for a home show',
          doneWhen: 'Your family knows the day, and your home stage is ready.',
          tasks: [
            { key: 'sg-home-ready-invite', title: 'Invite 2 family members to a 5 minute show', how: ['Choose people who are kind and make you feel safe.', 'Fix a day and time.', 'Tell them they only need to watch and clap.'], minutes: 5, small: 'Tell 1 person at home about your show', count: 2 },
            { key: 'sg-home-ready-stage', title: 'Make a small stage at home', how: ['Clear a corner and put chairs in front of it.', 'Mark your place on the floor with tape or a mat.', 'Check that people can see you and hear you.'], minutes: 10, small: 'Mark your place on the floor' },
            { key: 'sg-home-ready-hello', title: 'Practise your hello and your thank you', how: ['Say your name and the name of the piece.', 'After the piece, wait 1 second, smile and say thank you.', 'Do hello and thank you 3 times.'], minutes: 5, small: 'Say your hello line 2 times' },
            { key: 'sg-home-ready-calm', title: 'Make your own 3 step plan for nerves', how: ['Nerves are normal. Your body is getting ready.', 'Pick 3 things: slow breaths, a sip of water, one kind sentence to yourself.', 'Write them on a small card.'], minutes: 10, small: 'Write 1 kind sentence to say to yourself' },
          ],
        },
        {
          key: 'sg-home-show', title: 'Do the show and learn',
          doneWhen: 'You performed for your family and changed one thing after it.',
          tasks: [
            { key: 'sg-home-show-run', title: 'Do a full practice in your show clothes', how: ['Walk in, say hello, perform and say thank you.', 'Do not stop if something goes wrong.', 'Practise what to do if you forget: breathe and go to the next line.'], minutes: 15, small: 'Practise walking in and saying hello' },
            { key: 'sg-home-show-show', title: 'Give a small show for your family', how: ['Use your plan for nerves first.', 'Say hello, perform and say thank you.', 'Smile at the end, even if you made a mistake. You did it!'], minutes: 15, small: 'Give a 1 minute show to 1 person at home' },
            { key: 'sg-home-show-ask', title: 'Ask your family for 2 good things and 1 tip', how: ['Ask: "Which part did you like?" and "Where could you not hear me?"', 'Listen and only say thank you.', 'Write what they say.'], minutes: 5, small: 'Ask 1 person which part they liked' },
            { key: 'sg-home-show-change', title: 'Change 1 thing in your piece after their tips', how: ['Pick the tip that helps most.', 'Practise the changed part 5 times.', 'Do the full piece once with the change.'], minutes: 15, small: 'Practise the changed part 2 times' },
          ],
        },
      ],
    },
    {
      key: 'sg-friends', title: 'Perform for friends and class',
      parts: [
        {
          key: 'sg-friends-small', title: 'Start with a few friends',
          doneWhen: '3 friends or relatives have seen your piece.',
          tasks: [
            { key: 'sg-friends-small-one', title: 'Show your piece to 1 friend you trust', how: ['Pick a friend who will not laugh at you.', 'Do it at school in a quiet place, or at home.', 'Ask how they felt when they watched you.'], minutes: 15, small: 'Say your first 4 lines to a friend' },
            { key: 'sg-friends-small-group', title: 'Show your piece to 3 friends or cousins together', how: ['Do it at break time, or at home when a parent is there.', 'Look at each person at least one time.', 'Write how it was different from the show at home.'], minutes: 20, small: 'Ask 3 friends or cousins if they want to watch', count: 3 },
            { key: 'sg-friends-small-noise', title: 'Practise your piece with noise around you', how: ['Turn on a fan or some music.', 'Perform, and keep your eyes on one spot.', 'If something breaks in, stop, breathe and go on.'], minutes: 10, small: 'Say 5 lines with music on' },
            { key: 'sg-friends-small-surprise', title: 'Talk for 1 minute on a surprise topic', how: ['Write 6 topics on small papers and mix them. Try rain, my school bag or mangoes.', 'Pick one and think for 20 seconds.', 'Speak for 1 minute to a friend or a mirror. Silly is fine.'], minutes: 10, small: 'Talk for 30 seconds about your favourite food' },
          ],
        },
        {
          key: 'sg-friends-class', title: 'Speak or perform in class',
          doneWhen: 'You have performed or spoken once in front of your class.',
          tasks: [
            { key: 'sg-friends-class-hand', title: 'Answer 1 question aloud in class', how: ['Pick a subject you like.', 'Raise your hand once, even if you feel nervous.', 'Speak loudly enough for the last row.'], minutes: 5, small: 'Write 1 question you could ask in class' },
            { key: 'sg-friends-class-teacher', title: 'Ask a teacher for 3 minutes in front of the class', how: ['Choose a teacher you feel fine with.', 'Say what you want to perform and how long it is.', 'Ask which day is good.'], minutes: 10, small: 'Write what you will say to the teacher' },
            { key: 'sg-friends-class-before', title: 'Practise your class show 2 times, standing up', how: ['Do it with your hello and thank you.', 'Time it. Cut something if it is longer than 3 minutes.', 'Pack what you need in your school bag.'], minutes: 15, small: 'Practise the start and the end once' },
            { key: 'sg-friends-class-after', title: 'Write 3 lines about how your class show went', how: ['Do this on the same day.', 'Write what went well, what was hard and how you felt after it.', 'Not done yet? Write what you will try first.'], minutes: 5, small: 'Write 1 thing you are proud of' },
          ],
        },
      ],
    },
    {
      key: 'sg-event', title: 'Go on a bigger stage',
      parts: [
        {
          key: 'sg-event-plan', title: 'Find an event and prepare',
          doneWhen: 'You have your name in for one school event and a practice plan.',
          tasks: [
            { key: 'sg-event-plan-find', title: 'Ask a teacher which school events are coming up', how: ['Ask about assembly, annual day, debates and contests.', 'Write the date and the last day to give your name.', 'Choose the one that feels a little scary, but possible.'], minutes: 10, small: 'Look at the school notice board for 1 event' },
            { key: 'sg-event-plan-join', title: 'Give your name for 1 school event', how: ['Ask a parent first if the day is fine.', 'Give your name to the teacher in charge.', 'Write the date on a calendar at home.'], minutes: 10, small: 'Ask a parent if you can join the event' },
            { key: 'sg-event-plan-plan', title: 'Plan 10 short practices before the event', how: ['Count the days that are left.', 'Mark 10 of them for 15 minutes of practice.', 'Leave the last day before the event light.'], minutes: 10, small: 'Mark your next 3 practice days' },
            { key: 'sg-event-plan-polish', title: 'Practise the 3 hardest places in your piece', how: ['Find 3 places where you often slip.', 'Do each one slowly 3 times.', 'Then do the full piece without stopping.'], minutes: 15, small: 'Practise the 1 hardest place 3 times' },
          ],
        },
        {
          key: 'sg-event-do', title: 'Perform and keep growing',
          doneWhen: 'You performed at an event and chose what to do next.',
          tasks: [
            { key: 'sg-event-do-place', title: 'Walk on the real stage before the event', how: ['Ask a teacher when the stage is free.', 'Stand in the middle and look at the last row.', 'Say 3 lines, with the microphone if you can.'], minutes: 10, small: 'Find out where you will stand and wait' },
            { key: 'sg-event-do-last', title: 'Do 1 last practice for your family', how: ['Wear your event clothes.', 'Do it once from start to end.', 'Then stop, pack your things and sleep early.'], minutes: 15, small: 'Pack your clothes and your notes' },
            { key: 'sg-event-do-learn', title: 'Write what went well and 1 thing for next time', how: ['Do it on the day of the event, or the day after.', 'Write 3 good things first.', 'Then write one thing to practise. Event not here yet? Use your last practice.'], minutes: 10, small: 'Write your best moment on stage' },
            { key: 'sg-event-do-next', title: 'Choose your next piece and your next stage', how: ['Pick something a bit longer or a bit harder.', 'Ask a teacher or a parent about the next chance to perform.', 'Write the piece, the place and the month.'], minutes: 10, small: 'Choose the name of your next piece' },
          ],
        },
      ],
    },
  ],
  rhythm: [
    { key: 'sg-week-warm', title: 'Do a 5 minute voice and body warm up', how: ['Roll your shoulders and shake your hands.', 'Take 5 slow breaths and hum for 1 minute.', 'Say 2 tongue twisters slowly.'], minutes: 5, small: 'Take 3 slow breaths and hum for 1 minute' },
    { key: 'sg-week-topic', title: 'Talk for 2 minutes on a topic you pick from a bowl', how: ['Write 10 topics on small papers.', 'Pick one and think for 30 seconds.', 'Speak to a family member, with a start, a middle and an end.'], minutes: 5, small: 'Talk for 1 minute on any topic' },
    { key: 'sg-week-record', title: 'Record 1 minute and find 1 thing to fix', how: ['Keep the recording private.', 'Watch it once and write one good thing first.', 'Fix one thing and record it again.'], minutes: 10, small: 'Listen to an old recording and note 1 good thing' },
    { key: 'sg-week-lines', title: 'Learn 8 new lines by heart', how: ['Pick a poem, a song or a scene you like.', 'Learn 2 lines at a time.', 'Say all 8 before you go to bed.'], minutes: 15, small: 'Learn 2 new lines by heart' },
    { key: 'sg-week-home', title: 'Show 1 short piece to someone at home', how: ['Stand up and say hello first.', 'Perform it without stopping.', 'Ask for one good thing and one tip.'], minutes: 10, small: 'Show just your favourite 4 lines' },
    { key: 'sg-week-watch', title: 'Watch 1 great performer and try 1 thing they do', how: ['Choose the video with a parent.', 'Watch one minute 2 times.', 'Try the same stop, look or move in your own piece.'], minutes: 15, small: 'Write 1 thing you like about a performer' },
    { key: 'sg-week-story', title: 'Tell a true story from your week in 2 minutes', how: ['Pick something funny or strange.', 'Say where you were, what happened and how it ended.', 'Tell it to your family at dinner.'], minutes: 10, small: 'Tell 1 funny thing from today to someone at home' },
    { key: 'sg-week-read', title: 'Read 1 page aloud with feeling', how: ['Pick a story with 2 people talking.', 'Give each person a different voice.', 'Read slowly and stop at each full stop.'], minutes: 5, small: 'Read half a page aloud' },
    { key: 'sg-week-class', title: 'Answer or ask a question 2 times in class', how: ['Use any 2 lessons this week.', 'Speak so that the last row can hear you.', 'Write how it felt after each time.'], minutes: 10, small: 'Write 1 question to ask in class', count: 2 },
    { key: 'sg-week-old', title: 'Practise 1 old piece so you do not forget it', how: ['Pick a piece you performed before.', 'Do it once without the paper.', 'Fix the lines you forgot, then do it again.'], minutes: 10, small: 'Say the first half of an old piece' },
  ],
};
