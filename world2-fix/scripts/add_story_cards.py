"""Add a 'Visual Story' opening card to the 17 World 2 lessons that had none. New screens only; idempotent.
Usage: python -I add_story_cards.py"""
import json, os, sys
sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
C = {  # (unit, lesson): (heading, character, dialogue, body)
 (1,4): ("Minkuu's Big Exam", "Minkuu", "I got 100% on my practice sheet! I'm ready!",
         "The night before his science exam, Minkuu waves his perfect practice sheet. Chikoo grins: \"But did you learn it, or just remember those exact questions?\"\n\nThen Chikoo stops. His cat-and-dog AI could have the very same problem."),
 (1,5): ("Too Good to Be True?", "Minkuu", "99%! Your AI is a genius, Chikoo!",
         "Chikoo's AI has finished training on the cat and dog photos, and its score flashes on Jadoo's screen. Minkuu starts dancing.\n\nJadoo stays quiet. She wants to see how the AI does on photos it has never seen."),
 (1,6): ("Why Is This Dog a Cat?", "Chikoo", "Why does my AI keep calling this dog a cat?",
         "Chikoo shows his AI a new photo of a fluffy dog. \"Cat,\" it says. He tries another dog. \"Cat.\"\n\nThe AI only knows what its photos taught it. Time to look closely at those photos."),
 (1,8): ("How Big Is the Problem?", "Chikoo", "We can't fix it until we know how big it is.",
         "Chikoo and Minkuu found that the voice app mishears some accents. The app makers wrote back: \"Thank you! Can you help us check it properly?\"\n\nChikoo grabs a notebook. They need a fair way to test."),
 (3,3): ("Which Bank?", "Minkuu", "Jadoo, I sat by the bank all afternoon!",
         "Jadoo asks: \"Were you putting money in, or watching the river?\" Minkuu laughs. He meant the river bank, of course.\n\nChikoo wonders: how can Jadoo ever tell which bank someone means?"),
 (3,4): ("The Very Long Story", "Chikoo", "Jadoo, read my whole story and tell me what happens on page 1!",
         "Chikoo has written a 60-page adventure for his English class. He pastes all of it into Jadoo's chat in one go.\n\nJadoo starts answering, but something seems off..."),
 (3,6): ("Can Words Be Colours?", "Chikoo", "If colours can be numbers, can puppy and dog be numbers too?",
         "Chikoo is still thinking about the colour codes: mango yellow and lemon yellow had close numbers because they look alike.\n\nHe has a big idea. What if words with close meanings got close numbers too?"),
 (3,7): ("Same Question, Different Words", "Minkuu", "How do I fix a flat cycle tyre?",
         "Minkuu asks Jadoo about his flat tyre. A minute later Chikoo types: \"My bicycle wheel has no air. What should I do?\"\n\nThey used different words, but Jadoo gives them both the same advice. How did she know?"),
 (3,8): ("The Search That Missed", "Chikoo", "There must be a smarter way to search!",
         "Chikoo searches the school library website for \"ways to stay fit\". It only shows pages with those exact words, and misses a great article called \"Exercise Tips for Kids\".\n\nJadoo says she knows a better way to search."),
 (3,9): ("Jadoo Gets Lost", "Chikoo", "I gave you everything, Jadoo. Why is the date wrong?",
         "Chikoo wants his science exam date, so he pastes in every school paper he can find.\n\nJadoo answers quickly, but with the wrong date. More papers should have helped... right?"),
 (4,2): ("A Name for the Idea", "Minkuu", "So Jadoo reads the handbook first, and then answers?",
         "Chikoo explains his plan for the School Helper: before answering, Jadoo looks up the right page of the school handbook.\n\nMinkuu likes it. \"Does this idea have a name?\" It does, and it has three letters."),
 (4,3): ("A Pile of Paper", "Minkuu", "Jadoo can't read all of this every time, can she?",
         "Minkuu drops a heavy stack on the desk: the handbook, the library rules, the exam policy and the FAQ.\n\nThis is everything the School Helper should know. But how does Jadoo use so many pages?"),
 (4,4): ("The First Real Question", "Chikoo", "Okay, School Helper. Let's test you!",
         "The handbook is cut into chunks and ready. Chikoo, Minkuu and Jadoo crowd around the screen.\n\nChikoo has a maths exam tomorrow, and one question on his mind."),
 (4,5): ("Where Do They Live?", "Jadoo", "I have 600 lists of numbers and nowhere to keep them!",
         "Every chunk of the handbook now has an embedding: its list of numbers from Unit 3.\n\nJadoo needs a place to keep them all, one that can find the closest ones in a flash."),
 (4,6): ("The Right Page, Found!", "Chikoo", "Jadoo found the page! Now what?",
         "The School Helper has searched its database and found the chunk about calculators.\n\nBut a chunk is not an answer yet. Jadoo still has to read it and reply to Chikoo."),
 (4,7): ("Minkuu Wants Proof", "Minkuu", "Prove it, School Helper!",
         "The School Helper says calculators are allowed in maths exams. Chikoo is happy. Minkuu folds his arms.\n\nAfter Jadoo's Everest mistake, he wants proof before he believes any AI."),
 (4,8): ("Minkuu's Shortcut", "Minkuu", "Why not just teach Jadoo the whole handbook?",
         "Minkuu has an idea: train Jadoo on the handbook until she knows it by heart. Then she would never need to look anything up.\n\nChikoo isn't sure. What happens when the rules change next term?"),
 (4,9): ("The Missed Library Trip", "Minkuu", "Your School Helper made me miss the library!",
         "Minkuu skipped the library today because the School Helper said it closes at 4:00. Then he saw his friends walking out at 4:25.\n\nSomething in the School Helper went wrong. Time to find out where."),
 (4,10): ("Showtime!", "Chikoo", "Tomorrow we show the School Helper to the whole school!",
         "The principal has asked Chikoo, Minkuu and Jadoo to demo the School Helper in assembly.\n\nFirst they check every piece one last time, from the handbook pages all the way to the answer."),
}
added = 0
for n in range(1, 5):
    p = f'{ROOT}/unit{n}.json'
    u = json.load(open(p, encoding='utf-8'))
    ids = {s['id'] for l in u['lessons'] for s in l['challenges']}
    for li, l in enumerate(u['lessons'], 1):
        if (n, li) not in C: continue
        if any(s['type'] == 'visual_lesson_screen' for s in l['challenges']):
            continue  # already has a story card
        h, ch, dl, body = C[(n, li)]
        k = 1
        while f'scr_w2fix_{n}{li}_{k}' in ids: k += 1
        sid = f'scr_w2fix_{n}{li}_{k}'; ids.add(sid)
        l['challenges'].insert(0, {'id': sid, 'type': 'visual_lesson_screen', 'heading': h, 'dialogue': dl,
            'character': ch, 'contentBody': body, 'visualLessonScreen': {'badge': '🎬 Visual Story', 'quote': '',
            'heading': h, 'mediaUrl': '', 'subheading': '', 'contentBody': body, 'quoteAuthor': '',
            'highlightBox': '', 'bottomMessage': ''}})
        added += 1
        print(f'{n}.{li} + {sid} {h}')
    json.dump(u, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('added', added)
