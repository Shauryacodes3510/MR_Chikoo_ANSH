import type { PlannerTemplate } from '../plannerTypes';

/** Startup goal. Never change a key after launch. The first 5 beginner tasks are the worked example in docs/CHIKOO_PLANNER.md. */
export const startup: PlannerTemplate = {
  type: 'startup',
  titles: ['Start my own small business', 'Make my first sale', 'Turn my idea into a real product'],
  steps: [
    {
      key: 'st-idea', title: 'Find an idea',
      parts: [
        {
          key: 'st-idea-ask', title: 'Ask 10 people about their problems',
          doneWhen: 'You have asked 10 people and written down their exact words.',
          tasks: [
            { key: 'st-idea-ask-paid', title: 'List 5 things you or your family paid for this week', how: ['Ask at home what was bought this week.', 'Write what it was and the price.', 'Next to each one, write why you paid for it.'], minutes: 10, small: 'List 2 things your family paid for and why', levels: ['beginner', 'tried'] },
            { key: 'st-idea-ask-home', title: 'Ask 3 people at home what annoyed them this week', how: ['Ask: "What annoyed you this week?"', 'Listen, and write their exact words.', "Don't suggest any ideas yet."], minutes: 15, small: 'Ask 1 person at home what annoyed them', count: 3, levels: ['beginner', 'tried'] },
            { key: 'st-idea-ask-users', title: 'Ask 3 people who tried your product what still annoys them', how: ['Choose family, friends or relatives who have used it.', 'Ask: "What part is still annoying?"', "Write their exact words. Don't defend your product."], minutes: 15, small: 'Ask 1 person at home who has used it', count: 3, levels: ['doing'] },
            { key: 'st-idea-ask-friends', title: 'Ask 3 friends what annoyed them this week', how: ['Ask each friend alone, so they give their own answer.', 'Write their exact words.', 'Put a star on any problem you have now heard twice.'], minutes: 15, small: 'Ask 1 friend what annoyed them this week', count: 3 },
            { key: 'st-idea-ask-near', title: 'Ask 4 neighbours or relatives about their problems, with a parent', how: ["Go with a parent, or call relatives on a parent's phone.", 'Say it is for a project, then ask what annoyed them this week.', 'Keep each talk under 5 minutes and write their words.'], minutes: 20, small: 'Ask 1 relative what annoyed them this week', count: 4 },
          ],
        },
        {
          key: 'st-idea-pick', title: 'Pick one problem to solve',
          doneWhen: 'One problem is written in one clear sentence.',
          tasks: [
            { key: 'st-idea-pick-top', title: 'Pick your top 3 problems', how: ['Read all your notes once.', 'For each problem ask: does it happen often, does it hurt a lot, could I help?', 'Circle the 3 problems with the most yes answers.'], minutes: 10, small: 'Pick the 1 problem you heard most' },
            { key: 'st-idea-pick-watch', title: 'Watch one problem happen at home and write 5 things you see', how: ['Choose a problem you can see, like a messy shoe rack.', "Watch quietly. Don't help or fix it.", 'Write what people do, say and give up on.'], minutes: 15, small: 'Watch for 5 minutes and write 2 things you see' },
            { key: 'st-idea-pick-today', title: 'Write 2 ways people handle your problem today', how: ['Ask someone at home: "What do you do when this happens?"', 'Write each way and what is bad about it.', 'Circle the bad part that you could make better.'], minutes: 10, small: 'Write 1 way people handle it and what is bad about it' },
            { key: 'st-idea-pick-line', title: 'Write your problem in one sentence with who, what and when', how: ['Copy this: "___ (who) gets stuck with ___ (what) when ___ (when)."', 'Fill it in. Example: "My sister loses her hair clips when she gets ready."', 'Read it to someone at home and see if they understand.'], minutes: 5, small: 'Fill in only the "who" and "what" blanks' },
          ],
        },
        {
          key: 'st-idea-solve', title: 'Choose your solution',
          doneWhen: 'One idea is chosen and you can say it in one sentence.',
          tasks: [
            { key: 'st-idea-solve-ten', title: 'Write 10 ways to solve your problem, even silly ones', how: ['Write your problem at the top of a page.', "Write one idea per line. Don't judge any idea yet.", 'Stuck? Ask: "What would I do with only paper and tape?"'], minutes: 15, small: 'Write 3 ways to solve it' },
            { key: 'st-idea-solve-cheap', title: 'Cross out every idea you cannot test for under ₹200', how: ['Write a rough cost next to each idea.', 'Cross out ideas that need a big machine, a shop or a licence.', 'Tick the ideas you could try with things at home.'], minutes: 10, small: 'Find 1 idea you can try for free', levels: ['beginner', 'tried'] },
            { key: 'st-idea-solve-compare', title: 'Compare your 2 best ideas in a small table', how: ['Draw 2 columns, one for each idea.', 'Write rows: easy to make, cheap, fun for me, solves the problem.', 'Give each box marks from 1 to 5, then add them up.'], minutes: 10, small: 'Write 1 good and 1 bad point for each idea' },
            { key: 'st-idea-solve-different', title: 'Write 3 things buyers get from you that they cannot get nearby', how: ['Think of the closest shop or person who does the same thing.', 'Compare price, time, size, colour and personal touch.', 'Write 3 lines starting with "Only from me you get..."'], minutes: 10, small: 'Write 1 line: "Only from me you get..."', levels: ['doing'] },
            { key: 'st-idea-solve-line', title: 'Write your idea in one line: "I help ___ to ___"', how: ['Fill the first blank with who has the problem.', 'Fill the second with what gets easier. Example: "I help my class to find lost pens."', 'Say it aloud 3 times without looking.'], minutes: 5, small: 'Say the line aloud once and write it as you said it' },
          ],
        },
      ],
    },
    {
      key: 'st-want', title: 'Check that people want it',
      parts: [
        {
          key: 'st-want-card', title: 'Make an idea card and questions',
          doneWhen: 'You have a one-page idea card and 5 questions ready.',
          tasks: [
            { key: 'st-want-card-draw', title: 'Draw your idea on one page so anyone can understand it', how: ['Write a simple name at the top.', 'Draw the thing, or draw a person using it.', 'Below it, write who it is for and what it does.'], minutes: 15, small: 'Draw a quick sketch and add a name' },
            { key: 'st-want-card-questions', title: 'Write 5 questions that need more than a yes or no', how: ['Start with What, When, How or Why.', 'Try: "When did this last happen to you?" and "What would you change here?"', 'Cross out any question that begs for praise.'], minutes: 10, small: 'Write 2 questions that start with "What"' },
            { key: 'st-want-card-practise', title: 'Practise your 5 questions once with someone at home', how: ['Show the card and ask your questions one by one.', 'Stay quiet for 3 seconds after each answer.', 'Change any question that confused them.'], minutes: 10, small: 'Practise just 2 questions', levels: ['beginner', 'tried'] },
            { key: 'st-want-card-offer', title: 'Rewrite your offer in 3 ways and choose the clearest', how: ['Write one about saving time, one about saving money, one about feeling good.', 'Read all 3 to someone at home.', 'Ask them to repeat each one. Keep the one they remember.'], minutes: 10, small: 'Rewrite your offer in 1 new way', levels: ['doing'] },
          ],
        },
        {
          key: 'st-want-show', title: 'Show the idea to 10 people',
          doneWhen: '10 people have seen your idea card and answered your questions.',
          tasks: [
            { key: 'st-want-show-family', title: 'Show your idea card to 3 family members', how: ['Give them the card and stay silent for 10 seconds.', 'Ask: "What do you think this is?" Then ask your questions.', 'Write their answers, even the ones you dislike.'], minutes: 15, small: 'Show it to 1 family member', count: 3 },
            { key: 'st-want-show-friends', title: 'Show your idea card to 4 friends or classmates', how: ['Say: "Be honest, I can still change it."', 'Ask: "Would you use this? What for?"', 'Write yes, maybe or no next to each answer.'], minutes: 20, small: 'Show it to 1 friend', count: 4 },
            { key: 'st-want-show-near', title: 'Show your idea card to 3 neighbours or relatives, with a parent', how: ['Choose people your family knows well. Take a parent along.', 'Ask what they use now and what they would change.', 'Say thank you and write the answers at home.'], minutes: 20, small: 'Show it to 1 relative', count: 3 },
            { key: 'st-want-show-tally', title: 'Count your yes, maybe and no answers', how: ['Draw 3 boxes: yes, maybe, no.', 'Put one line in a box for each person you asked.', 'Write the 3 totals and circle the biggest.'], minutes: 5, small: 'Count only the yes answers' },
          ],
        },
        {
          key: 'st-want-decide', title: 'Decide to go, change or drop it',
          doneWhen: 'You have written "go", "change" or "drop" with 2 reasons.',
          tasks: [
            { key: 'st-want-decide-reasons', title: 'Write the top 3 reasons people said no or maybe', how: ['Read only the no and maybe answers.', 'Group answers that mean the same thing.', 'Write the 3 biggest groups in simple words.'], minutes: 10, small: 'Write the 1 reason you heard most' },
            { key: 'st-want-decide-price', title: 'Ask 3 interested people what price feels fair, with a parent', how: ['Pick family, friends or relatives who said yes or maybe.', 'Ask: "At what price is it cheap? At what price is it too much?"', 'Write both numbers for each person. Take no money yet.'], minutes: 15, small: 'Ask 1 family member for both prices', count: 3, levels: ['tried', 'doing'] },
            { key: 'st-want-decide-change', title: 'Change 1 thing on your card and show it to someone who said maybe', how: ['Pick the reason you heard most and fix it on the card.', 'Go back to a friend or relative who said maybe.', 'Ask: "Is this better or worse? Why?"'], minutes: 15, small: 'Change 1 thing on the card' },
            { key: 'st-want-decide-choice', title: 'Decide "go", "change" or "drop" and write 2 reasons', how: ['Go: 3 or more people clearly want it. Change: many said maybe.', 'Drop: most said no. That is fine, use your second idea.', 'Write your choice with 2 reasons from your notes.'], minutes: 5, small: 'Write your choice with 1 reason' },
          ],
        },
      ],
    },
    {
      key: 'st-make', title: 'Make a simple version',
      parts: [
        {
          key: 'st-make-plan', title: 'Plan the smallest version',
          doneWhen: 'You have a list of what you need and what one piece costs.',
          tasks: [
            { key: 'st-make-plan-need', title: 'List everything you need to make one piece or do one service', how: ['Imagine doing it from start to end.', 'Write every item, tool and helper you would use.', 'Tick what you already have.'], minutes: 10, small: 'List the 3 most important things you need' },
            { key: 'st-make-plan-cut', title: 'Cross out 3 things your first version can live without', how: ['Look at your list or drawing.', 'Ask for each thing: "Does it still solve the problem without this?"', 'If yes, cross it out. Fancy packing can wait.'], minutes: 5, small: 'Cross out 1 thing you can skip' },
            { key: 'st-make-plan-home', title: 'Find 3 things at home you can use instead of buying', how: ['Check for old boxes, cloth, jars, paper and tape.', 'Ask at home before you take anything.', 'Keep them together in one bag.'], minutes: 10, small: 'Find 1 thing at home you can use', levels: ['beginner', 'tried'] },
            { key: 'st-make-plan-cost', title: 'Work out what one piece costs you to make', how: ['Write the price of each item you use.', 'If a ₹50 pack makes 10 pieces, write ₹5 for one.', 'Add it all up and circle the total.'], minutes: 10, small: 'Work out the cost of the 1 biggest item' },
          ],
        },
        {
          key: 'st-make-first', title: 'Make the first one',
          doneWhen: 'One real version exists that another person can use.',
          tasks: [
            { key: 'st-make-first-build', title: 'Make a rough first version in one sitting', how: ['Put all your things on a table and set a 30 minute timer.', 'Make it work first. Neatness comes later.', 'If it is a service, do it once for someone at home.'], minutes: 30, small: 'Make only the main part, from paper if needed' },
            { key: 'st-make-first-use', title: 'Use your first version yourself and write 3 problems you find', how: ['Use it the way a buyer would, start to end.', 'Notice what breaks, feels slow or looks confusing.', 'Write each problem in one line.'], minutes: 15, small: 'Use it once and write 1 problem' },
            { key: 'st-make-first-fix', title: 'Fix the biggest problem in your first version', how: ['Pick the problem that would make someone stop using it.', 'Try the easiest fix first.', 'Use it again to check that the fix works.'], minutes: 20, small: 'Write 2 possible fixes and pick one' },
            { key: 'st-make-first-faster', title: 'Time yourself making one and remove 1 slow step', how: ['Note the start and end time of each step.', 'Circle the slowest step.', 'Skip it, join it with another, or prepare it before.'], minutes: 20, small: 'Name your slowest step and 1 way to cut it', levels: ['doing'] },
          ],
        },
        {
          key: 'st-make-try', title: 'Let 3 people try it',
          doneWhen: '3 people have used it and you have made one change.',
          tasks: [
            { key: 'st-make-try-watch', title: 'Watch 1 family member use it without helping them', how: ['Hand it over and say only: "Please try this."', 'Keep your mouth closed, even when they get stuck.', 'Write every place where they stopped or asked something.'], minutes: 10, small: 'Watch them for 5 minutes and write 1 stuck point' },
            { key: 'st-make-try-lend', title: 'Give it to 2 friends or relatives to try for a day', how: ['Tell them what it is for in one line.', 'Ask them to use it once before tomorrow.', 'Write who has it and when you will get it back.'], minutes: 10, small: 'Give it to 1 friend to try', count: 2 },
            { key: 'st-make-try-stop', title: 'Ask each friend who tried it: "What would make you stop using it?"', how: ['Ask after they have used it, not before.', 'Write the exact answer, then ask "Why?" once.', 'Say thank you, even if the answer stings.'], minutes: 10, small: 'Ask just 1 friend who tried it' },
            { key: 'st-make-try-change', title: 'Make 1 change that your testers asked for', how: ['Find something that 2 people said, or the easiest request.', 'Make the change today.', 'Show it to one tester and ask if it is better.'], minutes: 20, small: 'Choose the change and write how you will do it' },
          ],
        },
      ],
    },
    {
      key: 'st-sale', title: 'Get the first sale',
      parts: [
        {
          key: 'st-sale-price', title: 'Set a fair price',
          doneWhen: 'Your price is written down and a parent agrees with it.',
          tasks: [
            { key: 'st-sale-price-compare', title: 'Write the prices of 3 things like yours', how: ['Look at things at home, a local shop with a parent, or an app.', 'Write name, size and price for each.', 'Mark the cheapest and the costliest.'], minutes: 10, small: 'Write the price of 1 thing like yours' },
            { key: 'st-sale-price-set', title: 'Choose your selling price with a parent', how: ['Write what one piece costs you. Your price must be higher.', 'Keep it between the cheapest and costliest you found.', 'Ask a parent: "Is this fair?" Then write it big.'], minutes: 10, small: 'Write your cost and one price you like' },
            { key: 'st-sale-price-packs', title: 'Make 2 offers: a small one and a bigger, better value one', how: ['Small offer: one piece or one hour.', 'Bigger offer: 3 pieces at a slightly lower price each.', 'Check with a parent that both still cover your cost.'], minutes: 10, small: 'Write the price of a pack of 3', levels: ['tried', 'doing'] },
          ],
        },
        {
          key: 'st-sale-ready', title: 'Get ready to sell',
          doneWhen: 'You have a message, a picture and a list of 10 people you know.',
          tasks: [
            { key: 'st-sale-ready-message', title: 'Write a 4-line message about your product', how: ['Line 1: the problem. Line 2: what you made.', 'Line 3: the price. Line 4: "Tell me or my parent if you want one."', 'Leave out your address, school and phone number.'], minutes: 10, small: 'Write lines 1 and 2' },
            { key: 'st-sale-ready-photo', title: 'Take 3 clear photos of your product, or draw a small poster', how: ['Put it near a window with a plain cloth behind it.', 'Take one full view, one close up, one in use.', 'Keep faces and house numbers out of the picture.'], minutes: 15, small: 'Take 1 photo near a window' },
            { key: 'st-sale-ready-list', title: 'List 10 people your family knows who may want it', how: ['Think of relatives, family friends, neighbours and classmates.', 'Write first names only. No phone numbers.', 'Star the 3 who have the problem most.'], minutes: 10, small: 'List 3 people your family knows' },
            { key: 'st-sale-ready-act', title: 'Practise your offer 2 times with a parent acting as the buyer', how: ['Say the problem, show the product, then say the price.', 'Let your parent say "too costly" or "maybe later".', 'Answer calmly: "No problem, thank you for looking."'], minutes: 10, small: 'Practise saying the price aloud once', levels: ['beginner', 'tried'] },
          ],
        },
        {
          key: 'st-sale-first', title: 'Make the first sale',
          doneWhen: 'One person has paid and has got what they bought.',
          tasks: [
            { key: 'st-sale-first-offer', title: 'Offer it to 3 people from your list, with a parent', how: ['Go with a parent or let them send the message.', 'Show the product and say the price once.', 'If they say no, thank them and note the reason.'], minutes: 20, small: 'Offer it to 1 relative with a parent', count: 3 },
            { key: 'st-sale-first-deliver', title: 'Deliver your first order with a parent', how: ['Check it works and looks clean before you hand it over.', 'Let a parent help take the money.', 'Say thank you and ask them to tell you how it goes.'], minutes: 20, small: 'Pack the order and add a thank-you note' },
            { key: 'st-sale-first-words', title: 'Write what your first buyer said, word for word', how: ['Do it the same day, while you remember.', 'Write what they liked and what they asked.', 'Underline words you can use in your next message.'], minutes: 5, small: 'Write 1 thing they liked' },
            { key: 'st-sale-first-no', title: 'Ask 2 people who said no what would have made it a yes', how: ['Choose relatives or family friends you know well.', "Say: \"I'm not selling now, I just want to learn.\"", 'Write whether it was price, need, timing or quality.'], minutes: 10, small: 'Ask 1 relative who said no', count: 2, levels: ['tried', 'doing'] },
          ],
        },
      ],
    },
    {
      key: 'st-ten', title: 'Reach 10 customers',
      parts: [
        {
          key: 'st-ten-more', title: 'Go from 1 buyer to 5',
          doneWhen: '5 different people have bought from you.',
          tasks: [
            { key: 'st-ten-more-offer', title: 'Offer it to 5 new people your family knows, with a parent', how: ['Pick 5 names you have not asked yet.', "Use your first buyer's words to explain it.", 'Write yes, later or no for each person.'], minutes: 30, small: 'Offer it to 1 new person with a parent', count: 5 },
            { key: 'st-ten-more-refer', title: 'Ask 2 happy buyers to tell one friend each', how: ['With a parent, ask: "Do you like it so far?"', 'If yes, ask them to tell one friend who needs it.', 'New buyers should come through your parent.'], minutes: 10, small: 'Ask 1 happy buyer to tell a friend', count: 2 },
            { key: 'st-ten-more-group', title: "Share your offer in one family group from a parent's phone", how: ['Show your message and photo to a parent first.', 'Let the parent send it from their own phone.', 'Reply to questions together.'], minutes: 10, small: 'Choose the best photo and message for the group' },
          ],
        },
        {
          key: 'st-ten-happy', title: 'Get to 10 happy customers',
          doneWhen: 'All 10 boxes on your customer page are filled.',
          tasks: [
            { key: 'st-ten-happy-page', title: 'Draw a customer page with 10 boxes', how: ['In each box leave space for first name, date and what they bought.', 'Fill in the customers you already have.', 'Stick it where you see it daily.'], minutes: 10, small: 'Draw the boxes and fill in 1 customer', levels: ['beginner', 'tried'] },
            { key: 'st-ten-happy-answers', title: 'Write good answers to 3 questions buyers keep asking', how: ['Look at your notes for repeated questions.', 'Write a true answer in 1 or 2 short lines.', 'Say them aloud until they feel natural.'], minutes: 10, small: 'Write an answer to 1 common question' },
            { key: 'st-ten-happy-check', title: 'Check with 3 buyers that everything is working, with a parent', how: ['Choose the 3 who bought first.', 'Ask: "Is it working well? Anything broken?"', 'If something is wrong, promise a day to fix it.'], minutes: 15, small: 'Check with 1 buyer', count: 3 },
            { key: 'st-ten-happy-stall', title: 'Plan a small table at a family or society event, with a parent', how: ['Pick one event your family is already going to.', 'List what to carry: products, price card, change, notebook.', 'Decide which adult will stay with you all the time.'], minutes: 20, small: 'Pick the event and ask a parent', levels: ['tried', 'doing'] },
            { key: 'st-ten-happy-return', title: 'Make a small thank-you for people who buy twice', how: ['Choose something cheap: a card, a sticker or a free refill.', 'Check that you still earn after giving it.', 'Make 3 and keep them ready.'], minutes: 15, small: 'Write 1 thank-you note for a repeat buyer' },
          ],
        },
      ],
    },
    {
      key: 'st-money', title: 'Track your money',
      parts: [
        {
          key: 'st-money-book', title: 'Start a money notebook',
          doneWhen: 'Every rupee in and out so far is written in one place.',
          tasks: [
            { key: 'st-money-book-draw', title: 'Draw a money page with 4 columns', how: ['Write the headings: date, what, money in, money out.', 'Fill in one example line.', 'Keep the notebook with your products.'], minutes: 5, small: 'Write the 4 headings on a page', levels: ['beginner', 'tried'] },
            { key: 'st-money-book-fill', title: 'Write every sale and every cost so far, with a parent', how: ['Start from the first thing you bought.', 'Add each sale from your customer page.', 'Ask a parent about costs you forgot.'], minutes: 20, small: 'Write the last 3 sales or costs' },
            { key: 'st-money-book-bills', title: 'Put all your bills in one envelope and write the date on each', how: ['Look in bags, drawers and pockets for bills.', 'No bill? Write the item and price on a slip.', 'Tick each one that is already in your notebook.'], minutes: 10, small: 'Find 2 bills and put them in an envelope' },
          ],
        },
        {
          key: 'st-money-profit', title: 'Know your profit',
          doneWhen: 'You can say your profit on one sale and for one week.',
          tasks: [
            { key: 'st-money-profit-one', title: 'Work out your profit on one sale', how: ['Write the selling price.', 'Take away everything that piece cost you.', 'What is left is profit. If it is below zero, talk to a parent about the price.'], minutes: 10, small: 'Write the price and cost of 1 piece side by side' },
            { key: 'st-money-profit-week', title: 'Add up money in and money out for the last 7 days', how: ['Total the "in" column, then the "out" column.', 'Take out away from in.', 'Write the answer and one reason it is high or low.'], minutes: 10, small: 'Add up only the money in' },
            { key: 'st-money-profit-split', title: 'Split your profit into 3 parts with a parent', how: ['Name the parts: buy more stock, save, enjoy.', 'Try half for stock, and share the rest between the other two.', 'Keep each part in its own envelope.'], minutes: 10, small: 'Decide how much goes back into stock' },
            { key: 'st-money-profit-cost', title: 'Find your biggest cost and write 2 ways to lower it', how: ['Look down the "out" column for the largest number.', 'Think: buy a bigger pack, waste less, or use another material.', 'Check that the quality will stay the same.'], minutes: 15, small: 'Circle your biggest cost and write 1 way to cut it', levels: ['tried', 'doing'] },
          ],
        },
      ],
    },
    {
      key: 'st-grow', title: 'Improve and grow',
      parts: [
        {
          key: 'st-grow-listen', title: 'Improve it with feedback',
          doneWhen: 'You have made the one fix that customers wanted most.',
          tasks: [
            { key: 'st-grow-listen-ask', title: 'Ask 5 customers for one thing they would change, with a parent', how: ['Ask in person or let a parent message them.', 'Say: "If you could change one thing, what would it be?"', 'Write each answer on a new line.'], minutes: 20, small: 'Ask 1 customer you know well', count: 5 },
            { key: 'st-grow-listen-sort', title: 'Sort the feedback into 3 lists: fix now, fix later, leave it', how: ['Fix now: many people said it and you can do it cheaply.', 'Fix later: good, but costly or slow.', 'Leave it: only one person wanted it.'], minutes: 10, small: 'Pick the 1 thing to fix now' },
            { key: 'st-grow-listen-fix', title: 'Build the most wanted fix and show it to 1 customer', how: ['Work on one piece only, not all of them.', 'Compare old and new side by side.', 'With a parent, ask one customer which they prefer.'], minutes: 30, small: 'Sketch the fix and list what you need for it' },
          ],
        },
        {
          key: 'st-grow-easy', title: 'Make the work easier',
          doneWhen: 'You have a checklist and 2 fixed work times each week.',
          tasks: [
            { key: 'st-grow-easy-list', title: 'Write your work as a checklist someone else could follow', how: ['Write each step in order, from order to delivery.', 'Give it to someone at home and ask what is unclear.', 'Fix those lines and stick it on the wall.'], minutes: 15, small: 'Write the first 5 steps' },
            { key: 'st-grow-easy-batch', title: 'Prepare the parts for your next 3 orders in one go', how: ['Do all the cutting first, then all the packing.', 'Put each set in its own bag.', 'Note how much time you saved.'], minutes: 25, small: 'Prepare the parts for 1 order' },
            { key: 'st-grow-easy-slots', title: 'Choose 2 fixed work times a week that do not touch study time', how: ['Look at school, homework, play and sleep.', 'Pick 2 slots of 30 to 60 minutes.', 'Tell your family so they can remind you.'], minutes: 5, small: 'Choose 1 fixed work time' },
          ],
        },
        {
          key: 'st-grow-next', title: 'Plan the next 3 months',
          doneWhen: 'One goal with a number is written and shared with a parent.',
          tasks: [
            { key: 'st-grow-next-look', title: 'Write 3 things that worked and 3 that did not', how: ['Look through your notebook from the first page.', 'Use facts: "4 people bought after seeing the photo."', 'Star the one thing you will do more of.'], minutes: 10, small: 'Write 1 thing that worked and 1 that did not' },
            { key: 'st-grow-next-new', title: 'Test 1 new product idea with 3 customers, with a parent', how: ['Pick something customers already asked you for.', 'Draw it. Show it to customers your family knows.', 'Make it only if at least 2 of them want it.'], minutes: 20, small: 'Draw 1 new product idea', count: 3, levels: ['tried', 'doing'] },
            { key: 'st-grow-next-goal', title: 'Write one goal for next month with a number in it', how: ['Choose sales, repeat buyers or profit.', 'Example: "Sell 15 pieces" or "3 people buy again".', 'Under it, write the first action you will take.'], minutes: 5, small: 'Write only the goal and the number' },
            { key: 'st-grow-next-tell', title: 'Tell a parent your 3-month plan in 2 minutes', how: ['Say what you sell, how many you sold and what is next.', 'Ask: "What worries you about this plan?"', 'Write their answer and one way to handle it.'], minutes: 10, small: 'Tell a parent your goal for next month' },
          ],
        },
      ],
    },
  ],
  rhythm: [
    { key: 'st-rhythm-money', title: "Write today's money in and money out", how: ['Open your money page.', 'Add each sale and cost with the date.', 'No sale today? Write 0 so the page stays honest.'], minutes: 5, small: 'Write just the biggest number from today' },
    { key: 'st-rhythm-offer', title: 'Offer your product to 2 people your family knows, with a parent', how: ['Pick 2 people who have not seen it.', 'Show it and say the price once.', 'Write yes, later or no.'], minutes: 15, small: 'Choose 2 names and what you will say', count: 2 },
    { key: 'st-rhythm-stock', title: 'Count your stock and list what is running low', how: ['Count finished pieces and materials.', 'Circle anything that will not last a week.', 'Check with a parent before buying more.'], minutes: 10, small: 'Count only the finished pieces' },
    { key: 'st-rhythm-feedback', title: 'Ask 1 customer you know what they think, with a parent', how: ['Pick someone who bought in the last 2 weeks.', 'Ask what they use it for and what is annoying.', 'Add the answer to your feedback page.'], minutes: 10, small: 'Read old feedback and star 1 useful line' },
    { key: 'st-rhythm-improve', title: 'Improve 1 small thing in your product', how: ['Choose from your "fix now" list.', 'Change only that one thing.', 'Put old and new side by side to check.'], minutes: 25, small: 'Write 1 improvement and how you will test it' },
    { key: 'st-rhythm-profit', title: "Work out this week's profit", how: ['Add all money in for the week.', 'Take away all money out.', 'Write if it went up or down from last week, and why.'], minutes: 10, small: 'Add up only the money in for this week' },
    { key: 'st-rhythm-photo', title: 'Take 2 new photos of your product being used', how: ['Use daylight and a clean background.', 'Show hands using it, not faces.', 'Delete the blurry ones.'], minutes: 10, small: 'Take 1 new photo near a window' },
    { key: 'st-rhythm-message', title: 'Rewrite your product message with a new first line', how: ['Start with a question or a real buyer comment.', 'Keep it to 4 lines.', 'Read both versions to someone at home and keep the better one.'], minutes: 10, small: 'Write 1 new first line' },
    { key: 'st-rhythm-prepare', title: 'Pack or prepare 3 pieces before they are ordered', how: ['Follow your checklist step by step.', 'Check each piece for mistakes.', 'Store them clean and dry.'], minutes: 25, small: 'Pack 1 piece and check it' },
    { key: 'st-rhythm-thanks', title: 'Write a thank-you note for 1 customer', how: ['Say what they bought and why it made you happy.', 'Keep it to 2 lines.', 'Give it with a parent, or with their next order.'], minutes: 5, small: 'Write a one-line thank you' },
    { key: 'st-rhythm-problem', title: 'Write 3 new problems you noticed this week', how: ['Think of home, school and the bus or walk.', 'Write who had the problem and when.', 'Star one that your product could help with.'], minutes: 10, small: 'Write 1 new problem you noticed' },
    { key: 'st-rhythm-plan', title: "Choose next week's one main job", how: ['Look at your monthly goal.', 'Pick the job that helps it most: make, sell or fix.', 'Write the day you will do it.'], minutes: 5, small: 'Write the job in one line' },
  ],
};
