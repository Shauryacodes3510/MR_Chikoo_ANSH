import type { GoalType, PlannerTemplate, PlannerTemplatePart, PlannerTemplateStep, PlannerTemplateTask } from '../plannerTypes';
import { examOf, type ExamId } from '../lib/exams';

/**
 * Chapter by chapter paths for big exams. Never change a chapter id or a task key after launch.
 * Exam rules change every year, so the plan never states marks or dates: the first tasks send the person to the official notice.
 */
interface Chapter {
  id: string;
  subject: string;
  name: string;
  /** What to spend the time on. Reads after "Spend most time on". */
  focus: string;
  /** A mistake people often make here. Reads after "Watch out for this:". */
  trap: string;
  /** Learn and remember, not calculate. */
  recall?: boolean;
}
type Row = [id: string, subject: string, name: string, focus: string, trap: string, recall?: 'recall'];
interface Exam { prefix: string; short: string; where: string; blocks: { id: string; title: string; chapters: Row[] }[] }

const DATA: Record<ExamId, Exam> = {
  jee: {
    prefix: 'xj', short: 'JEE', where: 'the official NTA website',
    blocks: [
      { id: 'one', title: 'Build your Class 11 basics', chapters: [
        ['kinematics', 'Physics', 'Kinematics', 'graphs of motion and projectile motion', 'mixing up distance with displacement'],
        ['mole', 'Chemistry', 'Mole concept', 'moles, limiting reagent and molarity', 'forgetting to balance the equation first'],
        ['quadratic', 'Maths', 'Quadratic equations', 'nature of roots and sum and product of roots', 'missing the case where a is zero'],
        ['newton', 'Physics', 'Laws of motion', 'free body diagrams and friction', 'drawing friction in the wrong direction'],
        ['bonding', 'Chemistry', 'Chemical bonding', 'hybridisation, shapes and molecular orbitals', 'forgetting lone pairs when you find the shape'],
      ] },
      { id: 'two', title: 'Finish the big Class 11 chapters', chapters: [
        ['trigonometry', 'Maths', 'Trigonometry', 'identities and general solutions', 'losing solutions when you divide both sides'],
        ['energy', 'Physics', 'Work, energy and power', 'energy conservation and collisions', 'using energy conservation where friction does work'],
        ['equilibrium', 'Chemistry', 'Equilibrium', 'Kc, Kp, pH and buffers', 'putting solids into the equilibrium constant'],
        ['lines', 'Maths', 'Straight lines and circles', 'distance, slope and tangent conditions', 'forgetting vertical lines, which have no slope'],
        ['rotation', 'Physics', 'Rotational motion', 'torque, moment of inertia and rolling', 'using the moment of inertia about the wrong axis'],
      ] },
      { id: 'three', title: 'Start the Class 12 chapters', chapters: [
        ['organic', 'Chemistry', 'Organic chemistry basics', 'electron effects, stability and isomers', 'learning reactions before you know why they happen'],
        ['limits', 'Maths', 'Limits and derivatives', 'standard limits, continuity and the chain rule', 'using a rule before checking the 0/0 form'],
        ['electrostatics', 'Physics', 'Electrostatics', 'field, potential and capacitors', 'adding fields like plain numbers instead of vectors'],
        ['electrochem', 'Chemistry', 'Electrochemistry', 'cell potential and the Nernst equation', 'mixing up the anode and the cathode'],
        ['integration', 'Maths', 'Integration', 'substitution, by parts and area under a curve', 'forgetting to change the limits after substitution'],
      ] },
      { id: 'four', title: 'Finish the big Class 12 chapters', chapters: [
        ['current', 'Physics', 'Current electricity', 'Kirchhoff rules and combining resistors', 'getting the sign wrong while going round a loop'],
        ['coordination', 'Chemistry', 'Coordination compounds', 'naming, isomers and crystal field splitting', 'counting the oxidation state wrongly'],
        ['vectors', 'Maths', 'Vectors and 3D geometry', 'dot and cross product, lines in space', 'mixing up direction ratios and direction cosines'],
        ['optics', 'Physics', 'Optics', 'lenses, mirrors and interference', 'changing the sign rule in the middle of a question'],
        ['probability', 'Maths', 'Probability', 'conditional probability and Bayes theorem', 'counting the same case twice'],
      ] },
    ],
  },
  neet: {
    prefix: 'xn', short: 'NEET', where: 'the official NTA website',
    blocks: [
      { id: 'one', title: 'Build your Class 11 basics', chapters: [
        ['cell', 'Biology', 'Cell: the unit of life', 'cell parts and what each one does', 'mixing up the cells of plants, animals and bacteria', 'recall'],
        ['mole', 'Chemistry', 'Mole concept', 'moles, molarity and limiting reagent', 'forgetting to balance the equation first'],
        ['kinematics', 'Physics', 'Kinematics', 'graphs of motion and projectile motion', 'mixing up distance with displacement'],
        ['division', 'Biology', 'Cell cycle and cell division', 'the stages of mitosis and meiosis', 'mixing up what happens in each stage', 'recall'],
        ['bonding', 'Chemistry', 'Chemical bonding', 'hybridisation and shapes of molecules', 'forgetting lone pairs when you find the shape'],
      ] },
      { id: 'two', title: 'Finish the big Class 11 chapters', chapters: [
        ['newton', 'Physics', 'Laws of motion', 'free body diagrams and friction', 'drawing friction in the wrong direction'],
        ['plants', 'Biology', 'Photosynthesis and respiration', 'the main cycles and where they happen', 'learning the names without the order', 'recall'],
        ['equilibrium', 'Chemistry', 'Equilibrium', 'equilibrium constant, pH and buffers', 'putting solids into the equilibrium constant'],
        ['body', 'Biology', 'Human physiology', 'breathing, blood and nerve control', 'reading the text but skipping the diagrams', 'recall'],
        ['thermo', 'Physics', 'Thermodynamics', 'the first law and gas processes', 'getting the sign of work wrong'],
      ] },
      { id: 'three', title: 'Start the Class 12 chapters', chapters: [
        ['reproduction', 'Biology', 'Reproduction in plants and humans', 'the stages in order and the labelled diagrams', 'mixing up similar sounding names', 'recall'],
        ['organic', 'Chemistry', 'Organic chemistry basics', 'electron effects, stability and isomers', 'learning reactions before you know why they happen'],
        ['current', 'Physics', 'Current electricity', 'Kirchhoff rules and combining resistors', 'getting the sign wrong while going round a loop'],
        ['genetics', 'Biology', 'Genetics', 'crosses, linkage and pedigree charts', 'solving a cross without writing the gametes'],
        ['solutions', 'Chemistry', 'Solutions', 'concentration terms and boiling point changes', 'forgetting that salts split into ions'],
      ] },
      { id: 'four', title: 'Finish the big Class 12 chapters', chapters: [
        ['dna', 'Biology', 'Molecular basis of inheritance', 'copying DNA, making RNA and making protein', 'mixing up the direction of the strands', 'recall'],
        ['optics', 'Physics', 'Optics', 'lenses, mirrors and interference', 'changing the sign rule in the middle of a question'],
        ['biotech', 'Biology', 'Biotechnology', 'the tools, the steps and the uses', 'knowing the tool but not what it is used for', 'recall'],
        ['coordination', 'Chemistry', 'Coordination compounds', 'naming, isomers and colour', 'counting the oxidation state wrongly'],
        ['ecology', 'Biology', 'Ecology', 'populations, energy flow and food chains', 'leaving it for the last week', 'recall'],
      ] },
    ],
  },
  class10: {
    prefix: 'xt', short: 'Class 10 board', where: 'your board website',
    blocks: [
      { id: 'one', title: 'Win the first chapters', chapters: [
        ['real', 'Maths', 'Real numbers', 'prime factors, HCF and LCM', 'skipping the reasons in a proof'],
        ['reactions', 'Science', 'Chemical reactions', 'types of reactions and balancing', 'changing the formula while balancing'],
        ['nationalism', 'Social science', 'Nationalism in India', 'the movements, their years and why they began', 'writing dates without the reason', 'recall'],
        ['letter', 'English', 'Letter writing', 'the format, a clear opening and a polite ending', 'losing easy marks on the format', 'recall'],
      ] },
      { id: 'two', title: 'Get strong in the middle chapters', chapters: [
        ['quadratic', 'Maths', 'Quadratic equations', 'factorising and the formula', 'dropping the minus sign'],
        ['acids', 'Science', 'Acids, bases and salts', 'pH, indicators and common salts', 'learning names without the formulas', 'recall'],
        ['resources', 'Social science', 'Resources and development', 'types of resources and soils, with a map', 'leaving map work for the end', 'recall'],
        ['progressions', 'Maths', 'Arithmetic progressions', 'the nth term and the sum of n terms', 'counting the number of terms wrongly'],
        ['life', 'Science', 'Life processes', 'digestion, breathing and blood flow', 'drawing diagrams without labels', 'recall'],
      ] },
      { id: 'three', title: 'Beat the scary chapters', chapters: [
        ['triangles', 'Maths', 'Triangles', 'similar triangles and proofs', 'writing the letters in the wrong order'],
        ['light', 'Science', 'Light', 'ray diagrams and the lens and mirror formulas', 'forgetting the sign rule'],
        ['power', 'Social science', 'Power sharing and federalism', 'the main ideas, each with one example', 'writing long answers without points', 'recall'],
        ['trigonometry', 'Maths', 'Trigonometry', 'ratios, the value table and heights', 'choosing the wrong ratio for the angle'],
        ['electricity', 'Science', 'Electricity', "Ohm's law, series and parallel circuits", 'forgetting to write the units'],
      ] },
      { id: 'four', title: 'Finish the last chapters', chapters: [
        ['statistics', 'Maths', 'Statistics', 'mean, median and mode of grouped data', 'using the wrong class for the median'],
        ['carbon', 'Science', 'Carbon and its compounds', 'names, structures and simple reactions', 'drawing carbon with the wrong number of bonds', 'recall'],
        ['language', 'Second language', 'Grammar and writing in your second language', 'the 3 grammar topics that come every year', 'practising only in your head', 'recall'],
        ['volumes', 'Maths', 'Surface areas and volumes', 'solids made of two shapes', 'adding a face that is hidden inside'],
      ] },
    ],
  },
  class12: {
    prefix: 'xw', short: 'Class 12 board', where: 'your board website',
    blocks: [
      { id: 'one', title: 'Fix your hardest subject first', chapters: [
        ['hard-one', 'Hardest subject', 'the first chapter of your hardest subject', 'the ideas your teacher repeats in class', 'reading again and again without solving'],
        ['hard-two', 'Hardest subject', 'the longest chapter of your hardest subject', 'one small topic at a time', 'trying to finish it in one day'],
        ['hard-three', 'Hardest subject', 'the chapter you skipped in your hardest subject', 'the easy questions first', 'leaving it because it looks big'],
      ] },
      { id: 'two', title: 'Get strong in your second subject', chapters: [
        ['second-one', 'Second subject', 'the chapter with most marks in your second subject', 'the questions that come every year', 'guessing the marks instead of checking the syllabus'],
        ['second-two', 'Second subject', 'the chapter you forget most in your second subject', 'a one-page summary in your own words', 'highlighting whole pages'],
        ['second-three', 'Second subject', 'a chapter with diagrams or tables in your second subject', 'drawing them from memory', 'leaving out the labels', 'recall'],
      ] },
      { id: 'three', title: 'Make your third subject safe', chapters: [
        ['third-one', 'Third subject', 'the easiest chapter of your third subject', 'getting every mark in it', 'being careless because it is easy'],
        ['third-two', 'Third subject', 'the chapter with long answers in your third subject', 'writing answers in clear points', 'writing more without saying more', 'recall'],
        ['third-three', 'Third subject', 'the last chapter of your third subject', 'the examples given in the book', 'having no time left for it'],
      ] },
      { id: 'four', title: 'Do not lose marks in the other subjects', chapters: [
        ['english', 'English', 'English writing tasks', 'the format of each type and the word limit', 'missing the word limit', 'recall'],
        ['stories', 'English', 'English lessons and poems', 'the theme and 3 key lines of each', 'telling the whole story again', 'recall'],
        ['optional', 'Fifth subject', 'the main chapter of your fifth subject', 'the easy marks', 'opening the book only one day before', 'recall'],
      ] },
    ],
  },
  cuet: {
    prefix: 'xc', short: 'CUET', where: 'the official NTA website',
    blocks: [
      { id: 'one', title: 'Get the language basics', chapters: [
        ['reading', 'English', 'Reading passages', 'finding the main idea fast', 'answering from your own opinion'],
        ['words', 'English', 'Word meanings and opposites', '10 new words a day in sentences', 'learning lists without examples', 'recall'],
        ['order', 'English', 'Putting sentences in order', 'finding the first sentence and the link words', 'not reading the whole thing again at the end'],
      ] },
      { id: 'two', title: 'Get quick at numbers and logic', chapters: [
        ['percent', 'General test', 'Percentages and ratios', 'turning percentages into simple fractions', 'using the wrong base number'],
        ['averages', 'General test', 'Averages and simple interest', 'the short methods', 'calculating what you could estimate'],
        ['series', 'General test', 'Number and letter series', 'checking the gap between terms first', 'spending 5 minutes on one question'],
        ['puzzles', 'General test', 'Seating and family puzzles', 'drawing a small picture', 'trying to hold it all in your head'],
      ] },
      { id: 'three', title: 'Cover your main subject', chapters: [
        ['main-one', 'Main subject', 'the first chapter of your main subject', 'the exact lines of the Class 12 book', 'reading guides before the book'],
        ['main-two', 'Main subject', 'the longest chapter of your main subject', 'the headings, tables and boxes', 'skipping small text in the book'],
        ['main-three', 'Main subject', 'the chapter you like least in your main subject', 'the 5 ideas that hold it together', 'leaving it for the end'],
      ] },
      { id: 'four', title: 'Cover your second subject and the news', chapters: [
        ['other-one', 'Second subject', 'the first chapter of your second subject', 'facts that can become one-line questions', 'making notes longer than the chapter'],
        ['other-two', 'Second subject', 'the chapter with most facts in your second subject', 'quick question cards', 'reading without testing yourself', 'recall'],
        ['news', 'General test', 'Current affairs', 'the 5 biggest news stories of each week', 'reading everything and remembering nothing', 'recall'],
      ] },
    ],
  },
  olympiad: {
    prefix: 'xo', short: 'Olympiad', where: 'the official Olympiad website',
    blocks: [
      { id: 'one', title: 'Learn to think in patterns', chapters: [
        ['patterns', 'Maths', 'Number patterns', 'trying small cases first', 'guessing the rule after two terms'],
        ['divide', 'Maths', 'Factors and remainders', 'odd and even, factors and last digits', 'testing every number one by one'],
        ['logic', 'Logic', 'Logic puzzles', 'writing what must be true and what cannot be', 'assuming something the question never said'],
      ] },
      { id: 'two', title: 'Get strong in shapes and counting', chapters: [
        ['angles', 'Maths', 'Angles and triangles', 'drawing big, clean figures', 'trusting how the picture looks'],
        ['areas', 'Maths', 'Areas and clever cuts', 'splitting a shape into easy pieces', 'jumping to a formula too early'],
        ['counting', 'Maths', 'Counting without listing', 'making cases that do not overlap', 'counting the same thing twice'],
      ] },
      { id: 'three', title: 'Think like a scientist', chapters: [
        ['motion', 'Science', 'Motion and forces', 'explaining daily things with one idea', 'learning the formula without the meaning'],
        ['matter', 'Science', 'Matter and its changes', 'what stays the same and what changes', 'mixing up physical and chemical changes'],
        ['living', 'Science', 'Living things', 'why each part has its shape', 'learning names without the reason', 'recall'],
      ] },
      { id: 'four', title: 'Try harder problems', chapters: [
        ['algebra', 'Maths', 'Algebra tricks', 'writing a word problem as an equation', 'opening every bracket at once'],
        ['graphs', 'Science', 'Graphs and experiments', 'reading the axes before anything else', 'skipping the units'],
        ['mixed', 'Mixed', 'Mixed hard problems', 'staying with one problem for 15 minutes', 'opening the answer after one minute'],
      ] },
    ],
  },
  upsc: {
    prefix: 'xu', short: 'civil services', where: 'the official commission website',
    blocks: [
      { id: 'one', title: 'Build your base with school books', chapters: [
        ['rights', 'Polity', 'Fundamental rights and duties', 'what each right means, with one example', 'learning article numbers without the meaning', 'recall'],
        ['freedom', 'History', 'The freedom struggle', 'a timeline of the main movements', 'learning events out of order', 'recall'],
        ['landforms', 'Geography', 'Physical geography', 'mountains, winds and rainfall on a map', 'reading without a map open', 'recall'],
      ] },
      { id: 'two', title: 'Cover the core subjects', chapters: [
        ['parliament', 'Polity', 'Parliament and how a law is made', 'the steps a bill goes through', 'mixing up the powers of the two houses', 'recall'],
        ['economy', 'Economy', 'Basics of the economy', 'inflation, the budget and banks', 'using words you cannot explain simply', 'recall'],
        ['environment', 'Environment', 'Environment and climate', 'parks, species and climate meetings', 'making lists without a map', 'recall'],
        ['culture', 'History', 'Ancient and medieval India', 'rulers, art and buildings by period', 'trying to remember every small king', 'recall'],
      ] },
      { id: 'three', title: 'Make news and aptitude a habit', chapters: [
        ['news', 'Current affairs', 'Weekly current affairs', 'why it matters, not only what happened', 'spending two hours on one newspaper', 'recall'],
        ['passages', 'Aptitude', 'Reading passages for aptitude', 'answering only from the passage', 'using outside knowledge'],
        ['numbers', 'Aptitude', 'Basic numbers and data tables', 'percentages, averages and reading tables', 'ignoring this paper until the end'],
      ] },
      { id: 'four', title: 'Learn to write answers', chapters: [
        ['points', 'Answer writing', 'Answers of 150 words', 'a short start, 4 points and a clear end', 'starting to write without a plan', 'recall'],
        ['essay', 'Answer writing', 'Essays', 'an outline with examples from many fields', 'repeating one idea in new words', 'recall'],
        ['ethics', 'Ethics', 'Ethics and case questions', 'who is affected and what is fair', 'giving a perfect answer nobody could follow', 'recall'],
      ] },
    ],
  },
  govt: {
    prefix: 'xg', short: 'government job', where: 'the official exam website',
    blocks: [
      { id: 'one', title: 'Get quick at maths', chapters: [
        ['percent', 'Maths', 'Percentages', 'turning percentages into fractions', 'using the wrong base number'],
        ['ratio', 'Maths', 'Ratio and proportion', 'sharing an amount in parts', 'mixing up the order of the ratio'],
        ['profit', 'Maths', 'Profit, loss and discount', 'cost price, marked price and selling price', 'taking the discount on the wrong price'],
        ['speed', 'Maths', 'Time, speed and distance', 'trains, boats and average speed', 'forgetting to change the units'],
      ] },
      { id: 'two', title: 'Win the reasoning section', chapters: [
        ['series', 'Reasoning', 'Number and letter series', 'checking the gap between terms first', 'staying too long on one series'],
        ['coding', 'Reasoning', 'Coding and decoding', 'writing the alphabet with numbers', 'missing a pattern that runs backwards'],
        ['seating', 'Reasoning', 'Seating arrangement', 'starting from the fixed clue', 'forgetting which way people face'],
      ] },
      { id: 'three', title: 'Make English and general knowledge safe', chapters: [
        ['grammar', 'English', 'Spotting grammar mistakes', 'verbs, articles and prepositions', 'choosing by sound alone'],
        ['reading', 'English', 'Reading passages', 'reading the questions first', 'answering from your own opinion'],
        ['india', 'General knowledge', 'India: history, polity and geography', '20 facts a week on cards', 'reading a fat book from page one', 'recall'],
        ['science', 'General knowledge', 'Everyday science', 'simple facts from school books', 'going deeper than the exam does', 'recall'],
      ] },
      { id: 'four', title: 'Get ready for the harder parts', chapters: [
        ['data', 'Maths', 'Tables and graphs', 'estimating before you calculate', 'not reading the heading of the table'],
        ['work', 'Maths', 'Time and work', 'thinking in work done per day', 'adding the days instead of the work'],
        ['news', 'General knowledge', 'Current affairs', 'awards, sports and new schemes', 'reading once and never revising', 'recall'],
      ] },
    ],
  },
};

