import type { PlannerTemplate } from '../plannerTypes';

/** Family goal. Families differ: never assume two parents, a happy home or spare money. Never ask a child to fix adults' problems. Never change a key after launch. */
export const family: PlannerTemplate = {
  type: 'family',
  titles: ['Spend more good time with my family', 'Get closer to my people at home', 'Collect our family stories', 'Eat together without phones'],
  steps: [
    {
      key: 'fa-start', title: 'Start small at home',
      parts: [
        {
          key: 'fa-start-notice', title: 'Notice your time together',
          doneWhen: 'You know when your people are free and what they enjoy.',
          tasks: [
            { key: 'fa-start-notice-people', title: 'Write the names of the people who matter to you', how: ['Family can be big or small. A cousin or an old family friend counts too.', 'Write one thing you like about each person.', 'Circle one person you want more time with.'], minutes: 10, small: 'Write 2 names and what you like about them' },
            { key: 'fa-start-notice-when', title: 'Find 3 times this week when someone at home is free', how: ['Think of tea, dinner, the walk to school or bedtime.', 'Ask them if that time is good.', 'Write the times on a page.'], minutes: 5, small: 'Find 1 time when someone is free', count: 3 },
            { key: 'fa-start-notice-likes', title: 'Ask 2 people at home what they loved doing at your age', how: ['Ask when they are resting.', 'Ask one more question about it: "Who was with you?"', 'Write their answer.'], minutes: 10, small: 'Ask 1 person at home about their favourite game as a child', count: 2 },
            { key: 'fa-start-notice-sit', title: 'Give someone at home 10 minutes of your full time', how: ['Go where they are, with no phone in your hand.', 'Ask about their day, or just help quietly.', 'Let them talk. You do not have to fix anything.'], minutes: 10, small: 'Give someone at home 5 minutes' },
          ],
        },
        {
          key: 'fa-start-meal', title: 'Have meals without phones',
          doneWhen: 'You have had 3 meals with someone at home with no phones.',
          tasks: [
            { key: 'fa-start-meal-ask', title: 'Ask someone at home to try one meal without phones', how: ['Say why: "I want to talk with you."', 'Let them pick the meal.', 'If they are busy, ask for tea or a snack time.'], minutes: 5, small: 'Ask someone at home to have tea with you' },
            { key: 'fa-start-meal-box', title: 'Make a phone box for meal time', how: ['Use an old box or a basket.', 'Write "Phones rest here" on it.', 'Put your own phone in first.'], minutes: 10, small: 'Choose a spot where your phone will rest' },
            { key: 'fa-start-meal-cards', title: 'Write 10 questions to ask while you eat', how: ['Try: "What made you laugh this week?"', 'Keep them light and easy to answer.', 'Cut them into slips and put them in a cup.'], minutes: 15, small: 'Write 3 questions for a meal' },
            { key: 'fa-start-meal-first', title: 'Have your first meal without phones', how: ['Help to set the plates.', 'Pull out one question and let everyone answer.', 'One person or five, it still counts.'], minutes: 30, small: 'Keep your phone away for the first 5 minutes of a meal' },
          ],
        },
      ],
    },
    {
      key: 'fa-stories', title: 'Collect your family stories',
      parts: [
        {
          key: 'fa-stories-listen', title: 'Listen to 3 stories',
          doneWhen: 'You have 3 family stories in your notebook.',
          tasks: [
            { key: 'fa-stories-listen-questions', title: 'Write 6 questions about the past', how: ['Ask about school, first jobs, festivals and old homes.', 'Begin with "Tell me about..."', 'Leave out things that may make someone sad.'], minutes: 10, small: 'Write 2 questions about the past' },
            { key: 'fa-stories-listen-first', title: 'Ask an older person in your family for one story', how: ['Choose a quiet time.', 'Ask one question, then listen till the end.', 'If they do not want to talk about it, choose another topic.'], minutes: 15, small: 'Ask an older relative 1 question about their school' },
            { key: 'fa-stories-listen-write', title: 'Write the story in 8 lines', how: ['Say who, where and when.', 'Add the funny or surprising part.', 'Use their own words if you remember them.'], minutes: 15, small: 'Write the best line of the story' },
            { key: 'fa-stories-listen-more', title: 'Collect 2 more stories from family or relatives', how: ['Ask people of different ages.', 'Ask: "What happened next?"', 'Write a few words now, and the rest later.'], minutes: 20, small: 'Collect 1 short story from someone at home', count: 2 },
          ],
        },
        {
          key: 'fa-stories-recipes', title: 'Save your family recipes',
          doneWhen: 'Three recipes are written down and you have cooked one with an adult.',
          tasks: [
            { key: 'fa-stories-recipes-list', title: 'List 5 dishes your family loves', how: ['Ask everyone for one dish.', 'Write who makes it best.', 'Star the one you want to learn first.'], minutes: 10, small: 'List 2 dishes your family loves' },
            { key: 'fa-stories-recipes-write', title: 'Write one recipe while someone at home explains it', how: ['Ask what goes in and how much.', 'Ask for the secret step.', 'Read it back and fix mistakes.'], minutes: 15, small: 'Write only what goes into the dish' },
            { key: 'fa-stories-recipes-cook', title: 'Cook that dish with an adult', how: ['Ask the person who knows it to stand next to you.', 'Do the washing and mixing. Let the adult handle heat and knives.', 'Write what you would change.'], minutes: 30, small: 'Help with 1 step of the dish' },
            { key: 'fa-stories-recipes-two', title: 'Write 2 more recipes from your people', how: ['Ask a relative on a family phone, or someone at home.', 'Write the story of the dish too.', 'Keep all recipes in one notebook.'], minutes: 20, small: 'Write the name and story of 1 dish', count: 2 },
          ],
        },
      ],
    },
    {
      key: 'fa-far', title: 'Stay close to people who live far',
      parts: [
        {
          key: 'fa-far-call', title: 'Call an older relative often',
          doneWhen: 'You have called 2 relatives, and one call has a fixed day.',
          tasks: [
            { key: 'fa-far-call-choose', title: 'Choose 2 relatives you have not talked to for a while', how: ['Pick a grandparent, aunt, uncle or an old family friend.', 'Ask a parent if it is fine to call.', 'Write a good time for each.'], minutes: 5, small: 'Choose 1 relative to call', count: 2 },
            { key: 'fa-far-call-topics', title: 'Prepare 4 things to say on a call', how: ['One thing about school and one funny thing.', 'One question about their day and one about the past.', 'Keep the page near the phone.'], minutes: 5, small: 'Prepare 1 question for the call' },
            { key: 'fa-far-call-first', title: 'Call one grandparent or older relative today', how: ['Use a family phone and ask first.', 'Ask how they are and wait for the full answer.', 'End with: "When can I call again?"'], minutes: 10, small: 'Record a short voice message: "How are you?"' },
            { key: 'fa-far-call-day', title: 'Set a fixed day for this call each week', how: ['Ask them which day and time they like.', 'Write it on a calendar at home.', 'If you miss it, call the next day.'], minutes: 5, small: 'Choose a day that could work' },
          ],
        },
        {
          key: 'fa-far-gift', title: 'Send small signs of love',
          doneWhen: 'Two people far away have got something you made.',
          tasks: [
            { key: 'fa-far-gift-card', title: 'Make a card for a relative', how: ['Fold a page and draw something they like.', 'Write 2 lines about a day you spent together.', 'Ask a parent to help you send it.'], minutes: 20, small: 'Write 2 lines for a card' },
            { key: 'fa-far-gift-photo', title: 'Find an old photo and send it to a relative, with a parent', how: ['Look in albums or a family phone.', 'Ask a parent to send it for you.', 'Write: "What do you remember about this day?"'], minutes: 10, small: 'Find 1 old photo you like' },
            { key: 'fa-far-gift-record', title: 'Record a 1 minute message for a relative', how: ['Say their name and one thing you miss.', 'Sing, joke or tell your news.', 'Ask a parent to send it.'], minutes: 10, small: 'Record a 10 second hello' },
            { key: 'fa-far-gift-help', title: 'Teach a relative one thing on their phone', how: ['Pick one thing, like making a video call.', 'Go slowly and let them press the buttons.', 'Write the steps in big letters.'], minutes: 15, small: 'Write the steps for a video call in big letters' },
          ],
        },
      ],
    },
    {
      key: 'fa-outing', title: 'Go out together',
      parts: [
        {
          key: 'fa-outing-plan', title: 'Plan a small outing',
          doneWhen: 'A place, a day and a budget are agreed with an adult.',
          tasks: [
            { key: 'fa-outing-plan-ideas', title: 'List 5 cheap places your family could go', how: ['Think of a park, a lake, a temple, a museum or an evening walk.', 'Ask each person for one idea.', 'Write if it is free or not.'], minutes: 10, small: 'List 2 free places' },
            { key: 'fa-outing-plan-vote', title: 'Ask your family to vote for one place', how: ['Read the list aloud.', 'Give everyone 2 votes.', 'If nobody is free, choose a walk with one person.'], minutes: 5, small: 'Ask 1 person at home which place they like' },
            { key: 'fa-outing-plan-cost', title: 'Plan the time and cost with a parent', how: ['Write how you will go and how long it takes.', 'Add tickets and snacks.', 'If it costs too much, choose a free place.'], minutes: 15, small: 'Ask a parent which day could work' },
            { key: 'fa-outing-plan-pack', title: 'Make a packing list for the outing', how: ['Think of water, snacks, a cap and a game.', 'Ask who will carry what.', 'Tick each thing when it is ready.'], minutes: 5, small: 'Write 3 things to carry' },
          ],
        },
        {
          key: 'fa-outing-go', title: 'Go and remember it',
          doneWhen: 'You have been out with someone from your family and saved the memory.',
          tasks: [
            { key: 'fa-outing-go-game', title: 'Learn one game that needs nothing to play', how: ['Try word chains, 20 questions or antakshari.', 'Learn the rules and test it at home.', 'Choose who will start.'], minutes: 10, small: 'Learn the rules of 1 game' },
            { key: 'fa-outing-go-out', title: 'Go on your outing with your family', how: ['Carry your list and stay with your adults.', 'Keep phones away, except for a few photos.', 'Short on time? Go for a walk near home together.'], minutes: 30, small: 'Go for a 5 minute walk with someone at home' },
            { key: 'fa-outing-go-best', title: 'Ask everyone at home for their best moment of the outing', how: ['Ask on the way back or at dinner.', 'Write one line for each person.', 'Add yours at the end.'], minutes: 10, small: 'Write your own best moment' },
            { key: 'fa-outing-go-next', title: 'Pick the next outing and write a rough date', how: ['Look at your first list of places.', 'Ask what to do differently.', 'Check the date with a parent.'], minutes: 5, small: 'Pick a place for next time' },
          ],
        },
      ],
    },
    {
      key: 'fa-album', title: 'Make a family album',
      parts: [
        {
          key: 'fa-album-collect', title: 'Collect photos and small memories',
          doneWhen: 'You have 15 photos or drawings and know the story behind them.',
          tasks: [
            { key: 'fa-album-collect-find', title: 'Find 15 photos for your album', how: ['Look in old albums and family phones. Ask first.', 'Pick ordinary days too, not only festivals.', 'No photos? Draw the moments.'], minutes: 20, small: 'Find 3 photos', count: 15 },
            { key: 'fa-album-collect-who', title: 'Ask someone at home who is in 5 old photos', how: ['Point at each face and ask the name.', 'Ask where it was and what year.', 'Write it on a paper, not on the photo.'], minutes: 15, small: 'Ask someone at home about 1 old photo', count: 5 },
            { key: 'fa-album-collect-order', title: 'Sort the photos by time', how: ['Put the oldest first.', 'Leave a gap where one is missing.', 'Ask relatives for the missing ones.'], minutes: 10, small: 'Sort 5 photos' },
            { key: 'fa-album-collect-small', title: 'Collect 3 small paper memories', how: ["Look for tickets, letters, cards or a child's drawing.", 'Ask the owner before you take it.', 'Keep them flat inside a book.'], minutes: 10, small: 'Collect 1 ticket, card or letter', count: 3 },
          ],
        },
        {
          key: 'fa-album-make', title: 'Put the album together',
          doneWhen: 'The album is finished and you have looked at it with someone.',
          tasks: [
            { key: 'fa-album-make-cover', title: 'Make the album cover', how: ['Use an old notebook or tie pages together.', 'Write a title, like "Our people".', 'Draw something that is special to your home.'], minutes: 20, small: 'Choose the title of the album' },
            { key: 'fa-album-make-pages', title: 'Fill the first 5 pages', how: ['Put 2 or 3 photos on a page. Use copies if photos are precious.', 'Write names and the place.', 'Leave space for more words.'], minutes: 30, small: 'Fill 1 page', count: 5 },
            { key: 'fa-album-make-lines', title: 'Add one story line to every page', how: ['Use your notebook of stories.', 'Write what people said or felt.', 'Keep it kind to everyone.'], minutes: 15, small: 'Add a story line to 1 page' },
            { key: 'fa-album-make-show', title: 'Show the album to your family', how: ['Choose a time after a meal.', 'Let each person pick a favourite page.', 'Write what they say on the last page.'], minutes: 15, small: 'Show 1 page to someone at home' },
          ],
        },
      ],
    },
    {
      key: 'fa-kind', title: 'Say the important words',
      parts: [
        {
          key: 'fa-kind-thanks', title: 'Say thank you well',
          doneWhen: 'Three people know exactly what you thank them for.',
          tasks: [
            { key: 'fa-kind-thanks-see', title: 'Write 5 things people at home do for you', how: ['Think of food, clothes, rides and waiting for you.', 'Write who does each one.', 'Star one you never thanked them for.'], minutes: 5, small: 'Write 2 things someone does for you' },
            { key: 'fa-kind-thanks-say', title: 'Say thank you to 2 people at home for one exact thing', how: ['Look at them and say what they did.', 'Say how it helped you.', 'You can write it if saying it feels hard.'], minutes: 5, small: 'Say thank you to 1 person at home', count: 2 },
            { key: 'fa-kind-thanks-note', title: 'Write a thank-you note and leave it for someone at home', how: ['Write 3 short lines.', 'Say one thing they do that you love.', 'Put it near their cup, bag or pillow.'], minutes: 10, small: 'Write a one-line thank-you note' },
            { key: 'fa-kind-thanks-job', title: "Take one job off someone's hands today", how: ['Ask: "What can I do for you?"', 'Do it fully, without being told twice.', 'Do it again another day this week.'], minutes: 15, small: 'Do 1 tiny job for someone at home' },
          ],
        },
        {
          key: 'fa-kind-sorry', title: 'Say sorry and keep going',
          doneWhen: 'You have said one honest sorry and chosen 3 habits to keep.',
          tasks: [
            { key: 'fa-kind-sorry-think', title: 'Write about one small thing you did that upset someone', how: ['Choose something small, like shouting or breaking a promise.', 'Write what you did, without excuses.', 'Problems between adults are not your job to fix.'], minutes: 10, small: 'Write what you did in 1 line' },
            { key: 'fa-kind-sorry-say', title: 'Say sorry for that one thing', how: ['Say: "I am sorry I ___. Next time I will ___."', 'Stop there. Do not add "but".', 'Give them time if they need it.'], minutes: 5, small: 'Write your sorry on a small note' },
            { key: 'fa-kind-sorry-own', title: 'Tell someone at home one thing that you would like', how: ['Start with "I would like..."', 'Ask for one small thing, like help or quiet time.', 'If something at home worries you, tell an adult you trust.'], minutes: 10, small: 'Write 1 line that starts with "I would like..."' },
            { key: 'fa-kind-sorry-keep', title: 'Choose 3 family habits to keep', how: ['Look back at meals, calls, stories and outings.', 'Pick the ones that felt best.', 'Write a day of the week next to each.'], minutes: 10, small: 'Choose 1 habit to keep', count: 3 },
          ],
        },
      ],
    },
  ],
  rhythm: [
    { key: 'fa-rhythm-meal', title: 'Have one meal with someone at home, without phones', how: ['Put your own phone away first.', 'Ask one question from your cup.', 'Help to clear the plates.'], minutes: 30, small: 'Have a cup of tea or milk with someone at home' },
    { key: 'fa-rhythm-call', title: 'Call a relative and ask about their day', how: ['Use a family phone.', 'Tell them one piece of news.', 'Fix the next call before you hang up.'], minutes: 10, small: 'Record a short voice message for a relative' },
    { key: 'fa-rhythm-story', title: 'Ask someone in your family for 1 new story', how: ['Pick a topic: a teacher, a festival or a mistake.', 'Listen till the end.', 'Write 5 lines in your notebook.'], minutes: 15, small: 'Ask for 1 small memory and write it in a line' },
    { key: 'fa-rhythm-thanks', title: 'Give 1 exact thank you today', how: ['Think of what someone did this week.', 'Say what it was and why it helped.', 'Say it before you go to sleep.'], minutes: 5, small: 'Write 1 thank you in a note' },
    { key: 'fa-rhythm-cook', title: 'Cook or serve something with an adult at home', how: ['Ask what you can help with.', 'Do one part fully.', 'Write it down if it is a new recipe.'], minutes: 20, small: 'Help to set the plates' },
    { key: 'fa-rhythm-play', title: 'Play one game with someone at home', how: ['Try cards, ludo, carrom or a word game.', 'Let them choose.', 'Laugh when you lose.'], minutes: 20, small: 'Play 1 quick round of a word game' },
    { key: 'fa-rhythm-walk', title: 'Walk for 15 minutes with someone from your family', how: ['Choose a safe time and a known way.', 'Leave the phones in the pocket.', 'Point out one new thing.'], minutes: 15, small: 'Walk for 5 minutes with someone from home' },
    { key: 'fa-rhythm-album', title: 'Add 1 new page to the album', how: ['Pick a photo or draw a moment from this month.', 'Write names and one story line.', 'Show it to someone at home.'], minutes: 15, small: 'Choose the photo for the next page' },
    { key: 'fa-rhythm-plan', title: 'Plan one good family moment for next week', how: ['Ask who is free and when.', 'Pick something small and free.', 'Write the day on the calendar.'], minutes: 5, small: 'Choose who you will spend time with' },
  ],
};
