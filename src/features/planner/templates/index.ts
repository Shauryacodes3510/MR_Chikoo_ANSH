import type { GoalType, PlannerTemplate } from '../plannerTypes';
import { career } from './career';
import { content } from './content';
import { custom } from './custom';
import { family } from './family';
import { fitness } from './fitness';
import { give } from './give';
import { home } from './home';
import { money } from './money';
import { ride } from './ride';
import { stage } from './stage';
import { startup } from './startup';
import { studies } from './studies';
import { travel } from './travel';

export const TEMPLATES: Record<GoalType, PlannerTemplate> = { startup, studies, content, fitness, money, career, travel, stage, home, family, give, ride, custom };