const task = (key: string, title: string, minutes: number, small: string, how: string[], more: Partial<PlannerTemplateTask> = {}): PlannerTemplateTask =>
  ({ key, title, how, minutes, small, ...more });

function chapterPart(prefix: string, [id, subject, name, focus, trap, recall]: Row): PlannerTemplatePart {
  const c: Chapter = { id, subject, name, focus, trap, recall: !!recall };
  const k = `${prefix}-ch-${id}`;
  // "the first chapter of your..." already names the subject and starts in lower case.
  const own = /^(?:the|a) /.test(name);
  return {
    key: k,
    title: own ? name.replace(/^(?:the|a) (.)/, (_, x: string) => x.toUpperCase()) : `${c.subject}: ${name}`,
    doneWhen: c.recall
      ? 'You can answer 10 questions with the book closed and your one-page note is ready.'
      : 'You have solved 10 questions, checked them and fixed the mistakes.',
    tasks: [
      task(`${k}-note`, `Make a one-page note: ${name}`, 30, `Write 3 things you already know: ${name}`, [
        `Read the chapter once. Spend most time on ${c.focus}.`, 'Close the book and write what you remember.', 'Open it again and add what you missed in another colour.',
      ]),
      c.recall
        ? task(`${k}-cards`, `Make 10 question cards: ${name}`, 20, `Make 3 question cards: ${name}`, [
          'Question on the front, short answer on the back.', 'Take them from headings, tables and diagrams.', 'Go through them once and keep the wrong ones apart.',
        ])
        : task(`${k}-examples`, `Redo 3 solved examples: ${name}`, 20, `Study 1 solved example: ${name}`, [
          'Cover the answer, read only the question and try it yourself.', 'Uncover one line at a time when you are stuck.', 'Write "why" next to the step that surprised you.',
        ], { levels: ['beginner', 'tried'] }),
      task(`${k}-ten`, `${c.recall ? 'Answer' : 'Solve'} 10 questions: ${name}`, 30, `${c.recall ? 'Answer' : 'Solve'} 2 questions: ${name}`, [
        c.recall ? 'Keep the book closed and write short answers.' : 'Use new questions and a timer. Skip one if you are stuck for 4 minutes.', `Watch out for this: ${c.trap}.`, 'Check them yourself and write your score.',
      ], { count: 10 }),
      task(`${k}-fix`, `Fix every mistake you made: ${name}`, 15, `Fix 1 mistake: ${name}`, [
        'Do each wrong question again on a blank page.', 'Write why it went wrong in your mistake notebook.', 'Still stuck? Show your steps to a teacher or a classmate.',
      ]),
      task(`${k}-past`, `Try 5 past exam questions: ${name}`, 30, `Try 1 past exam question: ${name}`, [
        'Take them from real papers of the last few years.', 'Set a timer and work without notes.', 'Write what the exam likes to ask from here.',
      ], { levels: ['doing'], count: 5 }),
    ],
  };
}

