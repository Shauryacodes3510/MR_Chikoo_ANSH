import type { PlannerTemplate } from '../plannerTypes';

/** A real trip with the family. Never alone. Never change a key after launch. */
export const travel: PlannerTemplate = {
  type: 'travel',
  titles: ['See the Himalayas with my family', 'Plan a beach trip with my family', 'See 3 new places with my family this year', 'Go on a train trip with my family'],
  steps: [
    {
      key: 'tr-choose', title: 'Choose the place',
      parts: [
        {
          key: 'tr-choose-ideas', title: 'Collect places you all like',
          doneWhen: 'You have a list of 5 places and know what your family enjoys.',
          tasks: [
            { key: 'tr-choose-ideas-list', title: 'List 8 places you want to see', how: ["Think of places from books, films and friends' stories.", 'Write a few near places and a few far ones.', 'Write one reason next to each.'], minutes: 10, small: 'List 3 places you want to see' },
            { key: 'tr-choose-ideas-ask', title: 'Ask 3 family members about their dream place', how: ['Ask: "Where would you like to go, and why?"', 'Write each answer with the name.', 'Mark the places that two people like.'], minutes: 10, small: 'Ask 1 family member about their dream place', count: 3 },
            { key: 'tr-choose-ideas-likes', title: 'Make a list of what each person in the family enjoys', how: ['Write each name on a page.', 'Add what they enjoy: food, nature, temples, history or rest.', 'Note what is hard for someone, like long walks.'], minutes: 10, small: 'Write what 2 people in your family enjoy' },
            { key: 'tr-choose-ideas-map', title: 'Find your top 5 places on a map', how: ['Use a school atlas or a map app.', 'Mark your home and the 5 places.', 'Number them from nearest to farthest.'], minutes: 10, small: 'Find 1 place on a map and see how far it is' },
          ],
        },
        {
          key: 'tr-choose-one', title: 'Pick one place together',
          doneWhen: 'Your family has agreed on one place to plan for.',
          tasks: [
            { key: 'tr-choose-one-facts', title: 'Find 3 facts about each of your top 3 places', how: ['Use a book, or search with a parent.', 'Write what you can see there, the best months and how far it is.', 'Use one small card for each place.'], minutes: 25, small: 'Find 2 facts about 1 place' },
            { key: 'tr-choose-one-compare', title: 'Compare your top 3 places in a table', how: ['Write the places across the top.', 'Add rows: distance, cost, season, fun for all.', 'Give marks from 1 to 5 and add them up.'], minutes: 15, small: 'Compare 2 places by distance only' },
            { key: 'tr-choose-one-meet', title: 'Hold a 15 minute family meeting to pick one place', how: ['Show your cards and your table.', 'Let each person say what they think.', 'Pick one place, and one more in case the first is not possible.'], minutes: 20, small: 'Show 1 family member your favourite place' },
            { key: 'tr-choose-one-why', title: "Write why this place is your family's dream", how: ['Write the name of the place at the top.', 'Write 3 things you want to see, taste or do there.', 'Put the page on the fridge or a wall.'], minutes: 5, small: 'Write 1 thing you want to do there' },
          ],
        },
      ],
    },
    {
      key: 'tr-learn', title: 'Learn about the place',
      parts: [
        {
          key: 'tr-learn-facts', title: 'Know the place well',
          doneWhen: 'You can talk about the place for 2 minutes without notes.',
          tasks: [
            { key: 'tr-learn-facts-see', title: 'List 6 things to see there and star the best 3', how: ['Use a travel book, or search with a parent.', 'Write one line about each.', 'Star the 3 your family would love most.'], minutes: 15, small: 'List 2 things to see there' },
            { key: 'tr-learn-facts-story', title: 'Read 1 story from the history of the place', how: ['Look for a king, a fort, a river or a festival.', 'Read it once, then close the book.', 'Tell the story to someone at home in 5 lines.'], minutes: 15, small: 'Find 1 old fact about the place' },
            { key: 'tr-learn-facts-weather', title: 'Find the best 2 months to go', how: ['Check the weather for each season with a parent.', 'Look at your school holidays.', 'Circle the months where both fit.'], minutes: 10, small: 'Find out if the place is hot, cold or wet' },
            { key: 'tr-learn-facts-food', title: 'Choose 3 local dishes you want to try', how: ['Search with a parent, or ask a relative who has been there.', 'Write what is in each dish.', 'Check if someone in the family cannot eat it.'], minutes: 10, small: 'Find the name of 1 famous local dish' },
          ],
        },
        {
          key: 'tr-learn-people', title: 'Learn the language and good manners',
          doneWhen: 'You know 8 local words and 5 rules for a safe, kind visit.',
          tasks: [
            { key: 'tr-learn-people-words', title: 'Learn 8 useful words in the local language', how: ['Pick hello, thank you, water, food, how much, left, right and help.', 'Say each word 3 times.', 'Same language as yours? Learn local names for food and places.'], minutes: 15, small: 'Learn "hello" and "thank you" in the local language' },
            { key: 'tr-learn-people-talk', title: 'Ask 1 relative or family friend who has been there for tips', how: ['Ask a parent who has been to this place.', 'Ask: "What did you love? What should we be careful about?"', 'Write their 3 best tips.'], minutes: 15, small: 'Ask a parent if they know someone who has been there' },
            { key: 'tr-learn-people-rules', title: 'Write 5 rules to be a kind visitor', how: ['Think of clothes, noise, photos, water and litter.', 'Write 5 rules in short lines.', 'Read them to the family and add one more.'], minutes: 10, small: 'Write 2 rules about litter and noise' },
            { key: 'tr-learn-people-safe', title: 'Make a family safety plan with a parent', how: ['Ask what to do if someone gets lost. Choose how you will find each other.', 'Agree that you always stay with an adult of the family.', 'Learn that 112 is the help number in India.'], minutes: 10, small: 'Ask a parent what to do if you get lost' },
          ],
        },
      ],
    },
    {
      key: 'tr-money', title: 'Make a budget with your parents',
      parts: [
        {
          key: 'tr-money-cost', title: 'Find out what it costs',
          doneWhen: 'You have a page with the rough cost of the whole trip.',
          tasks: [
            { key: 'tr-money-cost-heads', title: 'List all the things a family trip costs money for', how: ['Write big things: tickets, stay and food.', 'Add small things: local rides, entry tickets and snacks.', 'Ask a parent what you forgot.'], minutes: 10, small: 'List the 3 biggest costs of a family trip' },
            { key: 'tr-money-cost-ways', title: 'Compare 2 ways to get there with a parent', how: ['Look at train, bus or car together.', 'Write the time and the price for each.', 'Mark which one is best for the whole family.'], minutes: 20, small: 'Ask a parent which way is cheapest' },
            { key: 'tr-money-cost-stay', title: 'Compare 3 kinds of places to stay with a parent', how: ["Look at a hotel, a guest house or a relative's home.", 'Write the price for one night and what is good about each.', 'Your parents choose. You bring the facts.'], minutes: 20, small: 'Write 3 things your family needs in a place to stay' },
            { key: 'tr-money-cost-total', title: 'Add up a rough cost with your parents', how: ['Write each cost on its own line.', 'Multiply by people and by days where needed.', 'Add a little extra for surprises, then show the total to a parent.'], minutes: 15, small: 'Add up only tickets and stay with a parent' },
          ],
        },
        {
          key: 'tr-money-save', title: 'Save for the trip',
          doneWhen: 'The family has a trip box and a monthly plan your parents agree with.',
          tasks: [
            { key: 'tr-money-save-box', title: 'Make a trip box or envelope for savings', how: ['Use an old box, a jar or an envelope.', 'Write the name of the place on it and draw a picture.', 'Ask a parent where to keep it safe.'], minutes: 15, small: 'Write the place name on an old envelope' },
            { key: 'tr-money-save-cheap', title: 'Find 5 ways to make the trip cheaper', how: ['Think of dates, food from home, free sights and fewer days.', 'Write 5 ways.', 'Show them to your parents and tick the ones they like.'], minutes: 10, small: 'Find 1 way to make the trip cheaper' },
            { key: 'tr-money-save-earn', title: 'Ask a parent for 2 ways you can help to save', how: ['Ideas: bring food from home, sell old books with a parent, or save part of your pocket money.', 'Choose 2 together.', 'Write the day you will begin.'], minutes: 10, small: 'Choose 1 thing you can spend less on' },
            { key: 'tr-money-save-plan', title: 'Make a savings chart with your parents', how: ['Ask your parents how much is fine to save each month.', 'Draw one bar for each month until the trip.', 'Colour the bar when the month is done.'], minutes: 15, small: 'Draw the bars for the first 3 months' },
          ],
        },
      ],
    },
    {
      key: 'tr-day', title: 'Try a day trip nearby',
      parts: [
        {
          key: 'tr-day-plan', title: 'Plan one small day out',
          doneWhen: 'A day, a near place and a simple plan are fixed with your parents.',
          tasks: [
            { key: 'tr-day-plan-near', title: 'List 5 places near home for a family day trip', how: ['Think of a lake, a fort, a museum, a park or a temple.', 'Each place should be less than 2 hours away.', 'Ask a parent which one is best.'], minutes: 10, small: 'Write 2 near places your family has not seen' },
            { key: 'tr-day-plan-check', title: 'Check opening times and prices with a parent', how: ['Look at the timings, the closed days and the entry price.', 'Write them on one card.', 'Note where you can find water and a toilet.'], minutes: 10, small: 'Ask a parent to check if the place is open on Sunday' },
            { key: 'tr-day-plan-time', title: 'Make a time plan for the family day trip', how: ['Write when to leave, arrive, eat and go home.', 'Leave a free gap of 30 minutes.', 'Show it to the family and fix what does not work.'], minutes: 15, small: 'Write the leaving time and the time to be back' },
            { key: 'tr-day-plan-bag', title: 'Pack 1 small bag for the day out', how: ['Put in water, snacks, a cap, tissues and a small first aid kit.', 'Add a bag for your litter.', 'Check it with a parent before you leave.'], minutes: 10, small: 'Pack water and a cap for each person' },
          ],
        },
        {
          key: 'tr-day-go', title: 'Go, look and learn',
          doneWhen: 'You went on a day trip with your family and wrote what to do better.',
          tasks: [
            { key: 'tr-day-go-lead', title: 'Help lead 1 part of the family day trip', how: ['Pick one job: read the map, keep the time or hold the tickets.', 'Tell your family which job is yours.', 'Stay with your family all the time.'], minutes: 30, small: 'Choose the job you will do on the day' },
            { key: 'tr-day-go-notes', title: 'Write 5 things you saw, heard or tasted on the day out', how: ['Write them on the same day, before you forget.', 'Use details like colours, smells and sounds.', 'Draw one of them.'], minutes: 10, small: 'Write the best moment in 2 lines' },
            { key: 'tr-day-go-better', title: 'Ask your family what went well and what to change', how: ['Ask each person for one good thing and one change.', 'Write them in 2 columns.', 'Circle 2 changes for the big trip.'], minutes: 10, small: 'Ask 1 family member what they liked most' },
            { key: 'tr-day-go-photos', title: 'Choose your best 5 photos from the day out', how: ['Look at all the photos with your family.', 'Pick 5 that tell the story of the day.', 'Put them in one folder with the date.'], minutes: 10, small: 'Choose your 1 favourite photo' },
          ],
        },
      ],
    },
    {
      key: 'tr-ready', title: 'Get ready for the big trip',
      parts: [
        {
          key: 'tr-ready-plan', title: 'Make the day plan',
          doneWhen: 'Each day of the trip has a simple plan your parents agree with.',
          tasks: [
            { key: 'tr-ready-plan-dates', title: 'Choose the trip dates with your parents', how: ['Bring your list of best months and school holidays.', 'Ask about work days and family events.', 'Mark the days on a calendar at home.'], minutes: 10, small: 'Mark your school holidays on a calendar' },
            { key: 'tr-ready-plan-days', title: 'Plan 1 main thing for each day of the family trip', how: ['Draw a box for each day.', 'Put one starred place in each box.', 'Add rest and food time. Tired people do not enjoy much.'], minutes: 20, small: 'Plan only the first day' },
            { key: 'tr-ready-plan-rain', title: 'Write 3 backup ideas for rain or closed places', how: ['Think of a museum, a market walk with family or a game to play inside.', 'Write one idea for each kind of problem.', 'Keep the list with your day plan.'], minutes: 10, small: 'Write 1 idea for a rainy day' },
            { key: 'tr-ready-plan-papers', title: 'Make a list of papers and tickets with a parent', how: ['Ask which tickets and ID cards each person needs.', 'Write the list, but not the numbers on the cards.', 'A parent keeps the papers in one folder.'], minutes: 10, small: 'Ask a parent which papers the family needs' },
          ],
        },
        {
          key: 'tr-ready-pack', title: 'Pack well',
          doneWhen: 'Your bag is packed from a list and you can carry it on your own.',
          tasks: [
            { key: 'tr-ready-pack-list', title: 'Write your packing list in 4 groups', how: ['Use these groups: clothes, wash things, health, fun.', 'Think of the weather and the number of days.', 'Ask a parent to check the health group.'], minutes: 10, small: 'Write only the clothes you need' },
            { key: 'tr-ready-pack-lay', title: 'Put everything on the bed and take away 3 things', how: ['Lay out all the things on your list.', 'Ask: "Will I really use this?"', 'Put 3 things back in the cupboard.'], minutes: 15, small: 'Put out your clothes for the first day' },
            { key: 'tr-ready-pack-pack', title: 'Pack your bag and carry it around the house', how: ['Put heavy things at the bottom and small things in pockets.', 'Walk around for 5 minutes with it.', 'Too heavy? Take something out.'], minutes: 20, small: 'Pack your wash things in one small bag' },
            { key: 'tr-ready-pack-kit', title: 'Make a small travel notebook for the family trip', how: ['Use an old notebook.', 'Write the day plan, local words and your safety plan in it.', 'Leave 2 empty pages for each day.'], minutes: 15, small: 'Write the local words on a small card' },
          ],
        },
      ],
    },
    {
      key: 'tr-memory', title: 'Enjoy it and keep the memories',
      parts: [
        {
          key: 'tr-memory-trip', title: 'Remember the trip',
          doneWhen: 'You have notes, photos and small stories from your trip with family.',
          tasks: [
            { key: 'tr-memory-trip-daily', title: 'Write 5 lines about 1 day of your family trip', how: ['Do this in the evening, or as soon as you are home.', 'Write what you did, ate, liked and learned.', 'Not gone yet? Write about your day trip.'], minutes: 10, small: 'Write 1 line about the best part of the day' },
            { key: 'tr-memory-trip-voices', title: 'Ask 3 family members for their best moment', how: ['Ask: "Which moment will you remember?"', 'Write their exact words.', 'Put the name and the place next to each.'], minutes: 10, small: 'Ask 1 family member for a funny moment', count: 3 },
            { key: 'tr-memory-trip-photos', title: 'Choose 15 photos that tell the story of the trip', how: ['Look at all photos with your family.', 'Pick the start, places, people, food and the way home.', 'Put them in order in one folder.'], minutes: 20, small: 'Choose 5 photos of your family' },
            { key: 'tr-memory-trip-cost', title: 'Compare your budget with what the family really spent', how: ['Ask a parent for the real numbers.', 'Write plan and real side by side.', 'Write one thing that cost more and one that cost less.'], minutes: 15, small: 'Ask a parent what cost more than planned' },
          ],
        },
        {
          key: 'tr-memory-album', title: 'Make a trip album',
          doneWhen: 'The album is finished and your family has seen it.',
          tasks: [
            { key: 'tr-memory-album-pages', title: 'Plan 8 album pages on one sheet', how: ['Draw 8 small boxes, one for each page.', 'Write what goes in each: map, places, food, people.', 'Use a paper album or a phone folder. Big trip not done yet? Use your day trip.'], minutes: 10, small: 'Plan the first 2 album pages' },
            { key: 'tr-memory-album-make', title: 'Make the first 4 pages of the album', how: ['Add photos, tickets or drawings.', 'Write the date and one line on each page.', 'Leave some empty space, so it is easy to look at.'], minutes: 30, small: 'Make the cover page of the album' },
            { key: 'tr-memory-album-finish', title: 'Finish the last pages and add a map of your route', how: ['Fill the open pages from your plan.', 'Draw the way from home to the place and back.', "End with your family's best moments."], minutes: 30, small: 'Draw the map of your route' },
            { key: 'tr-memory-album-show', title: 'Show the album to your family and pick the next place', how: ['Sit together and look at each page.', 'Let each person tell one story.', 'Ask: "Where should we go next?" Write 3 ideas.'], minutes: 20, small: 'Show 1 page to someone in the family' },
          ],
        },
      ],
    },
  ],
  rhythm: [
    { key: 'tr-week-place', title: 'Learn 5 facts about 1 new place', how: ['Pick any place in India or the world.', 'Use a book, or search with a parent.', 'Tell your best fact at dinner.'], minutes: 10, small: 'Learn 1 fact about a new place' },
    { key: 'tr-week-words', title: 'Practise 5 words in another language', how: ['Pick a language from a place you want to see.', 'Say each word 3 times.', 'Use one with your family today.'], minutes: 5, small: 'Practise 2 words in another language' },
    { key: 'tr-week-save', title: 'Update your trip savings chart with a parent', how: ['Count what is in the trip box together.', 'Colour the chart.', 'Write one way to save a bit more next week.'], minutes: 5, small: 'Count the money in the trip box with a parent' },
    { key: 'tr-week-near', title: 'Plan 1 short family outing close to home', how: ['Pick a park, a museum or a new street food place.', 'Ask a parent for a day.', 'Write the time and what to take.'], minutes: 10, small: 'Write 1 near place to see with your family' },
    { key: 'tr-week-dish', title: 'Help cook 1 dish from another place with an adult', how: ['Choose an easy dish.', 'Ask an adult to do the hot and sharp parts.', 'Write how it tasted and if you would make it again.'], minutes: 30, small: 'Find 1 dish from another state to try' },
    { key: 'tr-week-map', title: 'Draw a simple map of a place from memory', how: ['Look at the map for 2 minutes.', 'Close it and draw the main roads, rivers or cities.', 'Compare and add what you missed.'], minutes: 10, small: 'Find 3 cities on a map' },
    { key: 'tr-week-story', title: 'Ask a relative to tell you a travel story', how: ['Ask: "What was your best trip in the family?"', 'Ask one more question about the food or the people.', 'Write the story in 5 lines.'], minutes: 15, small: 'Ask a parent about their first train ride' },
    { key: 'tr-week-photo', title: 'Take 5 photos of your own area like a visitor', how: ['Walk with a family member.', 'Look for doors, trees, food and colours. Leave other people out of the photo.', 'Keep your best one in your album.'], minutes: 20, small: 'Take 1 good photo from your window or door' },
    { key: 'tr-week-album', title: 'Add 1 page to your family travel album', how: ['Pick a photo, a ticket or a drawing.', 'Write the date and 2 lines.', 'Show it to someone at home.'], minutes: 15, small: 'Write 2 lines under 1 old photo' },
    { key: 'tr-week-list', title: 'Improve your packing list with 1 new idea', how: ['Think of the last time you went out.', 'What was missing? What did you not use?', 'Change the list so the next trip is easier.'], minutes: 5, small: 'Cross out 1 thing you never use' },
  ],
};
