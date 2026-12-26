import {
  BookOpen, Briefcase, Dumbbell, HandHeart, Home, Mic, PiggyBank, Plane, Rocket, Store, Users, Video, Bike, type LucideIcon,
} from 'lucide-react';
import type { GoalType } from '../plannerTypes';

/**
 * Name, icon, ready titles and colours of each dream. The words are English keys: translate with t().
 * colors: a gradient (white text is readable on both ends) and the dark edge under it.
 */
export const DREAMS: Record<GoalType, { name: string; icon: LucideIcon; colors: [string, string, string]; titles: string[] }> = {
  startup: { name: 'Startup', icon: Store, colors: ['#BE185D', '#DB2777', '#831843'], titles: ['I want to start a startup', 'Build an app that solves a real problem', 'Sell things I make myself', 'Open my own online shop', 'Start a small food business from home', 'Get my first 10 customers'] },
  studies: { name: 'Studies', icon: BookOpen, colors: ['#1D4ED8', '#2563EB', '#1E3A8A'], titles: ['I want to do better in my studies', 'Finally understand maths', 'Speak English with confidence', 'Read 12 books this year', 'Come in the top 5 of my class', 'Finish my syllabus a month before exams'] },
  content: { name: 'Content creation', icon: Video, colors: ['#0F766E', '#0E7C74', '#134E4A'], titles: ['I want to make great videos', 'Start my own channel', 'Make one good video every week', 'Learn video editing', 'Make my first short film', 'Start a podcast with my friends'] },
  fitness: { name: 'Fitness', icon: Dumbbell, colors: ['#C2410C', '#B93A0A', '#7C2D12'], titles: ['I want to get fit and strong', 'Run 5 km without stopping', 'Do 20 push-ups in a row', 'Play for my school team', 'Learn to swim', 'Do yoga every morning'] },
  money: { name: 'Saving money', icon: PiggyBank, colors: ['#166534', '#15803D', '#14532D'], titles: ['I want to save money', 'Save ₹5,000 this year', 'Buy my own laptop', 'Save half of my pocket money', 'Know where all my money goes', 'Buy a gift for my parents with my savings'] },
  career: { name: 'Dream job', icon: Briefcase, colors: ['#A21CAF', '#86198F', '#701A75'], titles: ['Find my dream job', 'Become a doctor', 'Become a pilot', 'Become a software engineer', 'Become a scientist at ISRO', 'Become a game designer'] },
  travel: { name: 'Travel', icon: Plane, colors: ['#0369A1', '#075985', '#0C4A6E'], titles: ['See new places', 'See the Himalayas with my family', 'See the sea for the first time', 'Take my parents to the Taj Mahal', 'Go on a long train trip with my family', 'See 5 famous places in my city'] },
  stage: { name: 'On stage', icon: Mic, colors: ['#6D28D9', '#7C3AED', '#4C1D95'], titles: ['Speak on a big stage', 'Sing in front of my whole school', 'Act in a play', 'Dance at the school event', 'Win a debate competition', 'Do a 5-minute comedy act'] },
  home: { name: 'My home', icon: Home, colors: ['#B45309', '#92400E', '#78350F'], titles: ['Make my room beautiful', 'Learn to cook 5 dishes', 'Make my own study corner', 'Grow 10 plants at home', 'Keep my room tidy for 30 days', 'Learn to fix small things at home'] },
  family: { name: 'My people', icon: Users, colors: ['#0E7490', '#155E75', '#164E63'], titles: ['More time with my family', 'Eat dinner together without phones', 'Call my grandparents every week', 'Make a family photo album', 'Write down my family stories', 'Make more time for my best friends'] },
  give: { name: 'Helping others', icon: HandHeart, colors: ['#B91C1C', '#DC2626', '#7F1D1D'], titles: ['Help others', 'Help animals near me', 'Teach a younger child to read', 'Plant 20 trees', 'Clean up my street with friends', 'Collect books for children who need them'] },
  ride: { name: 'Cycle, bike or car', icon: Bike, colors: ['#4338CA', '#4F46E5', '#312E81'], titles: ['Get my own cycle', 'Get a cycle with gears', 'Save for my dream bike', 'Get an electric scooter for my family', 'Buy our first family car'] },
  custom: { name: 'My own dream', icon: Rocket, colors: ['#7A28D3', '#8B35E8', '#5B1BA0'], titles: ['Play a full song on the guitar', 'Write my own book', 'Build my own game', 'Win a chess tournament', 'Fill a whole sketchbook with my drawings', 'Learn a new language'] },
};
