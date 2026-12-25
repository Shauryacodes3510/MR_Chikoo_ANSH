import type { GoalLevel, PlannerTemplate } from '../plannerTypes';

// Saving, budgeting and small earnings with a parent only (docs/CHIKOO_PLANNER.md 3.5).
// Never ask for account numbers, PINs or card details in any task.
const EARLY: GoalLevel[] = ['beginner', 'tried'];
const LATER: GoalLevel[] = ['tried', 'doing'];
const PRO: GoalLevel[] = ['doing'];

export const money: PlannerTemplate = {
  type: 'money',
  titles: ['Save money every week', 'Save for something I want', 'Stop wasting my pocket money', 'Learn to manage my money'],
  steps: [
    {
      key: 'mo-see',
      title: 'See where money goes',
      parts: [
        {
          key: 'mo-see-in',
          title: 'Write what comes in',
          doneWhen: 'You have one number: about how much money you get in a month.',
          tasks: [
            {
              key: 'mo-in-list', title: 'List every way money reached you in the last month', minutes: 10,
              how: ['Think of pocket money, gifts, prizes and change you were told to keep.', 'Write the amount next to each. A guess is okay.', 'No pocket money? Write what your family spends on you, such as snacks or travel.'],
              small: 'List 2 ways money reached you.',
            },
            {
              key: 'mo-in-count', title: 'Count all the money you have right now', minutes: 5,
              how: ['Check your wallet, drawers, school bag and piggy bank.', 'Count notes first, then coins.', 'Write the total and today\'s date. Keep this paper.'],
              small: 'Count only the money in your wallet or bag.',
            },
            {
              key: 'mo-in-month', title: 'Work out how much you get in a normal month', minutes: 10, levels: EARLY,
              how: ['Add the money that comes every month.', 'Keep festival and birthday gifts separate, because they don\'t come monthly.', 'Write: "In a normal month I get about ₹___."'],
              small: 'Write a rough guess for one month.',
            },
            {
              key: 'mo-in-steady', title: 'Compare your last 3 months of income and find the lowest', minutes: 15, levels: LATER, count: 3,
              how: ['Write the total you got in each of the last 3 months.', 'Circle the lowest one. Guess if you don\'t remember.', 'Use that number for planning, so a slow month never surprises you.'],
              small: 'Compare just this month and last month.',
            },
          ],
        },
        {
          key: 'mo-see-out',
          title: 'Track what goes out',
          doneWhen: 'You have written every rupee you spent on 5 days.',
          tasks: [
            {
              key: 'mo-out-book', title: 'Make a money page with 4 columns and add today\'s spending', minutes: 5,
              how: ['Use a small notebook. Columns: date, what, how much, why.', 'Write everything you spent today, even ₹5.', 'Spent nothing? Write ₹0. That counts too.'],
              small: 'Write today\'s spending on any piece of paper.',
            },
            {
              key: 'mo-out-remember', title: 'Write the last 5 things you bought and their prices', minutes: 10,
              how: ['Think back: shop, canteen, online, travel.', 'Check bills or ask someone who was with you.', 'Add them to your money page.'],
              small: 'Write the last 2 things you bought.',
            },
            {
              key: 'mo-out-alarm', title: 'Set a daily 2-minute alarm to write your spending', minutes: 5,
              how: ['Pick a time when you are always home, such as after dinner.', 'Name the alarm "Write my money".', 'Do it once right now to finish today\'s line.'],
              small: 'Set the alarm.',
            },
            {
              key: 'mo-out-hidden', title: 'Find 3 small costs you forgot to write this week', minutes: 10, levels: LATER, count: 3,
              how: ['Check for game top-ups, app plans, delivery fees and snacks.', 'Ask a parent about anything paid from their phone for you.', 'Add all 3 to your money page.'],
              small: 'Find 1 cost you forgot.',
            },
          ],
        },
        {
          key: 'mo-see-sort',
          title: 'Sort needs and wants',
          doneWhen: 'Every line on your money page has an N or a W, and both are added up.',
          tasks: [
            {
              key: 'mo-sort-mark', title: 'Mark each thing you bought as N for need or W for want', minutes: 10,
              how: ['Need: life or school gets hard without it. Want: nice to have.', 'Write N or W next to every line.', 'Not sure? Ask: "What happens if I don\'t buy it for a month?"'],
              small: 'Mark your last 5 lines.',
            },
            {
              key: 'mo-sort-total', title: 'Add up your needs and your wants separately', minutes: 10,
              how: ['Add all the N lines, then all the W lines.', 'Write the 2 totals side by side.', 'Wants are not bad. You just want to see the number.'],
              small: 'Add up only your wants.',
            },
            {
              key: 'mo-sort-top', title: 'Find the 1 thing you spend the most on', minutes: 5,
              how: ['Group similar lines, such as snacks, games or travel.', 'Add each group and circle the biggest.', 'Write one line about whether it is worth it for you.'],
              small: 'Guess your biggest group and write it down.',
            },
            {
              key: 'mo-sort-joy', title: 'Give every want a joy score from 1 to 5', minutes: 10, levels: LATER,
              how: ['Go through your W lines one by one.', '5 means you are still happy you bought it. 1 means you forgot about it.', 'Draw a line through every 1 and 2. Those are easy to cut later.'],
              small: 'Score your last 3 wants.',
            },
          ],
        },
      ],
    },
    {
      key: 'mo-goal',
      title: 'Set one saving goal',
      parts: [
        {
          key: 'mo-goal-pick',
          title: 'Pick one thing to save for',
          doneWhen: 'You have written one goal and one reason for it.',
          tasks: [
            {
              key: 'mo-pick-list', title: 'Write 5 things you would love to save for', minutes: 5,
              how: ['Mix small and big: a book, a gift, a cricket bat, a course.', 'Don\'t think about price yet.', 'Put a star next to the 2 you want most.'],
              small: 'Write 2 things you want to save for.',
            },
            {
              key: 'mo-pick-sleep', title: 'Ask 3 questions about your top choice before you pick it', minutes: 5, count: 3,
              how: ['Will I still want it in 2 months?', 'Can I share or reuse something instead?', 'Does it help me, or make someone happy? Two yes answers means go.'],
              small: 'Ask only: "Will I still want it in 2 months?"',
            },
            {
              key: 'mo-pick-one', title: 'Choose 1 saving goal and tell a parent about it', minutes: 5,
              how: ['Pick one. The others can wait their turn.', 'Write: "I am saving for ___ because ___."', 'Read it to a parent and ask what they think.'],
              small: 'Write the name of your goal on a sticky note.',
            },
            {
              key: 'mo-pick-safety', title: 'Set a small "just in case" amount next to your main goal', minutes: 10, levels: LATER,
              how: ['Think of surprises: a lost bottle, a torn bag, a sudden gift.', 'Pick a small amount, such as ₹200, that would cover one of them.', 'Write it above your main goal. Fill this one first.'],
              small: 'Write one surprise cost you had this year.',
            },
          ],
        },
        {
          key: 'mo-goal-price',
          title: 'Find the real price',
          doneWhen: 'You have the full price, checked in 2 places.',
          tasks: [
            {
              key: 'mo-price-check', title: 'Check the price of your goal in 2 places with a parent', minutes: 15, count: 2,
              how: ['Ask at a nearby shop, or look at a shopping site with a parent.', 'Only look. Don\'t buy or sign up for anything.', 'Write both prices and the date.'],
              small: 'Ask someone at home what it costs.',
            },
            {
              key: 'mo-price-extra', title: 'Add delivery, cover and other extra costs to the price', minutes: 5,
              how: ['Ask: what else will I need to use it?', 'Write each extra with a price.', 'Add it all. This is your real target.'],
              small: 'Write 1 extra cost you may have to pay.',
            },
            {
              key: 'mo-price-less', title: 'Find 2 ways to pay less for the same thing', minutes: 10, count: 2,
              how: ['Think: second-hand from a cousin, a smaller size, a festival sale.', 'Ask a parent which ones are safe and sensible.', 'Write the new price next to each one.'],
              small: 'Ask one family member if they have it already.',
            },
            {
              key: 'mo-price-value', title: 'Compare 3 versions of your goal: basic, middle and top', minutes: 15, levels: PRO, count: 3,
              how: ['Write the price of each version.', 'Next to each, write what you really get extra.', 'Pick the cheapest one that does everything you need.'],
              small: 'Compare the basic one with the one you wanted.',
            },
          ],
        },
        {
          key: 'mo-goal-split',
          title: 'Break it into weekly amounts',
          doneWhen: 'You know how much to save each week and the month you will finish.',
          tasks: [
            {
              key: 'mo-split-weeks', title: 'Divide your target by the number of weeks you have', minutes: 5,
              how: ['Pick a finish date and count the weeks until then.', 'Target divided by weeks is your weekly amount. ₹600 in 12 weeks is ₹50.', 'Too high? Choose a later date. That is smart, not slow.'],
              small: 'Work out the amount for 10 weeks.',
            },
            {
              key: 'mo-split-test', title: 'Check if your weekly amount fits what you get', minutes: 10,
              how: ['Write your weekly money and take away your needs.', 'Is the leftover bigger than your weekly saving amount?', 'If not, make the saving smaller or the date later. Then write it down.'],
              small: 'Write your weekly money and your weekly saving side by side.',
            },
            {
              key: 'mo-split-tracker', title: 'Draw a tracker with 10 blocks and colour what you have', minutes: 10,
              how: ['Draw a tall bottle or tower and divide it into 10 blocks.', 'Each block is one tenth of your target. Write the amount beside it.', 'Colour the money you already have and hang it up.'],
              small: 'Draw 10 boxes in your notebook.',
            },
            {
              key: 'mo-split-marks', title: 'Set 3 small celebrations at 25%, 50% and 75%', minutes: 5, levels: LATER, count: 3,
              how: ['Mark the 3 points on your tracker.', 'Choose a free treat for each, such as picking the family movie.', 'Tell someone at home, so they celebrate with you.'],
              small: 'Choose 1 free treat for the halfway mark.',
            },
          ],
        },
      ],
    },
    {
      key: 'mo-budget',
      title: 'Make a simple budget',
      parts: [
        {
          key: 'mo-budget-must',
          title: 'List what you must pay for',
          doneWhen: 'All your must-pay costs for a month are listed and added up.',
          tasks: [
            {
              key: 'mo-must-list', title: 'List the things you must pay for every month', minutes: 10,
              how: ['Use your money page. Look for travel, stationery and recharges.', 'Write only the ones you pay for yourself.', 'Add the amounts. If your family pays for all of it, write ₹0.'],
              small: 'List 2 things you must pay for.',
            },
            {
              key: 'mo-must-coming', title: 'Write 3 costs that are coming in the next 2 months', minutes: 5, count: 3,
              how: ['Think of birthdays, festivals, trips and school projects.', 'Write a rough amount and the month.', 'Ask a parent which ones they will pay for.'],
              small: 'Write the next birthday gift you need to buy.',
            },
            {
              key: 'mo-must-ask', title: 'Ask a parent how they plan money at home', minutes: 10, levels: EARLY,
              how: ['Pick a calm time. Say: "I am learning to budget."', 'Ask: "What do you pay first each month?" You don\'t need the amounts.', 'Write one idea you can copy.'],
              small: 'Ask a parent what they pay for first.',
            },
            {
              key: 'mo-must-yearly', title: 'Turn 2 big yearly costs into small monthly amounts', minutes: 10, levels: LATER, count: 2,
              how: ['Pick costs that come once a year, such as a club fee or Diwali gifts.', 'Divide each one by 12. ₹1,200 becomes ₹100 a month.', 'Add these to your must-pay list.'],
              small: 'Divide 1 yearly cost by 12.',
            },
          ],
        },
        {
          key: 'mo-budget-split',
          title: 'Split your money into 3 parts',
          doneWhen: 'Save, spend and share each have an amount written down.',
          tasks: [
            {
              key: 'mo-divide-three', title: 'Divide your weekly money into save, spend and share', minutes: 10,
              how: ['Start simple: out of ₹100, save ₹30, spend ₹60, share ₹10.', 'Change the numbers until they feel possible.', 'Write your own 3 amounts on the first page of your notebook.'],
              small: 'Decide only how much to save out of ₹100.',
            },
            {
              key: 'mo-divide-envelopes', title: 'Make 3 envelopes or jars and label them', minutes: 10, count: 3,
              how: ['Use old envelopes, boxes or jars.', 'Write SAVE, SPEND and SHARE on them.', 'Put your money in the right ones today and keep them in a safe place.'],
              small: 'Make 1 envelope that says SAVE.',
            },
            {
              key: 'mo-divide-share', title: 'Choose 1 person or cause for your share money', minutes: 5,
              how: ['Think of a gift, feeding birds or helping at your place of worship.', 'Talk to a parent about it.', 'Write the name on your SHARE envelope.'],
              small: 'Write one name on the SHARE envelope.',
            },
            {
              key: 'mo-divide-adjust', title: 'Move ₹10 out of every ₹100 from spend to save for a week', minutes: 5, levels: LATER,
              how: ['Look at last week\'s spend money. Was any left over?', 'If yes, move ₹10 out of every ₹100 into SAVE.', 'If the week feels too tight, move it back. You are testing.'],
              small: 'Move ₹10 from SPEND to SAVE today.',
            },
          ],
        },
        {
          key: 'mo-budget-test',
          title: 'Try the budget for one week',
          doneWhen: 'You finished 7 days and compared the plan with what you really spent.',
          tasks: [
            {
              key: 'mo-test-limit', title: 'Set a spending limit for the next 7 days', minutes: 5,
              how: ['Take the SPEND amount from your split.', 'Write it at the top of a new page: "This week I can spend ₹___."', 'Below it, write what you have already planned to buy.'],
              small: 'Write this week\'s limit on your SPEND envelope.',
            },
            {
              key: 'mo-test-midweek', title: 'Check in the middle of the week how much is left', minutes: 5,
              how: ['Add up what you have spent since the week began.', 'Take it away from your limit.', 'Divide what is left by the days left. That is your amount per day.'],
              small: 'Count the money left in your SPEND envelope.',
            },
            {
              key: 'mo-test-compare', title: 'Compare your plan with your real spending', minutes: 10,
              how: ['Make 2 columns: planned and real.', 'Circle the biggest difference.', 'Fix the plan, not yourself. Change one number for next week.'],
              small: 'Write planned and real totals side by side.',
            },
            {
              key: 'mo-test-shop', title: 'Help with a family shopping list and stay inside its limit', minutes: 30,
              how: ['Ask a parent for a small list and a limit, then go with them.', 'Add up the prices as you go.', 'Compare your total with the bill at the end.'],
              small: 'Guess the total of a family bill, then check it.',
            },
          ],
        },
      ],
    },
    {
      key: 'mo-save',
      title: 'Save on a fixed day',
      parts: [
        {
          key: 'mo-save-day',
          title: 'Pick your saving day',
          doneWhen: 'Your saving day is on a calendar and has a reminder.',
          tasks: [
            {
              key: 'mo-day-pick', title: 'Pick 1 saving day close to when you get money', minutes: 5,
              how: ['Money comes on the 1st? Save on the 1st. Weekly money? Same day.', 'Saving first is easier than saving what is left.', 'Circle the day on a calendar for the next 4 weeks.'],
              small: 'Choose the day and say it to someone.',
            },
            {
              key: 'mo-day-remind', title: 'Set a repeating reminder with your weekly amount in it', minutes: 5,
              how: ['Open the phone calendar or alarm, or make a paper note.', 'Write: "Put ₹___ in SAVE."', 'Choose a time when you are at home.'],
              small: 'Stick a paper reminder on your cupboard.',
            },
            {
              key: 'mo-day-rule', title: 'Write 1 rule for when you get surprise money', minutes: 5,
              how: ['Surprise money means gifts, prizes or cash from relatives.', 'Example: "Half goes to SAVE before I spend anything."', 'Write your rule on the SAVE envelope.'],
              small: 'Decide how much of a ₹100 gift you would save.',
            },
          ],
        },
        {
          key: 'mo-save-place',
          title: 'Choose a safe place',
          doneWhen: 'Your savings are in one safe place that a parent knows about.',
          tasks: [
            {
              key: 'mo-place-spot', title: 'Choose 1 safe spot at home and show it to a parent', minutes: 5,
              how: ['Pick a spot that is dry, hidden and hard to reach on impulse.', 'Put your SAVE envelope or box there.', 'Tell only a parent where it is.'],
              small: 'Move your savings out of your school bag.',
            },
            {
              key: 'mo-place-bank', title: 'Ask a parent 3 questions about a savings account', minutes: 10, count: 3,
              how: ['Ask: What is it for? How does money grow in it? Could I have one?', 'Write the answers in simple words.', 'Keep every PIN and password secret. You don\'t need them for this.'],
              small: 'Ask a parent what a savings account is for.',
            },
            {
              key: 'mo-place-scam', title: 'Learn 3 signs that a money message is fake', minutes: 10, count: 3,
              how: ['It says you won something, it hurries you, or it asks for a secret code.', 'Ask a parent if they ever got one and what they did.', 'Write your rule: "I don\'t reply. I show a parent."'],
              small: 'Tell someone at home 1 sign of a fake message.',
            },
            {
              key: 'mo-place-interest', title: 'Work out what ₹1,000 grows to in 1 year at 3% interest', minutes: 10, levels: LATER,
              how: ['Interest is extra money the bank pays you for keeping savings there.', '3% of ₹1,000 is ₹30, so after 1 year you have ₹1,030.', 'Now do the same with your own target amount.'],
              small: 'Work out 3% of ₹100.',
            },
          ],
        },
        {
          key: 'mo-save-weeks',
          title: 'Save 4 weeks in a row',
          doneWhen: 'Your tracker shows 4 savings, one for each week.',
          tasks: [
            {
              key: 'mo-weeks-first', title: 'Put your first weekly amount in SAVE and colour the tracker', minutes: 5,
              how: ['Take the amount out before you spend anything.', 'Put it in SAVE and write the date and amount on the envelope.', 'Colour your tracker, even if it is only a thin line.'],
              small: 'Put ₹10 in SAVE today.',
            },
            {
              key: 'mo-weeks-coins', title: 'Collect all the loose coins at home, with permission', minutes: 10,
              how: ['Ask your family if you may keep the loose change.', 'Look in drawers, old bags and coat pockets.', 'Count it, thank them and put it in SAVE.'],
              small: 'Check 2 old bags or pockets of your own.',
            },
            {
              key: 'mo-weeks-count', title: 'Count your savings and check that they match your notes', minutes: 5,
              how: ['Count the money in SAVE slowly, twice.', 'Compare it with the amounts written on the envelope.', 'Not the same? Find the missing line and correct it.'],
              small: 'Count your savings once.',
            },
            {
              key: 'mo-weeks-miss', title: 'Write a back-up amount for weeks when money is tight', minutes: 5,
              how: ['Pick a tiny amount you can always manage, such as ₹10.', 'Write: "In a hard week I still save ₹___."', 'Small still counts. It keeps the habit alive.'],
              small: 'Pick your smallest saving amount.',
            },
            {
              key: 'mo-weeks-raise', title: 'Raise your weekly saving by ₹10 and see if you notice', minutes: 5, levels: LATER,
              how: ['Look at your last 2 weeks. Did anything feel tight?', 'If not, add ₹10 to this week\'s saving.', 'Write the new finish date for your goal.'],
              small: 'Add an extra ₹5 this week.',
            },
          ],
        },
      ],
    },
    {
      key: 'mo-cut',
      title: 'Cut one waste',
      parts: [
        {
          key: 'mo-cut-find',
          title: 'Find your waste',
          doneWhen: 'You have chosen one waste and know what it costs in a month.',
          tasks: [
            {
              key: 'mo-find-three', title: 'Circle 3 things on your money page you would not buy again', minutes: 5, count: 3,
              how: ['Read your last 2 weeks of spending.', 'Circle what you forgot, threw away or bought because you were bored.', 'Write the reason next to each one.'],
              small: 'Circle 1 thing you would not buy again.',
            },
            {
              key: 'mo-find-month', title: 'Work out what one small waste costs in a month', minutes: 5,
              how: ['Write the price and how many times a week you buy it.', 'Multiply: ₹20 x 4 times x 4 weeks is ₹320.', 'Compare the answer with your saving goal.'],
              small: 'Work out what it costs in one week.',
            },
            {
              key: 'mo-find-trigger', title: 'Write when and why you buy the thing you want to cut', minutes: 10,
              how: ['Remember the last 3 times you bought it.', 'Write the time, the place, who was there and how you felt.', 'Underline what is the same each time.'],
              small: 'Write why you bought it last time.',
            },
            {
              key: 'mo-find-plans', title: 'Check 1 app, game or plan you pay for but rarely use', minutes: 15, levels: LATER,
              how: ['Sit with a parent and look at what gets paid every month.', 'Write how often you used it in the last 30 days.', 'If it was less than 3 times, ask them to stop it.'],
              small: 'Ask a parent if any plan renews by itself.',
            },
          ],
        },
        {
          key: 'mo-cut-swap',
          title: 'Swap it for something better',
          doneWhen: 'You used your swap instead of the waste at least 3 times.',
          tasks: [
            {
              key: 'mo-swap-list', title: 'Write 3 cheaper swaps for your waste', minutes: 5, count: 3,
              how: ['Example: carry a snack from home, share a book, play a free game.', 'Pick swaps you would really enjoy.', 'Put a star on the easiest one.'],
              small: 'Write 1 cheaper swap.',
            },
            {
              key: 'mo-swap-ready', title: 'Prepare tomorrow\'s swap tonight', minutes: 10,
              how: ['Get it ready: fill your bottle, pack the snack, choose the book.', 'Put it where you can\'t forget it, such as on your school bag.', 'Leave the money for the old habit at home.'],
              small: 'Fill your water bottle and put it in your bag.',
            },
            {
              key: 'mo-swap-wait', title: 'Make a 24-hour waiting list for things you want to buy', minutes: 5,
              how: ['Write "Wait 24 hours" at the top of a page.', 'When you want something, write its name, price and the time.', 'Look again the next day. Cross it out if you no longer care.'],
              small: 'Write 1 thing you want and wait until tomorrow.',
            },
            {
              key: 'mo-swap-say', title: 'Practise 2 friendly ways to say no to extra spending', minutes: 5, count: 2,
              how: ['Try: "I am saving for something, next time!"', 'Try: "Let\'s do something free instead."', 'Say both out loud until they sound like you.'],
              small: 'Say one of them out loud, twice.',
            },
            {
              key: 'mo-swap-home', title: 'Find 2 things at home your family can waste less of', minutes: 15, levels: LATER, count: 2,
              how: ['Walk through your home and look for lights, fans, food and water.', 'Pick 2 and suggest one easy change for each.', 'Do your part for a week before you ask others.'],
              small: 'Switch off what nobody is using right now.',
            },
          ],
        },
        {
          key: 'mo-cut-count',
          title: 'Count what you saved',
          doneWhen: 'The money from your cut is in SAVE and marked on your tracker.',
          tasks: [
            {
              key: 'mo-count-move', title: 'Move the money you didn\'t waste into SAVE', minutes: 5,
              how: ['Count how many times you used the swap.', 'Multiply it by the price of the old habit.', 'Move that amount into SAVE today, or it will quietly get spent.'],
              small: 'Move the money from 1 skipped buy.',
            },
            {
              key: 'mo-count-days', title: 'Draw a no-waste chart for 7 days and mark today', minutes: 5,
              how: ['Draw 7 boxes and write the days.', 'Put a star when you used the swap or bought nothing extra.', 'Missed a day? Leave it blank and carry on tomorrow.'],
              small: 'Mark only today in your notebook.',
            },
            {
              key: 'mo-count-year', title: 'Work out how much your cut saves in 1 year', minutes: 5,
              how: ['Take your saving per month and multiply it by 12.', 'Write one thing that money could pay for.', 'Tell someone at home your number.'],
              small: 'Work out what it saves in 1 month.',
            },
            {
              key: 'mo-count-next', title: 'Decide if your cut stays, changes or goes', minutes: 10, levels: LATER,
              how: ['Ask: did I miss it? Was the swap good enough?', 'Stays: keep it. Changes: allow it once a week. Goes: pick another waste.', 'Write the decision on your money page.'],
              small: 'Write stay, change or go.',
            },
          ],
        },
      ],
    },
    {
      key: 'mo-earn',
      title: 'Earn a little extra',
      parts: [
        {
          key: 'mo-earn-idea',
          title: 'Find a small job you can do',
          doneWhen: 'You have one idea that a parent has said yes to.',
          tasks: [
            {
              key: 'mo-idea-skills', title: 'List 5 things you can do or make', minutes: 5,
              how: ['Think of drawing, cards, plants, typing, teaching, baking with an adult.', 'Ask someone at home what you are good at.', 'Circle the ones you could do in under 1 hour.'],
              small: 'List 2 things you do well.',
            },
            {
              key: 'mo-idea-needs', title: 'Ask 3 family members what small job they need done', minutes: 10, count: 3,
              how: ['Ask: "What do you keep putting off at home?"', 'Listen for things like sorting photos, washing a cycle, fixing a shelf.', 'Write their exact words.'],
              small: 'Ask 1 person at home.',
            },
            {
              key: 'mo-idea-okay', title: 'Show your best idea to a parent and get a clear yes', minutes: 10,
              how: ['Tell them what you will do, for whom, and when.', 'Agree on 3 things: who you can work for, where, and how many hours.', 'If it\'s a no, ask what would make it okay.'],
              small: 'Tell a parent your idea in 2 sentences.',
            },
            {
              key: 'mo-idea-choose', title: 'Score 3 ideas for time, cost and fun, then pick one', minutes: 10, levels: LATER,
              how: ['Give each idea a score from 1 to 5 for: quick, cheap to start, fun.', 'Add the scores.', 'Pick the top one, as long as a parent agrees.'],
              small: 'Choose between your top 2 ideas.',
            },
          ],
        },
        {
          key: 'mo-earn-ready',
          title: 'Set a price and make a sample',
          doneWhen: 'You have one sample and one fair price written down.',
          tasks: [
            {
              key: 'mo-ready-cost', title: 'Add up what 1 piece or 1 job costs you', minutes: 10,
              how: ['List the materials, such as paper, colours, soap or travel.', 'Write the cost for one piece only.', 'Using things from home? Ask first and write that cost too.'],
              small: 'Write the 2 main things you need and their cost.',
            },
            {
              key: 'mo-ready-sample', title: 'Make 1 sample or do the job once for free at home', minutes: 30,
              how: ['Do it once, with care, and time yourself.', 'Show it to someone at home and ask: "What would make it better?"', 'Fix that one thing.'],
              small: 'Make a quick sketch or a 5-minute version.',
            },
            {
              key: 'mo-ready-price', title: 'Set 1 fair price with a parent', minutes: 5,
              how: ['Start with your cost and add a little for your time.', 'Ask a parent: "Would you pay this?"', 'Write: "___ costs ₹___." Keep it the same for everyone.'],
              small: 'Write the lowest price that covers your cost.',
            },
            {
              key: 'mo-ready-offer', title: 'Practise your offer in 2 sentences, 3 times', minutes: 5, count: 3,
              how: ['Sentence 1: what you do. Sentence 2: the price and when it is ready.', 'Say it to a parent, to the mirror, then to a friend.', 'Cut any word that sounds confusing.'],
              small: 'Say your offer once out loud.',
            },
          ],
        },
        {
          key: 'mo-earn-do',
          title: 'Do your first paid job',
          doneWhen: 'You finished one job, got paid and wrote it down.',
          tasks: [
            {
              key: 'mo-job-offer', title: 'Offer your job to 3 relatives or neighbours with a parent', minutes: 20, count: 3,
              how: ['Go or call together with a parent. Choose people your family knows well.', 'Say your 2 sentences and show the sample.', 'A no is normal. Say thank you and ask what they would like instead.'],
              small: 'Offer it to 1 person at home.',
            },
            {
              key: 'mo-job-note', title: 'Write an order note with what, when and how much', minutes: 5,
              how: ['Write the name, what they want, the day and the price.', 'Read it back to them, so you both agree.', 'Show the note to a parent.'],
              small: 'Write what they want and by when.',
            },
            {
              key: 'mo-job-do', title: 'Finish 1 order and check it before you hand it over', minutes: 30,
              how: ['Read the order note again before you begin.', 'Do the job, then look for 2 small mistakes to fix.', 'Hand it over on time, with a parent. Let the parent help with the payment.'],
              small: 'Do the first 5 minutes of the job.',
            },
            {
              key: 'mo-job-profit', title: 'Work out your profit from one job and split it', minutes: 10,
              how: ['Money you got minus your costs is your profit.', 'Divide the profit into save, spend and share.', 'Write it on your money page under "earned".'],
              small: 'Write how much you got and what it cost you.',
            },
            {
              key: 'mo-job-better', title: 'Ask 2 people who paid you what you should improve', minutes: 10, levels: LATER, count: 2,
              how: ['Ask: "What is one thing I could do better?"', 'Don\'t explain or argue. Write it down and thank them.', 'Pick one idea to use in the next job.'],
              small: 'Ask 1 person what they liked.',
            },
          ],
        },
      ],
    },
    {
      key: 'mo-review',
      title: 'Review and reset',
      parts: [
        {
          key: 'mo-review-look',
          title: 'Look back at your money',
          doneWhen: 'You have 3 totals: money in, money spent and money saved.',
          tasks: [
            {
              key: 'mo-look-totals', title: 'Add up what came in, went out and stayed this month', minutes: 15,
              how: ['Use your money page and your SAVE envelope.', 'Write 3 numbers: in, out, saved.', 'In minus out should be close to saved. If not, look for a missing line.'],
              small: 'Write only the total you saved.',
            },
            {
              key: 'mo-look-wins', title: 'Write 3 money choices you are proud of', minutes: 5, count: 3,
              how: ['Look for times you waited, swapped, shared or said no.', 'Write what you did and what it saved.', 'Read them to someone at home.'],
              small: 'Write 1 choice you are proud of.',
            },
            {
              key: 'mo-look-date', title: 'Check your tracker and write your new finish date', minutes: 5,
              how: ['Target minus savings is what is left.', 'Divide it by your weekly amount to get the weeks left.', 'Write the new date on the tracker. Later is fine.'],
              small: 'Write how much is left to save.',
            },
            {
              key: 'mo-look-pattern', title: 'Compare this month with last month in 3 numbers', minutes: 10, levels: PRO,
              how: ['Put in, out and saved for both months in a small table.', 'Draw an arrow up or down for each.', 'Write one reason for the biggest arrow.'],
              small: 'Compare only the saved number.',
            },
          ],
        },
        {
          key: 'mo-review-fix',
          title: 'Fix one thing in your plan',
          doneWhen: 'Your budget has one change, written with the date.',
          tasks: [
            {
              key: 'mo-fix-hard', title: 'Write the hardest money moment of the month and a plan for it', minutes: 10,
              how: ['Pick one moment, such as a birthday or a day out with friends.', 'Write what you will do next time: "If ___, then I will ___."', 'Keep it kind. You are fixing the plan, not blaming yourself.'],
              small: 'Write the hardest moment in one line.',
            },
            {
              key: 'mo-fix-split', title: 'Change 1 number in your save, spend and share split', minutes: 5,
              how: ['Which envelope was empty too early? Which had money left?', 'Move a small amount between them.', 'Write the new split and today\'s date.'],
              small: 'Write which envelope got empty first.',
            },
            {
              key: 'mo-fix-talk', title: 'Have a 10-minute money talk with a parent', minutes: 10,
              how: ['Show your totals and one thing you learned.', 'Ask: "What would you change in my plan?"', 'Write one idea and decide if you will use it.'],
              small: 'Show your tracker to a parent.',
            },
          ],
        },
        {
          key: 'mo-review-next',
          title: 'Choose what comes next',
          doneWhen: 'Your next goal has a price, a weekly amount and a date.',
          tasks: [
            {
              key: 'mo-next-buy', title: 'Decide if you still want your first goal: buy it, wait or change it', minutes: 5,
              how: ['Read the reason you wrote when you began.', 'Still true and fully saved? Plan to buy it with a parent.', 'Not true any more? Keep the money and choose a better goal.'],
              small: 'Read your reason again and say yes or no.',
            },
            {
              key: 'mo-next-goal', title: 'Write your next saving goal in 1 line', minutes: 10,
              how: ['Go back to your list of things to save for.', 'Write: "I will save ₹___ for ___ by ___."', 'Work out the weekly amount and draw a new tracker.'],
              small: 'Pick the next goal from your list.',
            },
            {
              key: 'mo-next-teach', title: 'Teach 1 friend or cousin your 3-envelope trick', minutes: 15,
              how: ['Show your envelopes, but you don\'t have to say your amounts.', 'Help them make their own 3 envelopes.', 'Ask what they are saving for.'],
              small: 'Tell one person what save, spend and share means.',
            },
            {
              key: 'mo-next-long', title: 'Split your savings into a soon goal and a later goal', minutes: 10, levels: LATER,
              how: ['Soon means within 3 months. Later means a year or more.', 'Decide how much of every ₹100 saved goes to each.', 'Make a second envelope and write the later goal on it.'],
              small: 'Write one goal that is a year away.',
            },
          ],
        },
      ],
    },
  ],
  rhythm: [
    {
      key: 'mo-rhythm-save', title: 'Put this week\'s amount in SAVE before you spend anything', minutes: 5,
      how: ['Take out your weekly amount first.', 'Write the date and amount on the envelope.', 'Colour your tracker.'],
      small: 'Put any small amount in SAVE.',
    },
    {
      key: 'mo-rhythm-log', title: 'Write the last 3 days of spending on your money page', minutes: 5,
      how: ['Go day by day and write every buy.', 'Check bills, or ask who was with you.', 'Mark each one N or W.'],
      small: 'Write only today\'s spending.',
    },
    {
      key: 'mo-rhythm-week', title: 'Compare this week\'s spending with your limit', minutes: 10,
      how: ['Add up the week.', 'Write how much is over or left.', 'Choose one change for next week.'],
      small: 'Write this week\'s total.',
    },
    {
      key: 'mo-rhythm-nospend', title: 'Plan 1 no-spend day this week', minutes: 5,
      how: ['Pick a day with no outings.', 'Prepare what you need: snack, bottle, something fun and free.', 'At night, write what you did instead.'],
      small: 'Pick the day and mark it on a calendar.',
    },
    {
      key: 'mo-rhythm-wait', title: 'Check your waiting list and cross out what you no longer want', minutes: 5,
      how: ['Read every item and its price.', 'Cross out anything you forgot about.', 'Add up the crossed-out prices. That is money you kept.'],
      small: 'Check only the oldest item on the list.',
    },
    {
      key: 'mo-rhythm-price', title: 'Compare the price of 1 thing in 3 packs or shops', minutes: 10,
      how: ['Pick something your family buys, such as soap or biscuits.', 'Work out the price for the same amount in each one.', 'Tell your family which one is the best value.'],
      small: 'Compare 2 pack sizes at home.',
    },
    {
      key: 'mo-rhythm-fix', title: 'Repair or reuse 1 thing instead of buying it new', minutes: 20,
      how: ['Find something torn, loose or empty that can still be useful.', 'Fix it with an adult if it needs tools.', 'Write the price of a new one next to it. You saved that.'],
      small: 'Find 1 thing at home that can be reused.',
    },
    {
      key: 'mo-rhythm-gift', title: 'Make a gift or card by hand for the next birthday', minutes: 30,
      how: ['Check whose birthday comes next.', 'Use paper, photos or things you already have.', 'Write one true, kind line inside.'],
      small: 'Write the kind line you will put in the card.',
    },
    {
      key: 'mo-rhythm-job', title: 'Do 1 small paid job for someone your family knows', minutes: 30,
      how: ['Get a parent\'s okay for the job and the time.', 'Agree on the price before you start.', 'Write what you earned and put a part in SAVE.'],
      small: 'Ask at home if anyone needs a small job done.',
    },
    {
      key: 'mo-rhythm-word', title: 'Learn 1 money word and explain it to someone at home', minutes: 10,
      how: ['Pick one: interest, profit, discount, receipt, tax.', 'Ask a parent or read about it, then find a real example.', 'Explain it in one sentence.'],
      small: 'Ask a parent what "discount" means in rupees.',
    },
    {
      key: 'mo-rhythm-count', title: 'Count your savings and update the finish date', minutes: 5,
      how: ['Count slowly, twice.', 'Work out how much is left and how many weeks it needs.', 'Write the new date on your tracker.'],
      small: 'Count your savings and write the total.',
    },
    {
      key: 'mo-rhythm-home', title: 'Help cut 1 waste at home for a day', minutes: 10,
      how: ['Pick lights, water, food or packaging.', 'Put up a small friendly note where it is wasted.', 'At night, tell your family what changed.'],
      small: 'Switch off 2 things nobody is using.',
    },
    {
      key: 'mo-rhythm-month', title: 'Do a month check: in, out, saved and 1 change', minutes: 15,
      how: ['Add up the 3 totals from your money page.', 'Write what went well in one line.', 'Change one number in your split for the new month.'],
      small: 'Write your saved total for the month.',
    },
  ],
};
