import type { PlannerTemplate } from '../plannerTypes';

/** Ride goal: a cycle now, or a motorbike or car once old enough and licensed. Never suggest under-age driving or test rides. Never change a key after launch. */
export const ride: PlannerTemplate = {
  type: 'ride',
  titles: ['Get my own cycle', 'Save for my dream bike', 'Own my first car one day', 'Learn to ride safely and well'],
  steps: [
    {
      key: 'ri-choose', title: 'Choose your ride',
      parts: [
        {
          key: 'ri-choose-need', title: 'Know what you need',
          doneWhen: 'You know what the ride is for and what matters most.',
          tasks: [
            { key: 'ri-choose-need-why', title: 'Write 4 places you would go with your own ride', how: ['Think of school, friends, class or family trips.', 'Write how you go there now.', 'Circle the one you go to most.'], minutes: 10, small: 'Write 1 place you would go' },
            { key: 'ri-choose-need-now', title: 'Choose what fits you now and what is for later', how: ['A cycle can be for now.', 'A car or a geared motorbike is for when you are 18 and have a licence.', 'Write "now" and "later" on a page.'], minutes: 5, small: 'Write only your "now" ride' },
            { key: 'ri-choose-need-ask', title: 'Ask 3 family members or friends about their ride', how: ['Ask: "What do you like? What annoys you?"', 'Ask what they would choose today.', 'Write their answers.'], minutes: 15, small: 'Ask 1 person at home about their first ride', count: 3 },
            { key: 'ri-choose-need-must', title: 'List 5 things your ride must have', how: ['Think of size, gears, carrier, comfort and safety.', 'Mark each one: must have or nice to have.', 'Keep only 3 as must have.'], minutes: 10, small: 'List 2 things it must have' },
          ],
        },
        {
          key: 'ri-choose-model', title: 'Pick a model',
          doneWhen: 'One dream model is chosen, with a second choice.',
          tasks: [
            { key: 'ri-choose-model-find', title: 'Find 3 models that fit your list', how: ['Look with a parent, in a newspaper or on a known site.', 'Only look. Do not fill in any form.', 'Write the name and price of each.'], minutes: 15, small: 'Find 1 model that fits', count: 3 },
            { key: 'ri-choose-model-table', title: 'Compare the 3 models in a table', how: ['Make rows for price, size, safety and repair.', 'Fill what you know. Put a ? for the rest.', 'Give each row a winner.'], minutes: 15, small: 'Compare 2 models by price only' },
            { key: 'ri-choose-model-size', title: 'Learn which size is right for you', how: ['For a cycle, ask an adult to help you check the seat height.', 'Your toes should reach the ground when you sit.', 'For a car or motorbike, compare the sizes on paper.'], minutes: 10, small: 'Write what "right size" means for your ride' },
            { key: 'ri-choose-model-pick', title: 'Choose your dream model and draw it', how: ['Pick the one with the most must haves.', 'Draw it in your colours.', 'Write a second choice below, in case the price goes up.'], minutes: 15, small: 'Write the name of your dream model' },
          ],
        },
      ],
    },
    {
      key: 'ri-cost', title: 'Learn the real cost',
      parts: [
        {
          key: 'ri-cost-price', title: 'Find the full price',
          doneWhen: 'You know the full price, with every extra added.',
          tasks: [
            { key: 'ri-cost-price-shop', title: 'Visit or call a shop with a parent and ask the price', how: ['Let your parent do the talking, or stand next to you.', 'Ask what is included.', 'Write the price and the date.'], minutes: 30, small: 'Write 3 questions to ask at the shop' },
            { key: 'ri-cost-price-extras', title: 'List everything you must buy with it', how: ['For a cycle: helmet, lock, lights and bell.', 'For a motorbike or car: papers, insurance and a helmet or child seat.', 'Ask a parent to check your list.'], minutes: 10, small: 'List 3 extras you must have' },
            { key: 'ri-cost-price-total', title: 'Add up the full price with a parent', how: ['Write the ride first, then each extra.', 'Add them all.', 'Circle the total. This is your real target.'], minutes: 10, small: 'Add the ride and the helmet only' },
            { key: 'ri-cost-price-used', title: 'Compare a new one and a used one with a parent', how: ['Ask a parent or relative who has bought a used one.', 'Write 2 good points and 2 risks of each.', 'Decide which fits you.'], minutes: 15, small: 'Write 1 good point of a used one' },
          ],
        },
        {
          key: 'ri-cost-keep', title: 'Know the cost of keeping it',
          doneWhen: 'You know what your ride costs in one month and one year.',
          tasks: [
            { key: 'ri-cost-keep-month', title: 'List 5 costs that come after you buy it', how: ['Think of air, repairs, parking, fuel and cleaning.', 'Ask a parent which ones they pay.', 'Mark each: every month or once a year.'], minutes: 10, small: 'List 2 costs that come later' },
            { key: 'ri-cost-keep-ask', title: 'Ask a relative or parent what repairs cost them last year', how: ['Ask what broke and why.', 'Ask what they do to avoid it.', 'Write the amounts.'], minutes: 10, small: 'Ask someone at home about 1 repair' },
            { key: 'ri-cost-keep-year', title: 'Work out the cost for one year', how: ['Multiply the monthly costs by 12.', 'Add the once-a-year costs.', 'Write the total next to the price.'], minutes: 10, small: 'Work out the cost for one month' },
            { key: 'ri-cost-keep-save', title: 'Find 3 ways to make it cheaper', how: ['Try a sale season, a used one or simple care at home.', 'Ask a parent which ones are real savings.', 'Write how much each could save.'], minutes: 10, small: 'Find 1 way to make it cheaper', count: 3 },
          ],
        },
      ],
    },
    {
      key: 'ri-fund', title: 'Build your ride fund',
      parts: [
        {
          key: 'ri-fund-open', title: 'Open your fund',
          doneWhen: 'Your fund has a safe place, a first target and its first money.',
          tasks: [
            { key: 'ri-fund-open-place', title: 'Choose a safe place for your fund with a parent', how: ['Use a box, a jar or a bank account a parent opens with you.', 'Agree who can take money out.', 'Write that rule down.'], minutes: 10, small: 'Find a jar or box for your fund' },
            { key: 'ri-fund-open-target', title: 'Split the total into 5 smaller targets', how: ['Divide the total by 5.', 'Start with the helmet as your first target.', 'Write each target on its own line.'], minutes: 10, small: 'Write only your first target' },
            { key: 'ri-fund-open-first', title: 'Put the first money in your fund', how: ['Use pocket money or gift money.', 'Any amount is fine, even ₹10.', 'Write the date and amount.'], minutes: 5, small: 'Put 1 coin in the fund' },
            { key: 'ri-fund-open-chart', title: 'Draw a road chart to show your savings', how: ['Draw a road with 20 boxes.', 'Each box is one part of the total.', 'Colour a box each time you reach it.'], minutes: 15, small: 'Draw the road and the first 5 boxes' },
          ],
        },
        {
          key: 'ri-fund-grow', title: 'Help it grow',
          doneWhen: 'You have saved for 4 weeks and reached your first target.',
          tasks: [
            { key: 'ri-fund-grow-rule', title: 'Set a weekly saving rule with a parent', how: ['Look at what you get in a month.', 'Pick a small amount you can keep up.', 'Choose a fixed day to put it in.'], minutes: 10, small: 'Choose your saving day' },
            { key: 'ri-fund-grow-stop', title: 'List 3 things you can buy less often', how: ['Think of snacks, game items or stickers.', 'Pick one to stop for 2 weeks.', 'Ask a parent to help you move that money to the fund.'], minutes: 5, small: 'Pick 1 thing to buy less often', count: 3 },
            { key: 'ri-fund-grow-earn', title: 'Ask a parent how you could earn a little at home', how: ['Offer extra jobs, or sell old books and toys with a parent.', 'Agree on the job and the amount first.', 'Do the first job well.'], minutes: 15, small: 'Write 2 extra jobs you could do at home' },
            { key: 'ri-fund-grow-check', title: 'Check your fund after 4 weeks', how: ['Count it with a parent.', 'Colour your road chart.', 'If it is slow, make the target date later. That is fine.'], minutes: 10, small: 'Count what is in the fund' },
          ],
        },
      ],
    },
    {
      key: 'ri-road', title: 'Be safe on the road',
      parts: [
        {
          key: 'ri-road-signs', title: 'Learn signs and rules',
          doneWhen: 'You know 15 signs and the main rules by heart.',
          tasks: [
            { key: 'ri-road-signs-shapes', title: 'Learn what the sign shapes mean', how: ['A red triangle warns you.', 'A red circle tells you what is not allowed or a limit.', 'A blue circle tells you what you must do.'], minutes: 10, small: 'Learn what a red triangle means' },
            { key: 'ri-road-signs-cards', title: 'Make cards for 15 road signs', how: ['Find them in a school book, or search with a parent.', 'Draw the sign on the front.', 'Write the meaning on the back.'], minutes: 30, small: 'Make 3 sign cards', count: 15 },
            { key: 'ri-road-signs-test', title: 'Test yourself on your sign cards', how: ['Say the meaning before you turn the card.', 'Make a pile of the hard ones.', 'Do the hard pile again.'], minutes: 10, small: 'Test yourself on 5 cards' },
            { key: 'ri-road-signs-spot', title: 'Find 5 signs on the road with a family member', how: ['Look while you walk or sit as a passenger.', 'Say what each one means.', 'Write the ones you did not know.'], minutes: 15, small: 'Find 1 sign near your home with an adult', count: 5 },
          ],
        },
        {
          key: 'ri-road-safe', title: 'Learn to stay safe',
          doneWhen: 'You can fit a helmet and name the biggest dangers.',
          tasks: [
            { key: 'ri-road-safe-helmet', title: 'Learn how a helmet should fit', how: ['It sits flat, about 2 fingers above your eyebrows.', 'Only 1 or 2 fingers fit under the strap.', 'Look for the ISI mark on a motorbike helmet.'], minutes: 10, small: 'Learn where the front edge should sit' },
            { key: 'ri-road-safe-danger', title: 'List 6 dangers on the roads near you', how: ['Think of potholes, blind turns, dogs, rain and parked cars.', 'Write what to do for each.', 'Ask a parent to add one.'], minutes: 10, small: 'List 2 dangers and what to do' },
            { key: 'ri-road-safe-lights', title: 'Learn how to be seen in the dark', how: ['Learn which light goes in front and which at the back. White is front, red is back.', 'Choose bright clothes.', 'Agree with a parent when you must be home.'], minutes: 10, small: 'Find 1 bright thing you can wear' },
            { key: 'ri-road-safe-promise', title: 'Write your own 5 safety rules and show them to a parent', how: ['Start with: helmet every time, no phone, keep left.', 'Add 2 of your own.', 'Sign it and put it up.'], minutes: 10, small: 'Write 2 safety rules you will always keep' },
          ],
        },
      ],
    },
    {
      key: 'ri-care', title: 'Learn to care for a ride',
      parts: [
        {
          key: 'ri-care-check', title: 'Learn the quick check',
          doneWhen: 'You can check tyres, brakes, chain and bell in 5 minutes.',
          tasks: [
            { key: 'ri-care-check-parts', title: 'Learn the names of 8 parts of a cycle', how: ['Use a real cycle or a picture.', 'Point and say: tyre, rim, brake, chain, pedal.', 'Draw it and write the names.'], minutes: 15, small: 'Learn 3 parts' },
            { key: 'ri-care-check-tyres', title: "Check the tyres of a cycle at home or a friend's cycle", how: ['Ask the owner first.', 'Press the tyre with your thumb. It should feel hard.', 'Look for cuts, nails and worn parts.'], minutes: 10, small: 'Watch an adult check a tyre' },
            { key: 'ri-care-check-brakes', title: 'Check the brakes while the cycle stands still', how: ['Ask the owner first.', 'Press each brake and push the cycle. The wheel must stop.', 'Weak brake? Do not ride. Tell an adult.'], minutes: 10, small: 'Learn what a good brake feels like from an adult' },
            { key: 'ri-care-check-list', title: 'Write a 5 point check list to use before every ride', how: ['Write air, brakes, chain, bell and lights.', 'Add a small box next to each.', 'Tie or tape it where the cycle stands.'], minutes: 10, small: 'Write the first 3 checks' },
          ],
        },
        {
          key: 'ri-care-look', title: 'Learn simple care',
          doneWhen: 'You have cleaned a cycle and helped with 2 care jobs.',
          tasks: [
            { key: 'ri-care-look-clean', title: 'Clean a cycle from top to bottom', how: ['Ask the owner first. No cycle at home? Ask family or a friend.', 'Use a damp cloth, then a dry one.', 'Keep your fingers away from the chain and wheels.'], minutes: 20, small: 'Clean only the seat and handle' },
            { key: 'ri-care-look-air', title: 'Learn to fill air with an adult', how: ['Read the right pressure on the side of the tyre.', 'Fit the pump straight.', 'Check the tyre again after.'], minutes: 15, small: 'Find the pressure number on a tyre' },
            { key: 'ri-care-look-chain', title: 'Help an adult oil a cycle chain', how: ['Clean the chain with an old cloth.', 'Put on a little oil and let the adult turn the pedal.', 'Clean off the extra oil.'], minutes: 20, small: 'Look at a chain and see if it is dry' },
            { key: 'ri-care-look-mechanic', title: 'Watch a mechanic repair a ride, with a parent', how: ['Go with a parent when something needs repair.', 'Ask what broke and how to avoid it.', 'Write 2 things you learned.'], minutes: 20, small: 'Write 2 questions for a mechanic' },
          ],
        },
      ],
    },
    {
      key: 'ri-skill', title: 'Build your skills',
      parts: [
        {
          key: 'ri-skill-ride', title: 'Practise on a cycle',
          doneWhen: 'You can start, stop, turn and signal on a cycle in a safe place.',
          tasks: [
            { key: 'ri-skill-ride-place', title: 'Find a safe place to practise with a parent', how: ['Choose a park or closed ground with no cars.', 'Agree on a time and who will watch.', 'No cycle? Ask family or a friend if you may use theirs.'], minutes: 10, small: 'Ask a parent where you could practise' },
            { key: 'ri-skill-ride-stop', title: 'Practise starting and stopping 10 times on a cycle', how: ['Wear a helmet and have an adult near.', 'Press both brakes gently.', 'Put a foot down only when you have stopped.'], minutes: 15, small: 'Practise 3 stops', count: 10 },
            { key: 'ri-skill-ride-line', title: 'Practise slow, straight riding and wide turns', how: ['Follow a line on the ground, with an adult near.', 'Look ahead, not at your wheel.', 'Go around 2 bottles in a wide 8.'], minutes: 20, small: 'Practise 1 straight line' },
            { key: 'ri-skill-ride-signal', title: 'Practise hand signals for left and right', how: ['First do it standing on the ground.', 'Look behind, put your arm out, then turn.', 'Then try it on a cycle, in your safe place.'], minutes: 15, small: 'Practise the 2 signals in front of a mirror' },
          ],
        },
        {
          key: 'ri-skill-ready', title: 'Get ready to own it',
          doneWhen: "You have a date, a full plan and a parent's yes, for now or for later.",
          tasks: [
            { key: 'ri-skill-ready-law', title: 'Learn the age and licence rules with a parent', how: ['Look at the government transport site together, or ask at home.', 'Write what age your ride needs.', 'Until then, be a good passenger and cycle rider.'], minutes: 15, small: 'Ask a parent what age your ride needs' },
            { key: 'ri-skill-ready-plan', title: 'Show your full plan to a parent', how: ['Show the model, the total, the fund and your safety rules.', 'Ask: "What is missing?"', 'Write what they say.'], minutes: 15, small: 'Show 1 page of your plan to a parent' },
            { key: 'ri-skill-ready-date', title: 'Set a target date with a parent', how: ['Work out how many weeks are left at your saving speed.', 'For a car or motorbike, choose a date after you get a licence.', 'Write it on your road chart.'], minutes: 10, small: 'Work out how many weeks are left' },
            { key: 'ri-skill-ready-home', title: 'Prepare a place for your ride at home', how: ['Ask where it can stand, dry and locked.', 'Clear that place.', 'Keep your check list and helmet near it.'], minutes: 20, small: 'Choose the place where it will stand' },
          ],
        },
      ],
    },
  ],
  rhythm: [
    { key: 'ri-rhythm-save', title: "Add this week's money to your ride fund", how: ['Put in your fixed amount.', 'Write the date and new total.', 'Colour a box if you reached it.'], minutes: 5, small: 'Add 1 coin and write the total' },
    { key: 'ri-rhythm-ride', title: 'Practise on a cycle for 15 minutes in your safe place', how: ['Wear a helmet and tell an adult.', 'Do 5 stops and 5 turns.', 'End with one thing you find hard.'], minutes: 20, small: 'Practise the hand signals standing still' },
    { key: 'ri-rhythm-check', title: 'Do the 5 point check on a cycle', how: ['Use your list: air, brakes, chain, bell, lights.', 'Tick what is fine.', 'Tell an adult about anything weak.'], minutes: 5, small: 'Check only the tyres and brakes' },
    { key: 'ri-rhythm-clean', title: 'Clean the dust off a ride at home', how: ['Ask the owner first.', 'Use a dry cloth, then a damp one.', 'Look for loose or rusty parts.'], minutes: 15, small: 'Clean only the lights' },
    { key: 'ri-rhythm-signs', title: 'Learn 3 new road signs', how: ['Find them in a book or with a parent.', 'Make a card for each.', 'Test your old cards too.'], minutes: 10, small: 'Learn 1 new road sign', count: 3 },
    { key: 'ri-rhythm-price', title: 'Check the price of your dream model with a parent', how: ['Look at the same place as last time.', 'Write the price and date.', 'Change your target if it moved.'], minutes: 10, small: 'Read your price notes and star the best one' },
    { key: 'ri-rhythm-watch', title: 'Watch the road as a passenger and find 3 good habits', how: ['Look at how careful riders and drivers behave.', 'Write what they did.', 'Pick one to copy on a cycle.'], minutes: 10, small: 'Write 1 good road habit you have seen', count: 3 },
    { key: 'ri-rhythm-learn', title: 'Learn how 1 part of your dream ride works', how: ['Pick the brakes, gears or engine.', 'Read, or watch a video with an adult.', 'Draw it in 4 steps.'], minutes: 15, small: 'Learn what 1 part is for' },
    { key: 'ri-rhythm-teach', title: 'Teach 1 road rule to someone at home', how: ['Pick a rule from your cards.', 'Show the sign and say why it matters.', 'Ask them to repeat it.'], minutes: 5, small: 'Tell someone at home what 1 sign means' },
  ],
};
