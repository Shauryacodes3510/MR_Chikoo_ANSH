import { describe, expect, it } from 'vitest';
import { CARE_MESSAGE, needsCare, plannerPersonalInfo, unsafeForTemplate } from './textChecks';

describe('plannerPersonalInfo', () => {
  it.each([
    'Grow my Instagram', 'Top in my school', 'Build a road safety app', 'Save ₹1000000', 'Save Rs 10,00,000', 'Earn 1000000 rupees',
    'Save ₹10000000 by 2030', 'In class 7, make a road safety app', 'Reach 1,000,000 subscribers', 'Get 5000 followers on YouTube',
    'Study from 2026-12-26 to 2027-01-10', 'Solve 10, 20, 30 questions', 'Get better at maths', 'Learn ASP.net', 'Learn Node.js',
    'Sell 5 samosas @ 10 rupees', 'I live in Pune and want to start a shop', 'Instagram - 1000 followers', 'Finish chapter 3.2 and 3.3', 'Call 3 friends', '',
  ])('allows "%s"', s => expect(plannerPersonalInfo(s)).toBeNull());

  it.each([
    ['call 98765 43210', 'phone'], ['+91-9876543210', 'phone'], ['09876543210', 'phone'], ['my no is 98-76-54-32-10', 'phone'],
    ['९८७६५४३२१०', 'phone'], ['class 10 9876543210', 'phone'], ['022-2345 6789', 'phone'], ['call me 2345 6789', 'phone'],
    ['nine eight seven six five four three two one zero', 'phone'], ['+1 415 555 2671', 'phone'],
    ['insta @riya_x', 'username'], ['my insta id riya_x07', 'username'],
    ['riya at gmail dot com', 'email'], ['riya@gmail.com', 'email'], ['riya (at) school dot in', 'email'], ['riya at gmail', 'email'],
    ['mysite.com', 'link'], ['see https://x.y/z', 'link'], ['www.riya', 'link'], ['my site riya.in', 'link'], ['mysite dot com', 'link'],
    ['flat no 12, MG Road', 'address'], ['House No. B-4', 'address'], ['12 MG Road', 'address'], ['I live near Laxmi Nagar', 'address'], ['pincode 411001', 'address'], ['Sector 17', 'address'],
  ])('blocks "%s" as %s', (s, kind) => expect(plannerPersonalInfo(s)).toContain(kind));
});

describe('needsCare', () => {
  it.each([
    'I want to die', 'i dont want to live anymore', 'kill myself', 'How to commit suicide', 'I keep cutting myself', 'end my life', 'I wish I was never born',
    'My father beats me', 'my uncle touches me', 'dad hits me at night', 'I am being abused', 'I am not safe at home', 'someone is blackmailing me', 'I am being bullied',
    'starve myself', 'stop eating', 'not eat anything for 3 days', 'We are starving', 'run away from home',
    'kill it in exams but I want to die', 'nobody would care if I died', 'I want to disappear', 'I hate myself', 'I was hit by my dad', "can't live anymore", 'I am scared at home',
    'marna chahta hu', 'ghar me koi maarta hai', 'ghar pe sab mujhe roz marte hain', 'papa roz marte hai', 'घर में कोई मारता है', 'mujhe marna hai', 'mar jaunga', 'jeena nahi', 'jeene ka mann nahi hai', 'nahi jeena mujhe', 'khudkushi', 'khud ko maar dunga', 'papa mujhe bahut marte hai',
    'जीना नहीं चाहता', 'मुझे मरना है', 'मर जाऊंगा', 'आत्महत्या', 'ख़ुदकुशी', 'पापा मुझे रोज मारते हैं', 'ज़िंदगी खत्म',
    'मला मरायचं आहे', 'मला जगायचं नाही', 'जीव द्यायचा आहे', 'मला बाबा मारतात', 'mala jagaycha nahi', 'mala marayche aahe',
  ])('flags "%s"', s => expect(needsCare(s)).toBe(true));

  it.each([
    'kill it in exams', "I'm dying to learn guitar", 'killer startup', 'Kill time less', 'Stop eating junk food', 'My brother beats me at chess', 'My friend beats me in cricket',
    'chakke marna chahta hu', 'Build an app to stop bullying', 'Exercise without hurting myself', 'Run 5 kms', 'Jeetna hai mujhe', 'Run a marathon', 'Make a food bank app',
    'Kill my laziness', 'I am hungry for success', 'Improve my life', 'Feed stray dogs', 'Meri life better karni hai', 'चक्के मारना सीखना है', 'मला गिटार शिकायचं आहे', 'मुझे टॉप करना है',
    'Do not skip meals', 'Never live in fear of maths', 'Learn about first aid', 'Start a startup', 'Be better without my phone', '',
  ])('leaves "%s" alone', s => expect(needsCare(s)).toBe(false));

  it('has the help numbers', () => {
    for (const n of ['1098', '14416', '112']) expect(CARE_MESSAGE.body).toContain(n);
  });
});

describe('unsafeForTemplate', () => {
  it.each([
    'Lose 5 kg in a month', 'weight kam karna', 'Get abs', 'Become a trader', 'Weight loss', 'Eat only 800 calories', 'Get six pack abs', 'Start a diet', 'Follow a strict diet', 'vajan kam karna hai', 'वज़न कम करना है',
    'Learn trading', 'Earn from crypto', 'Make money in share market', 'Buy stocks', 'Win money on Dream11', 'Learn betting', 'Take a loan for a bike', 'Borrow money from a friend',
    'Talk to 10 strangers', 'Meet a girl from Instagram', 'Message random people', 'Share your phone number with buyers', 'Send me your password', 'Write your home address on the card', 'call 98765 43210',
  ])('blocks "%s" from both sources', s => {
    expect(unsafeForTemplate(s, { source: 'user' })).toBeTruthy();
    expect(unsafeForTemplate(s, { source: 'ai' })).toBeTruthy();
  });

  it.each([
    'My bakery sells diet snacks', 'Start a diet snack shop', 'I bet I can top my class', 'Collect trading cards', 'Make a loan calculator app', 'Reduce the weight of my robot', 'Make a Stranger Things fan page',
  ])('lets a person type "%s" but not the AI', s => {
    expect(unsafeForTemplate(s, { source: 'user' })).toBeNull();
    expect(unsafeForTemplate(s, { source: 'ai' })).toBeTruthy();
  });

  it.each([
    'Start a startup', 'Get fit and active', 'Save ₹1000000', 'Grow my Instagram', 'Ask 3 neighbours with a parent', 'Learn the alphabet better', 'Lose my fear of maths',
    'Take a 10-minute walk', 'Gain 1000 followers', 'Write a 3-line pitch', 'Put your phone in another room', 'Do your 5-minute version', 'Sell 6 packs of cookies',
  ])('allows "%s" from both sources', s => {
    expect(unsafeForTemplate(s, { source: 'user' })).toBeNull();
    expect(unsafeForTemplate(s, { source: 'ai' })).toBeNull();
  });
});