function build(e: Exam): PlannerTemplate {
  const p = e.prefix;
  const start: PlannerTemplateStep = {
    key: `${p}-know`, title: 'Know the exam', parts: [
      { key: `${p}-know-paper`, title: 'See what you are up against', doneWhen: 'The pattern, the syllabus and one real paper are in your folder.', tasks: [
        task(`${p}-know-paper-pattern`, 'Write the exam pattern on one page', 15, 'Find the official notice and save it', [
          `With a parent if you are under 18, open ${e.where}.`, 'Write the subjects, number of questions, time and marks. Rules change, so use this year.', 'Check if a wrong answer costs marks.',
        ]),
        task(`${p}-know-paper-syllabus`, 'Mark every chapter in the syllabus green, yellow or red', 25, 'Mark the first 10 chapters green, yellow or red', [
          'Use the official syllabus list, not a coaching one.', 'Green: I can solve it. Yellow: half sure. Red: lost.', 'This plan covers the big chapters. Your list shows the rest.',
        ]),
        task(`${p}-know-paper-look`, `Read one full past ${e.short} paper without solving it`, 15, `Look at the first page of a past ${e.short} paper`, [
          'Get last year\'s paper from the official site or a teacher.', 'Put a tick next to each question you could try today.', 'Count the ticks. This is your day one number.',
        ]),
      ] },
      { key: `${p}-know-setup`, title: 'Set up your study system', doneWhen: 'Your daily slot, your books and your mistake notebook are ready.', tasks: [
        task(`${p}-know-setup-slot`, 'Choose a daily slot and tell your family', 5, 'Write your study time on a piece of paper', [
          'Tie it to something you do every day, like after your evening snack.', 'Keep it away from school and coaching time.', 'Keep the phone in another room.',
        ]),
        task(`${p}-know-setup-books`, 'Pick one main book for each subject', 10, 'Pick the main book for your hardest subject', [
          'Start with your school book.', 'Ask a teacher which one practice book is enough.', 'Put the other books away. One finished book beats five open ones.',
        ]),
        task(`${p}-know-setup-mistakes`, 'Start a mistake notebook with 3 columns', 5, 'Write "Mistakes" on a notebook cover', [
          'Columns: the question, why I got it wrong, the right way.', 'Add your last 3 test mistakes.', 'You will use it after every chapter.',
        ]),
      ] },
    ],
  };
  const end: PlannerTemplateStep[] = [
    { key: `${p}-papers`, title: 'Solve past papers', parts: [
      { key: `${p}-papers-split`, title: 'Solve papers in small pieces', doneWhen: 'One full past paper is solved section by section and checked.', tasks: [
        task(`${p}-papers-split-a`, 'Solve the first section of a past paper with a timer', 30, 'Solve 3 questions of a past paper with a timer', [
          'Use the real time for that section, or 30 minutes of it.', 'Do the sure questions first, then the half sure ones.', 'Leave the rest. Leaving is also a skill.',
        ]),
        task(`${p}-papers-split-b`, 'Solve the next section of the same paper', 30, 'Solve 3 more questions of the same paper', [
          'Start fresh with a new timer.', 'Mark guesses with a star.', 'Stop when the time ends.',
        ]),
        task(`${p}-papers-split-check`, 'Check your past paper and count your marks', 20, 'Check the first 5 answers', [
          'Use the official answer key and the real marking.', 'Count: right, wrong and left.', 'Copy the wrong ones into your mistake notebook.',
        ]),
        task(`${p}-papers-split-top`, 'List the 5 chapters that came most often', 15, 'Find the chapter of 5 questions', [
          'Look at 2 or 3 past papers.', 'Write the chapter next to each question.', 'Star the ones that are still red on your list.',
        ]),
      ] },
      { key: `${p}-papers-gaps`, title: 'Fill the gaps you found', doneWhen: '3 red chapters have turned yellow or green on your list.', tasks: [
        task(`${p}-papers-gaps-first`, 'Study the first red chapter on your list', 30, 'Read 2 pages of the first red chapter', [
          'Read the summary, then the parts you do not know.', 'Make a one-page note.', 'Solve 3 easy questions at the end.',
        ]),
        task(`${p}-papers-gaps-second`, 'Study the second red chapter on your list', 30, 'Read 2 pages of the second red chapter', [
          'Look at 2 past questions first, so you know what matters.', 'Read only what those questions need.', 'Then solve those 2 questions.',
        ]),
        task(`${p}-papers-gaps-third`, 'Ask a teacher or classmate about your third red chapter', 20, 'Write 2 clear doubts from your third red chapter', [
          'Go with 3 exact doubts, not "I do not understand".', 'Say the answer back in your own words.', 'Solve one question the same day.',
        ]),
        task(`${p}-papers-gaps-colour`, 'Update your green, yellow and red list', 10, 'Update the colour of 3 chapters', [
          'Change a colour only if your score proves it.', 'Count the greens and compare with day one.', 'Choose the next 3 chapters.',
        ]),
      ] },
    ] },
    { key: `${p}-mock`, title: 'Take mock tests and revise', parts: [
      { key: `${p}-mock-take`, title: 'Take your first full mock', doneWhen: 'One full mock is done in real exam conditions and checked.', tasks: [
        task(`${p}-mock-take-plan`, 'Make a time plan for the full paper', 10, 'Decide which section you will do first', [
          'Write how many minutes each section gets.', 'Start with your strongest section.', 'Keep the last 10 minutes for checking.',
        ]),
        task(`${p}-mock-take-half`, 'Take half a mock with your time plan', 30, 'Take a 5 minute mini mock', [
          'Do as many minutes as you have today, without a break.', 'Phone away, water ready, no notes.', 'Write how you felt at the end.',
        ]),
        task(`${p}-mock-take-full`, 'Fix a rest day with your family for one full mock', 10, 'Pick a date for your full mock', [
          'It needs the full exam time, so choose a free morning.', 'Ask your family to keep it quiet.', 'Take the mock that day and write the score.',
        ]),
        task(`${p}-mock-take-check`, 'Find where you lost marks in the mock', 25, 'Write your 3 biggest mark losses', [
          'Sort them: did not know, silly mistake, ran out of time.', 'The biggest group is your next job.', 'One mock does not decide anything. It only shows the way.',
        ]),
      ] },
      { key: `${p}-mock-revise`, title: 'Revise the smart way', doneWhen: 'All your one-page notes are revised twice without opening the book.', tasks: [
        task(`${p}-mock-revise-notes`, 'Revise 3 one-page notes from memory', 25, 'Revise 1 one-page note from memory', [
          'Say the main points before you look.', 'Tick what you remembered and circle what you missed.', 'See the circled ones again tomorrow.',
        ], { count: 3 }),
        task(`${p}-mock-revise-mistakes`, 'Solve 5 questions from your mistake notebook', 25, 'Solve 1 question from your mistake notebook', [
          'Cover the right way before you start.', 'Cross it out only if you get it right alone.', 'Keep the hard ones for next week.',
        ], { count: 5 }),
        task(`${p}-mock-revise-sheet`, 'Make a one-page sheet of what you always forget', 20, 'Write 5 things you always forget', [
          'Formulas, names, dates or rules.', 'Write big and use colours.', 'Stick it where you brush your teeth.',
        ]),
      ] },
      { key: `${p}-mock-calm`, title: 'Get ready for the exam day', doneWhen: 'Your bag, your sleep time and your exam day plan are ready.', tasks: [
        task(`${p}-mock-calm-bag`, 'Make a checklist for the exam day', 10, 'Write 3 things you must carry', [
          'Read the official rules for what is allowed.', 'Write the centre, the time and how you will get there.', 'Show it to a parent.',
        ]),
        task(`${p}-mock-calm-sleep`, 'Set the sleep time you will keep in the last week', 5, 'Write your bedtime for tonight', [
          'Count back 8 hours from your wake-up time.', 'No new chapters late at night.', 'A rested brain finds more answers.',
        ]),
        task(`${p}-mock-calm-stuck`, 'Write what you will do if you get stuck in the exam', 5, 'Write one calm sentence for yourself', [
          'Example: three slow breaths, skip it, come back later.', 'Read it before every mock.', 'You are more than one exam. Talk to someone at home if it feels heavy.',
        ]),
      ] },
    ] },
  ];
  return {
    type: 'studies',
    titles: [`${e.short} plan`],
    steps: [start, ...e.blocks.map((b) => ({ key: `${p}-${b.id}`, title: b.title, parts: b.chapters.map((c) => chapterPart(p, c)) })), ...end],
    rhythm: [
      task(`${p}-loop-next`, 'Study the next yellow or red chapter on your list', 30, 'Read 2 pages of the next chapter on your list', ['Make a one-page note.', 'Solve 3 questions at the end.', 'Change its colour only if you can solve them.']),
      task(`${p}-loop-mixed`, 'Solve 10 mixed questions from old chapters', 30, 'Solve 2 mixed questions', ['Take them from at least 3 chapters.', 'Use a timer.', 'Write your score with the date.'], { count: 10 }),
      task(`${p}-loop-mistakes`, 'Redo 5 questions from your mistake notebook', 20, 'Redo 1 question from your mistake notebook', ['Cover the right way first.', 'Cross out the ones you get right alone.', 'Keep the rest for next week.'], { count: 5 }),
      task(`${p}-loop-paper`, 'Solve one section of a new past paper', 30, 'Solve 3 questions of a new past paper', ['Use the real time for it.', 'Do the sure ones first.', 'Check it with the official key.']),
      task(`${p}-loop-notes`, 'Revise 3 old one-page notes from memory', 20, 'Revise 1 old one-page note', ['Pick the oldest ones.', 'Say the points before you look.', 'Add what you missed in a new colour.'], { count: 3 }),
      task(`${p}-loop-weak`, 'Solve 5 questions from your weakest chapter', 25, 'Solve 1 question from your weakest chapter', ['Start with the easy ones.', 'Look at your note only after trying.', 'Write one line about what got clearer.'], { count: 5 }),
      task(`${p}-loop-teach`, 'Teach one hard topic to someone at home in 5 minutes', 10, 'Explain one topic aloud to yourself', ['Use no book and simple words.', 'Give one example.', 'Read again the part where you got stuck.']),
      task(`${p}-loop-week`, 'Plan next week with your chapter list', 10, 'Write the 1 chapter you will finish next', ['Look at what you finished.', 'Choose 2 chapters and 1 past paper section.', 'Leave one free evening. Rest is part of the plan.']),
    ],
  };
}

export const EXAM_TEMPLATES = Object.fromEntries(
  (Object.keys(DATA) as ExamId[]).map((id) => [id, build(DATA[id])]),
) as Record<ExamId, PlannerTemplate>;

/** The exam's own plan when the goal is about one, else null. */
export function examTemplate(type: GoalType, title: string): PlannerTemplate | null {
  const exam = examOf(type, title);
  return exam && EXAM_TEMPLATES[exam.id];
}
