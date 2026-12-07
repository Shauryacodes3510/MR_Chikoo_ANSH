/**
 * AI Copilot (read-everything layer): one catalog of EVERY screen type in the app.
 *
 * Why: Ask / Audit must be able to READ any screen (A to Z) and always know
 *  - what type it is (`type` + a human `typeLabel`),
 *  - whether it is a story/reading screen or a question screen (`kind`).
 * Reading is separate from editing: `editable` still comes from the handler registry.
 *
 * Pure, no side effects. Safe on client and server.
 */
import { STORY_CHALLENGE_TYPES } from '../curriculumTypes';

export type ScreenKind = 'reading' | 'question' | 'unknown';

/** Human names. Keep in sync with `ChallengeType` in curriculumTypes.ts (a test enforces this). */
export const SCREEN_TYPE_LABELS: Readonly<Record<string, string>> = {
  // Story / reading screens
  content_screen: 'Content screen (concept)',
  visual_lesson_screen: 'Visual lesson screen (story)',
  concept_screen: 'Concept screen',
  story_scene: 'Story scene',
  hero_scene: 'Hero scene',
  dialogue_strip_scene: 'Dialogue strip scene',
  cinematic_scene: 'Cinematic scene',
  story_intro: 'Story intro',
  story_outro: 'Story outro',
  celebration_scene: 'Celebration scene',
  meme_screen: 'Meme screen',
  gif_explainer: 'GIF explainer',
  comic_story: 'Comic story',
  fun_fact: 'Fun fact',
  visual_analogy: 'Visual analogy',
  image_explainer: 'Image explainer',
  ai_around_you: 'AI around you',
  before_after_story: 'Before / after story',
  student_story: 'Student story',
  interactive_reveal: 'Interactive reveal',
  why_should_i_care: 'Why should I care',
  // Question / interactive screens
  tap_right_answer: 'Tap the right answer (MCQ)',
  fill_in_blank: 'Fill in the blank',
  spot_the_ai: 'Spot the AI',
  analogy_card: 'Analogy card',
  drag_and_drop: 'Drag and drop (buckets)',
  match_pairs: 'Match pairs',
  sort_sequence: 'Sort the sequence',
  build_concept: 'Build the concept (sentence)',
  before_after_exp: 'Before / after experiment',
  mystery_concept: 'Mystery concept',
  step_debugger: 'Step debugger',
  link_builder: 'Link builder',
  scenario_quest: 'Scenario quest',
  rapid_fire: 'Rapid fire',
  argument_builder: 'Argument builder',
  open_response: 'Open response',
  image_reveal: 'Image reveal (MCQ)',
  ai_vs_human: 'AI vs human',
  tap_correct_area: 'Tap the correct area',
  memory_flip_cards: 'Memory flip cards',
  emoji_concepts: 'Emoji concepts',
  achievement_discovery: 'Achievement discovery',
  ai_tool_picker: 'AI tool picker',
  prompt_battle: 'Prompt battle',
  before_after_ai: 'Before / after AI',
  ai_for_school: 'AI for school',
  tool_match: 'Tool match',
  result_ranker: 'Result ranker',
  prompt_fixer: 'Prompt fixer',
  ai_myth_fact: 'AI myth or fact',
  student_mission: 'Student mission',
  daily_life_ai: 'Daily life AI',
  ai_prediction: 'AI prediction',
  which_output_better: 'Which output is better',
  ai_assistant_builder: 'AI assistant builder',
  hidden_ai: 'Hidden AI',
  myth_buster: 'Myth buster',
  mcq: 'Multiple choice (legacy)',
  fill_blank: 'Fill in the blank (legacy)',
  true_false: 'True / false (legacy)',
  matching: 'Matching (legacy)',
  drag_drop: 'Drag and drop (legacy)',
  image_quiz: 'Image quiz (legacy)',
  challenge: 'Challenge (legacy)',
  practice: 'Practice (legacy)',
  sentence_builder: 'Sentence builder (legacy)',
  c1_multiple_choice: 'Multiple choice (C1)',
  c2_fill_in_blank: 'Fill in the blank (C2)',
  c3_sentence_builder: 'Sentence builder (C3)',
  c4_concept_matcher: 'Concept matcher (C4)',
  c5_bucket_sort: 'Bucket sort (C5)',
  c6_timeline_sort: 'Timeline sort (C6)',
  c6_tap_correct_object: 'Tap the correct object (C6 alias)',
  c7_sequence_builder: 'Sequence builder (C7)',
  c7_sentence_builder: 'Sentence builder (C7 alias)',
  c8_tap_correct_object: 'Tap the correct object (C8)',
  c9_true_false: 'True / false (C9)',
  c10_swipe_left_right: 'Swipe left / right (C10)',
  c10_hotspot: 'Hotspot (C10 alias)',
  c11_image_classification: 'Image classification (C11)',
  c11_image_classifier: 'Image classifier (C11 alias)',
  c12_label_diagram: 'Label the diagram (C12)',
  c13_hotspot_question: 'Hotspot question (C13)',
  c14_memory_flip_cards: 'Memory flip cards (C14)',
  c15_drag_complete_diagram: 'Drag to complete the diagram (C15)',
  c15_diagram_completer: 'Diagram completer (C15 alias)',
  c16_eliminate_wrong: 'Eliminate the wrong answers (C16)',
  c16_wrong_eliminator: 'Wrong eliminator (C16 alias)',
  c17_arrange_images: 'Arrange the images (C17)',
  c18_audio_quiz: 'Audio quiz (C18)',
};

/** "spot_the_ai" -> "Spot the ai". Used for types that are not in the catalog yet. */
const prettify = (type: string): string => {
  const words = type.replace(/^c\d+_/, '').replace(/[_-]+/g, ' ').trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : 'Unknown screen';
};

export const isKnownScreenType = (type: string): boolean =>
  Object.prototype.hasOwnProperty.call(SCREEN_TYPE_LABELS, type);

export const screenKind = (type: string): ScreenKind => {
  const t = (type || '').toLowerCase().trim();
  if (STORY_CHALLENGE_TYPES.has(t)) return 'reading';
  return isKnownScreenType(t) ? 'question' : 'unknown';
};

export const screenTypeLabel = (type: string): string =>
  isKnownScreenType(type) ? SCREEN_TYPE_LABELS[type] : prettify(type || '');

/** Every type the catalog knows (used by tests to prove "A to Z" coverage). */
export const ALL_SCREEN_TYPES: readonly string[] = Object.keys(SCREEN_TYPE_LABELS);
