import {
  BookOpen, Briefcase, Dumbbell, HandHeart, Home, Mic, PiggyBank, Plane, Rocket, Store, Users, Video, Bike, type LucideIcon,
} from 'lucide-react';
import type { GoalType } from '../plannerTypes';

/**
 * Name, icon, ready titles and colours of each dream. The words are English keys: translate with t().
 * colors: a gradient (white text is readable on both ends) and the dark edge under it.
 */
export const DREAMS: Record<GoalType, { name: string; icon: LucideIcon; colors: [string, string, string]; titles: string[] }> = {
  startup: { name: 'Startup', icon: Store, colors: ['#BE185D', '#DB2777', '#831843'], titles: ['I want to start a startup', 'Start my own small business', 'Turn my idea into a real product', 'Make my first sale', 'Sell things I make myself'] },
  studies: { name: 'Studies', icon: BookOpen, colors: ['#1D4ED8', '#2563EB', '#1E3A8A'], titles: ['I want to do better in my studies', 'Get ready for my exams', 'Finally understand maths', 'Read 12 books this year', 'Speak English with confidence'] },
  content: { name: 'Content creation', icon: Video, colors: ['#0F766E', '#0E7C74', '#134E4A'], titles: ['I want to make great videos', 'Start my own channel', 'Tell stories people love', 'Learn video editing', 'Make my first short film'] },
  fitness: { name: 'Fitness', icon: Dumbbell, colors: ['#C2410C', '#B93A0A', '#7C2D12'], titles: ['I want to get fit and strong', 'Learn a new sport', 'Move every day', 'Play for my school team', 'Fix my sleep'] },
  money: { name: 'Saving money', icon: PiggyBank, colors: ['#166534', '#15803D', '#14532D'], titles: ['I want to save money', 'Save for something I really want', 'Learn to handle my money', 'Buy my own laptop', 'Save a little every week'] },
  career: { name: 'Dream job', icon: Briefcase, colors: ['#A21CAF', '#86198F', '#701A75'], titles: ['Find my dream job', 'Become a pilot', 'Become a doctor', 'Become a game designer', 'Work in space science'] },
  travel: { name: 'Travel', icon: Plane, colors: ['#0369A1', '#075985', '#0C4A6E'], titles: ['See new places', 'See the Himalayas with my family', 'See the sea', 'Plan a family trip', 'Explore my own city'] },
  stage: { name: 'On stage', icon: Mic, colors: ['#6D28D9', '#7C3AED', '#4C1D95'], titles: ['Speak on a big stage', 'Sing in front of people', 'Act in a play', 'Stop being scared of speaking', 'Dance at the school event'] },
  home: { name: 'My home', icon: Home, colors: ['#B45309', '#92400E', '#78350F'], titles: ['Make my room beautiful', 'A tidy home we all love', 'Learn to cook 5 dishes', 'Make my own study corner', 'Grow plants at home'] },
  family: { name: 'My people', icon: Users, colors: ['#0E7490', '#155E75', '#164E63'], titles: ['More time with my family', 'Be a better friend', 'Make a family photo album', 'Learn my family stories', 'Be there for my grandparents'] },
  give: { name: 'Helping others', icon: HandHeart, colors: ['#B91C1C', '#DC2626', '#7F1D1D'], titles: ['Help others', 'Help animals near me', 'Make my street cleaner', 'Teach younger children', 'Plant 20 trees'] },
  ride: { name: 'Cycle, bike or car', icon: Bike, colors: ['#4338CA', '#4F46E5', '#312E81'], titles: ['Get my own cycle', 'My first bike', 'Our family car', 'Learn to ride really well', 'Save for my dream bike'] },
  custom: { name: 'My own dream', icon: Rocket, colors: ['#7A28D3', '#8B35E8', '#5B1BA0'], titles: ['Learn to play the guitar', 'Write my own book', 'Build my own game', 'Become great at chess', 'Learn to draw anything', 'Learn a new language'] },
};
