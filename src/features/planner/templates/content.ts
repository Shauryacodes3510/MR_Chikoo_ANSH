import type { PlannerTemplate } from '../plannerTypes';

/** Content creation goal. Never change a key after launch. Every public step is done with a parent. */
export const content: PlannerTemplate = {
  type: 'content',
  titles: ['Start making videos', 'Post one good video every week', 'Get confident on camera'],
  steps: [
    {
      key: 'co-topic', title: 'Pick your topic',
      parts: [
        {
          key: 'co-topic-list', title: 'Find what you can talk about',
          doneWhen: 'You have a list of 10 things and 3 are circled.',
          tasks: [
            { key: 'co-topic-list-ten', title: 'List 10 things you like, know or are learning', how: ['Think of games, food, drawing, school, sport and music.', 'Write small things too, like "folding paper planes".', "Don't judge the list yet."], minutes: 10, small: 'List 3 things you like', levels: ['beginner', 'tried'] },
            { key: 'co-topic-list-ask', title: 'Ask 3 family members or friends what you explain well', how: ['Ask: "What do you come to me for help with?"', 'Write their exact words.', 'Star any answer you hear twice.'], minutes: 10, small: 'Ask 1 person at home', count: 3 },
            { key: 'co-topic-list-best', title: 'Look at your last 5 videos and write the topic of each', how: ['Use practice videos too, not only posted ones.', 'Give each one marks for fun and for ease of making.', 'Circle the topic with the highest total.'], minutes: 10, small: 'Pick the 1 video you enjoyed making most', levels: ['tried', 'doing'] },
            { key: 'co-topic-list-talk', title: 'Talk for 1 minute about each of your top 3 topics', how: ['Set a timer and speak aloud, no camera needed.', 'Notice which one makes you want to keep talking.', 'Circle that topic.'], minutes: 5, small: 'Talk for 1 minute about 1 topic' },
          ],
        },
        {
          key: 'co-topic-choose', title: 'Choose one topic and one viewer',
          doneWhen: 'One line says who your videos are for and what they get.',
          tasks: [
            { key: 'co-topic-choose-ideas', title: 'Write 10 video ideas for your best topic', how: ['Finish these: "How to...", "3 mistakes in...", "I tried..."', 'Keep each idea to one line.', 'If you get stuck before 5, try another topic.'], minutes: 15, small: 'Write 3 video ideas' },
            { key: 'co-topic-choose-viewer', title: 'Describe one viewer in 4 short lines', how: ['Write their class or age group, not a real name.', 'Write what they like and what they find hard.', 'Write what they will learn or feel after your video.'], minutes: 10, small: 'Write what your viewer finds hard' },
            { key: 'co-topic-choose-line', title: 'Write your topic line: "I make videos about ___ for ___"', how: ['Fill in the topic, then the viewer.', 'Example: "I make videos about easy drawing for kids who think they can\'t draw."', 'Read it to someone at home and ask what they expect to see.'], minutes: 5, small: 'Fill in just the topic blank' },
          ],
        },
        {
          key: 'co-topic-safe', title: 'Agree on safety rules at home',
          doneWhen: 'A parent has said yes to your written safety rules.',
          tasks: [
            { key: 'co-topic-safe-rules', title: 'Write 5 safety rules for your videos with a parent', how: ['No school name, uniform, address, phone number or live location.', "No one else's face without asking them first.", 'A parent sees every video before it goes public.'], minutes: 15, small: 'Write the first 2 rules with a parent' },
            { key: 'co-topic-safe-face', title: 'Decide with a parent if you will show your face', how: ['Look at other ways: hands only, voice only, drawings or toys.', 'Try a 10 second clip of 2 ways.', 'Pick the one you and your parent like.'], minutes: 10, small: 'Talk to a parent and pick 1 way' },
            { key: 'co-topic-safe-spot', title: 'Check your filming spot for 5 private things', how: ['Look for uniforms, certificates, bills, number plates and family photos.', 'Move them, or turn the camera the other way.', 'Take a test photo and look again.'], minutes: 5, small: 'Take a test photo and find 1 thing to move' },
          ],
        },
      ],
    },
    {
      key: 'co-study', title: 'Study 10 good videos',
      parts: [
        {
          key: 'co-study-watch', title: 'Watch like a maker',
          doneWhen: '10 videos are written on your study page.',
          tasks: [
            { key: 'co-study-watch-pick', title: 'Pick 10 short videos on your topic to study', how: ['Choose ones under 2 minutes that you watched till the end.', 'Write the title and one reason you stayed.', 'Set a 15 minute timer so you do not keep scrolling.'], minutes: 15, small: 'Pick 3 videos to study' },
            { key: 'co-study-watch-three', title: 'Watch 3 of your chosen videos twice and take notes', how: ['First time, just watch.', 'Second time, pause and write: start, middle, end.', 'Write the one moment you liked most.'], minutes: 20, small: 'Watch 1 video twice and write its start and end', count: 3 },
            { key: 'co-study-watch-mute', title: 'Watch 2 videos with the sound off', how: ['Notice faces, hands, text and how often the picture changes.', 'Count the picture changes in 20 seconds.', 'Write one thing you understood without sound.'], minutes: 10, small: 'Watch 1 video with the sound off', count: 2 },
            { key: 'co-study-watch-rest', title: 'Study the other 5 videos and fill a small table', how: ['Make 4 columns: first line, length, what I learned, ending.', 'Fill one row for each video.', 'Star the best one overall.'], minutes: 30, small: 'Fill the table for 1 video', count: 5 },
          ],
        },
        {
          key: 'co-study-learn', title: 'Find what makes them work',
          doneWhen: 'You have a list of 5 tricks you want to try.',
          tasks: [
            { key: 'co-study-learn-hooks', title: 'Copy the first line of 5 videos and mark the best 2', how: ['Write the exact first words.', 'Ask: "Would I stop for this?"', 'Next to the best 2, write why they work.'], minutes: 10, small: 'Copy the first line of 2 videos' },
            { key: 'co-study-learn-own', title: 'Rewrite 3 good first lines for your own topic', how: ['Keep the shape, change the words.', '"I tried ___ for 7 days" can become "I drew one cat a day for 7 days".', 'Never copy a line exactly.'], minutes: 10, small: 'Rewrite 1 first line for your topic' },
            { key: 'co-study-learn-bad', title: 'Find 1 video you stopped watching and write 3 reasons why', how: ['Go back to the exact second you got bored.', 'Was it slow, unclear, too loud or too long?', 'Turn each reason into a rule for you.'], minutes: 10, small: 'Write 1 reason you stopped watching' },
            { key: 'co-study-learn-tricks', title: 'Choose 5 tricks to try in your own videos', how: ['Look at your notes and stars.', 'Pick simple ones: close up, question at the start, text on paper.', 'Write them on a card near your filming spot.'], minutes: 5, small: 'Choose 1 trick to try first' },
            { key: 'co-study-learn-compare', title: 'Compare your best video with one you admire, on 4 points', how: ['Points: first line, sound, light, ending.', 'Write who is better on each point and why.', 'Pick the one point you will improve this week.'], minutes: 15, small: 'Compare just the first 5 seconds of both', levels: ['doing'] },
          ],
        },
      ],
    },
    {
      key: 'co-make', title: 'Make 5 practice videos',
      parts: [
        {
          key: 'co-make-setup', title: 'Set up with what you have',
          doneWhen: 'A test clip has clear light, clear sound and a steady picture.',
          tasks: [
            { key: 'co-make-setup-light', title: 'Record 3 test clips in different spots to find the best light', how: ['Try near a window, facing it. Then try 2 other places.', 'Record 5 seconds in each.', 'Pick the clip where everything is easy to see.'], minutes: 10, small: 'Record 1 test clip facing a window', levels: ['beginner', 'tried'] },
            { key: 'co-make-setup-stand', title: 'Build a phone stand from books or a box', how: ['Lean the phone on a pile of books at eye height.', 'Put a rubber band or cloth so it does not slip.', 'Record 10 seconds and check it stays still.'], minutes: 10, small: 'Lean the phone on books and test it once' },
            { key: 'co-make-setup-sound', title: 'Record one sentence near and far, and compare the sound', how: ['Turn off the fan and TV if you can.', 'Record at one arm away, then at 3 steps away.', 'Listen to both and mark your best distance.'], minutes: 5, small: 'Record one sentence and listen for noise' },
            { key: 'co-make-setup-list', title: 'Write a 6-point check to do before every recording', how: ['Include light, sound, clean lens, battery, space and privacy.', 'Keep each point to 2 or 3 words.', 'Use it on a 10 second test clip.'], minutes: 10, small: 'Write 3 points to check', levels: ['tried', 'doing'] },
          ],
        },
        {
          key: 'co-make-first', title: 'Make your first 2 practice videos',
          doneWhen: '2 practice videos are saved on the phone, not posted.',
          tasks: [
            { key: 'co-make-first-learned', title: 'Record a 20 second video about something you learned today', how: ['Say what you learned, then why it is interesting.', 'Do it in one go, even with mistakes.', "Save it. Don't post it yet."], minutes: 10, small: 'Record one sentence about it' },
            { key: 'co-make-first-script', title: 'Write a 5-line script for your second practice video', how: ['Line 1 makes people curious. Lines 2 to 4 teach or show.', 'Line 5 ends it: "Try this today."', 'Read it aloud and cut hard words.'], minutes: 10, small: 'Write only the first and last line' },
            { key: 'co-make-first-record', title: 'Record your 5-line script 3 times and keep the best one', how: ['Put the script next to the phone.', 'Look at the lens, not at yourself.', 'Watch all 3 takes and delete two.'], minutes: 20, small: 'Record the script once' },
            { key: 'co-make-first-watch', title: 'Watch your practice videos and write 2 good points and 1 fix', how: ['Watch once with sound and once without.', 'Write 2 things that worked.', 'Write 1 thing to change next time. Only one.'], minutes: 10, small: 'Watch one and write 1 good point' },
          ],
        },
        {
          key: 'co-make-more', title: 'Make 3 more, each a little better',
          doneWhen: '5 practice videos are saved and one is chosen as the best.',
          tasks: [
            { key: 'co-make-more-show', title: 'Record practice video 3: show how to do one thing in 3 steps', how: ['Pick something you can finish in a minute, like a knot or a paper boat.', 'Say "Step 1, step 2, step 3" as your hands do it.', 'Keep the camera close to your hands.'], minutes: 25, small: 'Record only step 1' },
            { key: 'co-make-more-story', title: 'Record practice video 4: tell a true 30 second story', how: ['Start in the middle: "Everyone was staring at me..."', 'Say what happened, then what you learned.', "Leave out other people's names."], minutes: 20, small: 'Tell the story aloud once without recording' },
            { key: 'co-make-more-cut', title: 'Cut the slow parts from one practice video', how: ['Open the edit button in your phone gallery.', 'Trim the start so it begins with your first word.', 'Cut the end as soon as you finish talking.'], minutes: 10, small: 'Trim only the start' },
            { key: 'co-make-more-text', title: 'Record practice video 5 with 3 words shown on paper', how: ['Write 3 key words in thick, big letters on paper.', 'Hold up each one as you say it.', 'Check that the words can be read on a small screen.'], minutes: 20, small: 'Write 3 word cards and test 1 on camera' },
            { key: 'co-make-more-feedback', title: 'Show your best practice video to 2 family members or friends', how: ['Say nothing before it plays.', 'Ask: "Where did you get bored?" and "What did you learn?"', 'Write both answers.'], minutes: 10, small: 'Show it to 1 person at home', count: 2 },
          ],
        },
      ],
    },
    {
      key: 'co-post', title: 'Post the first one',
      parts: [
        {
          key: 'co-post-ready', title: 'Get your place ready',
          doneWhen: 'You and a parent have chosen where to post and set it up.',
          tasks: [
            { key: 'co-post-ready-where', title: 'Choose one place to share your videos, with a parent', how: ['Check the age rule of the app together.', "Under the age? Use a parent's account or a family group.", 'Pick only one place to begin with.'], minutes: 15, small: 'Ask a parent which place they are fine with' },
            { key: 'co-post-ready-name', title: 'Write 5 channel names and pick one with a parent', how: ['Use your topic, not your full name, school or birth year.', 'Say each one aloud. Is it easy to spell?', 'Search it with a parent to see if it is taken.'], minutes: 10, small: 'Write 2 channel names', levels: ['beginner', 'tried'] },
            { key: 'co-post-ready-about', title: 'Write a 2-line introduction for your page', how: ['Line 1: what you make and for whom.', 'Line 2: when new videos come.', 'Ask a parent to check that nothing private is in it.'], minutes: 5, small: 'Write line 1' },
            { key: 'co-post-ready-settings', title: 'Check 4 privacy settings of the page with a parent', how: ['Turn off location and messages from unknown people.', 'Set comments to hold for checking, if the app allows it.', 'Look at who can see and download your videos.'], minutes: 10, small: 'Turn off location with a parent' },
          ],
        },
        {
          key: 'co-post-go', title: 'Share your first video',
          doneWhen: 'Your first video is posted with a parent beside you.',
          tasks: [
            { key: 'co-post-go-plan', title: 'Choose your first video idea and write its first line', how: ['Pick the idea you can film in one place.', 'Write 3 first lines and say them aloud.', 'Keep the one that makes you curious.'], minutes: 10, small: 'Pick the idea from your list' },
            { key: 'co-post-go-record', title: 'Record your first real video, under 45 seconds', how: ['Check light, sound and private things first.', 'Record each part 2 times.', 'Keep the clearest take, not a perfect one.'], minutes: 30, small: 'Record only the first line' },
            { key: 'co-post-go-caption', title: 'Write a title and a 2-line caption for your video', how: ['The title says what people get: "Draw a cat in 5 lines".', 'In the caption, add one tip and one question.', 'Read it to a parent.'], minutes: 5, small: 'Write just the title' },
            { key: 'co-post-go-post', title: 'Post your first video with a parent', how: ['Watch it fully together, one last time.', 'Check your safety rules, then post it together.', 'Close the app for an hour. Go and celebrate.'], minutes: 15, small: 'Watch the final video with a parent' },
            { key: 'co-post-go-lesson', title: 'Write 3 things you learned from posting this video', how: ['Write what was easy and what was hard.', 'Write what you will do earlier next time.', 'Show the page to a parent.'], minutes: 5, small: 'Write 1 thing that was easier than you thought' },
          ],
        },
      ],
    },
    {
      key: 'co-rhythm', title: 'Keep a weekly rhythm',
      parts: [
        {
          key: 'co-rhythm-plan', title: 'Plan 4 weeks of videos',
          doneWhen: '4 ideas have a filming day and a posting day.',
          tasks: [
            { key: 'co-rhythm-plan-days', title: 'Choose one filming day and one posting day a week', how: ['Look at school, homework and rest first.', 'Keep 2 days between filming and posting.', 'Tell a parent, since you post together.'], minutes: 5, small: 'Choose just the filming day' },
            { key: 'co-rhythm-plan-four', title: 'Put 4 video ideas on a 4-week chart', how: ['Draw 4 boxes, one for each week.', 'Put the easiest idea in week 1.', 'Write what you need for each one.'], minutes: 10, small: 'Fill in the box for week 1' },
            { key: 'co-rhythm-plan-bank', title: 'Start an idea page and add 10 new ideas', how: ['Look at questions friends ask you about your topic.', 'Turn each question into one video idea.', 'Keep adding whenever something comes to mind.'], minutes: 15, small: 'Add 3 ideas to your idea page' },
            { key: 'co-rhythm-plan-series', title: 'Plan a 3-part series on one idea', how: ['Pick an idea too big for one video.', 'Split it: basics, common mistake, cool trick.', 'End each part with a hint about the next one.'], minutes: 15, small: 'Name the 3 parts of your series', levels: ['tried', 'doing'] },
          ],
        },
        {
          key: 'co-rhythm-do', title: 'Make 4 weekly videos',
          doneWhen: '4 videos are posted in 4 weeks, with a parent.',
          tasks: [
            { key: 'co-rhythm-do-script', title: "Write this week's script in 6 short lines", how: ['Begin with the result or a question.', 'Use one idea per line.', 'Read it with a timer. Aim for 40 seconds.'], minutes: 10, small: 'Write the first 2 lines' },
            { key: 'co-rhythm-do-film', title: "Film this week's video in one sitting", how: ['Set up the stand and do your checks.', 'Film line by line, not all at once.', 'Film 2 extra close-up shots of hands or objects.'], minutes: 30, small: 'Film the first 2 lines' },
            { key: 'co-rhythm-do-edit', title: 'Join your clips and cut every pause longer than 1 second', how: ['Use any free editor already on the phone.', 'Put clips in order, then trim each start and end.', 'Watch it once from start to end.'], minutes: 25, small: 'Put your clips in the right order' },
            { key: 'co-rhythm-do-post', title: "Post this week's video with a parent and tick your chart", how: ['Watch it together and check for private things.', 'Add the title and caption, then post.', 'Tick this week on your chart.'], minutes: 10, small: 'Write the title and show it to a parent' },
            { key: 'co-rhythm-do-two', title: 'Film 2 short videos on the same day to save time', how: ['Pick ideas that use the same place and things.', 'Write both scripts the day before.', 'Change your shirt or background between them.'], minutes: 30, small: 'Choose 2 ideas that you can film together', count: 2, levels: ['tried', 'doing'] },
          ],
        },
      ],
    },
    {
      key: 'co-numbers', title: 'Learn from the numbers',
      parts: [
        {
          key: 'co-numbers-read', title: 'Write down 3 simple numbers',
          doneWhen: 'Views, likes and comments of your last 4 videos are in a table.',
          tasks: [
            { key: 'co-numbers-read-table', title: 'Make a table with views, likes and comments for each video', how: ['Write one row for each video you posted.', 'Copy the numbers with a parent.', 'Family group only? Count replies and smiles instead.'], minutes: 10, small: 'Write the numbers for your latest video' },
            { key: 'co-numbers-read-drop', title: 'Find the second where most people stop watching', how: ['With a parent, open the video details and look for the watch graph.', 'No graph? Ask 3 friends or family where they got bored.', 'Watch that second and write what happens there.'], minutes: 15, small: 'Ask 1 family member where they got bored' },
            { key: 'co-numbers-read-calm', title: 'Write 3 good things about your videos that numbers cannot show', how: ['Think of skills: speaking, editing, courage.', 'Compare with your first practice video.', 'Read this page on days when views are low.'], minutes: 5, small: 'Write 1 skill you have now' },
          ],
        },
        {
          key: 'co-numbers-use', title: 'Use what you learned',
          doneWhen: 'One new video uses a lesson from your numbers.',
          tasks: [
            { key: 'co-numbers-use-best', title: 'Compare your best and weakest video and write 3 differences', how: ['Look at the topic, the first line and the length.', 'Write each difference in one line.', 'Circle the one you can use again.'], minutes: 10, small: 'Write 1 difference between them' },
            { key: 'co-numbers-use-guess', title: 'Write one guess to test in your next video', how: ['Use: "If I ___, more people will ___."', 'Example: "If I show the result first, more people will stay."', 'Change only that one thing.'], minutes: 5, small: 'Finish the line: "If I ___"' },
            { key: 'co-numbers-use-remake', title: 'Remake your weakest video with a stronger first 3 seconds', how: ['Keep the same idea.', 'Start with the result, a question or a surprise.', 'Compare old and new with someone at home. No need to post it.'], minutes: 30, small: 'Record a new first 3 seconds' },
            { key: 'co-numbers-use-titles', title: 'Write 5 titles for your next video and let 2 friends choose', how: ['Make one a question, one with a number, one very short.', 'Show the list to 2 friends or family members.', 'Use the one they pick fastest.'], minutes: 10, small: 'Write 2 titles and pick one', levels: ['tried', 'doing'] },
          ],
        },
      ],
    },
    {
      key: 'co-people', title: 'Build a small community',
      parts: [
        {
          key: 'co-people-reply', title: 'Talk with your viewers safely',
          doneWhen: 'You have replied to 5 kind comments with a parent.',
          tasks: [
            { key: 'co-people-reply-rules', title: 'Write 4 comment rules with a parent', how: ['Never share your age, school, phone number or plans.', 'No private chats with viewers. Delete and block rude ones.', 'Tell a parent at once if a message feels strange.'], minutes: 10, small: 'Write 2 comment rules with a parent' },
            { key: 'co-people-reply-five', title: 'Reply to 5 kind comments with a parent', how: ['Thank them and mention what they said.', 'Answer questions about your topic only.', 'No comments yet? Reply to what family and friends told you.'], minutes: 10, small: 'Reply to 1 kind comment with a parent', count: 5 },
            { key: 'co-people-reply-question', title: 'Write 3 easy questions to ask at the end of videos', how: ['Make them quick to answer: "Cat or dog next?"', 'Ask about the topic, never about private life.', 'Use one in your next video.'], minutes: 5, small: 'Write 1 question for your next video' },
          ],
        },
        {
          key: 'co-people-together', title: 'Make something with others',
          doneWhen: 'One video was made from an idea by a viewer or friend.',
          tasks: [
            { key: 'co-people-together-ask', title: 'Make a video that answers one question from a viewer or friend', how: ['Pick a question you can answer in 30 seconds.', 'Read the question first, without saying who asked.', 'Post it only after a parent has watched it.'], minutes: 30, small: 'Choose the question and write your answer' },
            { key: 'co-people-together-friend', title: 'Plan one video with a friend you know in real life', how: ['Both of you ask your parents first.', 'Give each person 3 lines to say.', 'Fix a time and place where a parent will be present.'], minutes: 15, small: 'Write the video idea to share with your friend' },
            { key: 'co-people-together-challenge', title: 'Create a 3-day mini challenge about your topic', how: ['Give one tiny action a day, like "draw one leaf".', 'Keep it safe, free and easy to do at home.', 'Try all 3 days yourself first.'], minutes: 20, small: 'Write the 3 daily actions', levels: ['tried', 'doing'] },
          ],
        },
        {
          key: 'co-people-next', title: 'Plan your next 3 months',
          doneWhen: 'One goal you control is written, with a reason.',
          tasks: [
            { key: 'co-people-next-look', title: 'Watch your first and latest video and write 5 things that improved', how: ['Play them one after the other.', 'Look at voice, light, start, length and confidence.', 'Show both to someone who cheered for you.'], minutes: 10, small: 'Write 2 things that improved' },
            { key: 'co-people-next-goal', title: 'Write a 3-month goal that you fully control', how: ['"Make 12 videos" is in your control. "Get 1000 followers" is not.', 'Write the number and the last date.', 'Add one line on why it matters to you.'], minutes: 5, small: 'Write how many videos you will make' },
            { key: 'co-people-next-skill', title: 'Choose one new skill and practise it for 15 minutes', how: ['Pick one: voice, drawing titles, faster cuts or better light.', 'Record a clip before and after you practise.', 'Write what changed.'], minutes: 20, small: 'Choose the skill and record a "before" clip' },
          ],
        },
      ],
    },
  ],
  rhythm: [
    { key: 'co-weekly-ideas', title: 'Add 3 new ideas to your idea page', how: ['Think of what confused, surprised or amused you this week.', 'Write each as a video title.', 'Star the one you can film soonest.'], minutes: 5, small: 'Add 1 new idea', count: 3 },
    { key: 'co-weekly-script', title: 'Write a 6-line script for your next video', how: ['Line 1 makes people curious.', 'Lines 2 to 5 show or teach one thing.', 'Line 6 asks a simple question.'], minutes: 10, small: 'Write the first line and the last line' },
    { key: 'co-weekly-film', title: 'Film your next video in one sitting', how: ['Check light, sound, battery and privacy.', 'Film one line at a time, twice each.', 'Add one close-up shot.'], minutes: 30, small: 'Film just the first line' },
    { key: 'co-weekly-edit', title: 'Edit your clips into a video under 60 seconds', how: ['Put the best takes in order.', 'Cut pauses and repeated words.', 'Watch once with the sound off.'], minutes: 25, small: 'Trim the start of your best clip' },
    { key: 'co-weekly-post', title: 'Post a finished video with a parent', how: ['Watch it together first.', 'Check your safety rules, title and caption.', 'Post it and tick your chart.'], minutes: 10, small: 'Show the finished video to a parent' },
    { key: 'co-weekly-reply', title: 'Reply to 3 kind comments with a parent', how: ['Thank them and answer in one line.', 'Ignore rude ones, or let a parent remove them.', 'Copy one useful comment to your idea page.'], minutes: 10, small: 'Reply to the newest kind comment with a parent', count: 3 },
    { key: 'co-weekly-numbers', title: "Update your table with last week's numbers", how: ['Write views, likes and comments with a parent.', 'Mark if each went up or down.', 'Write one reason in a short line.'], minutes: 5, small: 'Write the views of 1 video' },
    { key: 'co-weekly-study', title: 'Study 1 great video and write 3 things it does well', how: ['Watch it twice, once without sound.', 'Look at the first line, the changes and the ending.', 'Pick one thing to try yourself.'], minutes: 10, small: 'Study only the first 5 seconds' },
    { key: 'co-weekly-hooks', title: 'Write 5 first lines for one idea and say them aloud', how: ['Try a question, a number, a surprise, a mistake and a promise.', 'Say each one as if the camera is on.', 'Circle the line that sounds most like you.'], minutes: 10, small: 'Write 2 first lines' },
    { key: 'co-weekly-voice', title: 'Practise speaking clearly for 5 minutes', how: ['Read any page aloud, slowly, with a pen as your microphone.', 'Read it again and smile. Hear the change.', 'Record the last 20 seconds and listen.'], minutes: 5, small: 'Read 5 lines aloud, slowly' },
    { key: 'co-weekly-feedback', title: 'Show your next video to 1 friend or family member before posting', how: ['Say nothing while it plays.', 'Ask what they learned and where they got bored.', 'Fix one thing, then check with a parent before you post.'], minutes: 15, small: 'Ask someone at home for 1 thing to fix' },
    { key: 'co-weekly-clean', title: 'Delete 10 old clips you do not need', how: ['Start with blurry and repeated ones.', 'Keep your final videos and your first video.', 'Check how much space is now free.'], minutes: 10, small: 'Delete 3 blurry clips' },
  ],
};
