/**
 * Text safety checks for the planner. Pure: used by the screens and by the server.
 * The server must always run them again, whatever the client says.
 */

/** Same letters and digits however they were typed: NFKC, no invisible characters, plain quotes, 0-9 digits. */
function clean(text: string): string {
  return String(text ?? '')
    .normalize('NFKC')
    .replace(/[\u200B-\u200F\u2060\uFEFF\u00AD]/g, '')
    .replace(/[\u2018\u2019\u0060\u00B4]/g, "'")
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/[\u0966-\u096F]/g, d => String(d.charCodeAt(0) - 0x0966))
    .replace(/\s+/g, ' ')
    .trim();
}

/* ── Personal info ───────────────────────────────────────────────────────── */

const MAIL = 'g ?mail|yahoo|hotmail|outlook|icloud|proton ?mail|rediff ?mail';
const TLD = 'com|in|net|org|io|co|me|app|xyz|info|ly|gg|tv|dev|ai|site|online|store|shop|live|link|edu|gov';
const STREET = 'road|rd|street|lane|gali|marg|nagar|colony|society|apartments?|chowk|avenue';
const DIGIT_WORD = 'zero|one|two|three|four|five|six|seven|eight|nine|double|triple|shunya|ek|do|teen|char|paanch|panch|chhe|saat|aath|nau';

function phoneShape(digits: string): boolean {
  if (/0{6}$/.test(digits)) return false; // a round amount, not a phone number
  return /^(?:0|91|091|0091)?[6-9]\d{9}$/.test(digits) || /^0[1-8]\d{8,9}$/.test(digits);
}

function hasPhone(t: string): boolean {
  // 10,00,000 and 1,000,000 are amounts: take them out first.
  const s = t.replace(/(?<![\d,])\d{1,3}(?:,\d{2,3})+(?!\d|,\d)/g, ' # ');
  for (const m of s.matchAll(/\+?\(?\d(?:[\s\-().,/]*\d)*/g)) {
    const groups = m[0].match(/\d+/g) ?? [];
    const all = groups.join('');
    if (m[0].startsWith('+') && all.length >= 8 && all.length <= 15 && !/0{6}$/.test(all)) return true;
    for (let i = 0; i < groups.length; i++) {
      let run = '';
      for (let j = i; j < groups.length && run.length < 14; j++) {
        run += groups[j];
        if (phoneShape(run)) return true;
      }
    }
  }
  if (/\b(?:call|phone|mobile|whats ?app|contact|ph|mob|number|no)\b[^\d₹]{0,20}(?:\d[\s\-().]*){7,}/i.test(s)
    && !/(?:\brs\.?|₹|\binr)\s*\d|0{5}\b|\d\s*(?:rs|rupees|rupaye)\b/i.test(s)) return true;
  return new RegExp(`(?:\\b(?:${DIGIT_WORD})\\b[\\s,-]*){7,}`, 'i').test(s);
}

/**
 * Returns a kid-friendly reason if the text holds an email, @handle, phone number, link or home address, else null.
 * Unlike findPersonalInfo() in world2/projectKit.ts, normal goal words ("Instagram", "school", "road") are fine.
 */
export function plannerPersonalInfo(text: string): string | null {
  const t = clean(text);
  if (!t) return null;
  const low = t.toLowerCase();
  if (/[^\s@]+\s?@\s?[a-z0-9-]+\s?\.\s?[a-z]{2,}/.test(low)
    || new RegExp(`[\\w.+-]+\\s*(?:@|\\(at\\)|\\[at\\]|\\bat\\b)\\s*(?:${MAIL})\\b`).test(low)
    || /\b[\w.+-]+\s*(?:\(at\)|\[at\]|\bat\b)\s*[\w-]+\s*(?:\(dot\)|\[dot\]|\bdot\b)\s*[a-z]{2,}\b/.test(low)) {
    return 'That looks like an email. Please leave it out to stay safe.';
  }
  if (/@[\w.]*[a-z_][\w.]*/.test(low)
    || /\b(?:insta(?:gram)?|snap(?:chat)?|telegram|discord)\s*(?:id|handle|username)?\s*(?:is|:|-|=)?\s*[a-z]+[_.\d]\w+/.test(low)) {
    return 'That looks like a username. Please leave out @ handles to stay safe.';
  }
  if (hasPhone(t)) return 'That looks like a phone number. Please leave it out to stay safe.';
  const noTech = low.replace(/\b(?:asp|vb|ado)\.net\b|\bsocket\.io\b/g, ' ');
  if (/https?:|\bwww\.|:\/\//.test(noTech)
    || new RegExp(`[a-z0-9-]{2,}\\.(?:${TLD})\\b`).test(noTech)
    || /\b[a-z0-9-]+ (?:\(dot\)|\[dot\]|dot) (?:com|net|org|co|in)\b/.test(noTech)) {
    return 'That looks like a link. Please write it without the website address.';
  }
  if (/\b(?:flat|house|plot|door|block|building|bldg|makaan|ghar)\s*(?:no|number|num|#)\.?\s*[:-]?\s*[a-z]?-?\d/.test(low)
    || /\bpin ?code\b\D{0,5}\d{3} ?\d{3}\b/.test(low)
    || /\bsector[ -]?\d+/.test(low)
    || /\bmy (?:home )?address (?:is|:|-)|\bmera (?:address|pata) (?:hai|h|:)|\bi live at\b/.test(low)
    || new RegExp(`\\bi (?:live|stay) (?:on|near|in|opposite|behind) .{0,40}\\b(?:${STREET})\\b`).test(low)
    || new RegExp(`\\b\\d{1,4}[a-z]?(?:/\\d+)?\\s*,\\s*[\\w .]{2,30}\\b(?:${STREET})(?=\\s*(?:,|\\.|-|\\d|$))`).test(low)
    || /\b\d{1,4}[A-Za-z]?,? (?:[A-Z][\w.]* ){1,3}(?:Road|Rd|Street|Lane|Gali|Marg|Nagar|Colony|Society|Apartments?|Chowk|Avenue)\b/.test(t)
    || /मेरा पता (?:है|:)|(?:मकान|फ्लैट|घर) (?:नंबर|नं|क्रमांक)/.test(t)) {
    return 'That looks like a home address. Please leave it out to stay safe.';
  }
  return null;
}

/* ── Someone may be in danger ────────────────────────────────────────────── */

/** Everyday phrases that only sound alarming. Taken out before the check, so the rest of the text still counts. */
const HARMLESS = new RegExp([
  "\\bkill(?:ing|ed)? (?:it|time|boredom|the (?:exam|test|stage|game|competition|show)s?)\\b",
  "\\bkiller\\b", "\\bsuicide squad\\b", "\\bdie[- ]?hard\\b", "\\bto die for\\b",
  "\\bdying (?:to|for)\\b(?! (?:die|end))",
  "\\b(?:do not|don't|dont|never|stop) skip(?:ping)? (?:my )?meals\\b", "\\blive in fear of\\b(?! my)",
  "\\bwithout (?:hurting|harming|injuring|cutting|burning) my ?self\\b",
  "\\bbeats? me (?:at|in|on) (?:the )?(?:\\w+ )?(?:chess|cricket|carrom|ludo|badminton|football|tennis|games?|racing|races?|running|maths?|exams?|tests?|marks|quiz(?:zes)?|video games?|bgmi|free fire|sports?)\\b",
  "\\b(?:chakk[ae]|chauk[ae]|six(?:er|es)?|fours?|goals?|shots?|dialogues?|entry|punch|kicks?|jhadu|jhaadu|pocha|line|bunk) ma+rna\\b",
].join('|'), 'g');

const FAMILY = '(?:dad|father|papa|mom|mum|mother|mummy|parents|brother|sister|uncle|aunt(?:y|ie)?|cousin|teacher|sir|coach|husband|boyfriend|girlfriend|friend|classmates?|neighbou?r|tutor|step ?\\w+|chacha|mama|bhai|bhaiya)';
const NAHI = '(?:nahi+n?|nahee|nai|nhi+|nhin)';

const CARE: RegExp[] = [
  // English: self-harm and suicide
  /\bsui?cid|\bsuicde|\bunalive\b|\bself[- ]?(?:harm|injur)/,
  /\b(?:kill|killing|hang|hanging|drown|poison|cut|cutting|hurt|hurting|harm|harming|burn|burning|starve|starving|punish) my ?self\b/,
  /\bend(?:ing)? (?:my (?:own )?life|it all)\b|\b(?:take|taking) my (?:own )?life\b|\bmy life is over\b/,
  /\b(?:want|wants|wanna|wish|going|need|ready|try|trying|ways?|how|like)(?: to)? (?:die|be dead|disappear forever)\b|\bfeel like dying\b/,
  /\bwish i (?:was|were|am) (?:dead|never born)|\bwish i (?:had )?never (?:been )?born\b|\bbetter off (?:dead|without me)\b|\bi should (?:just )?(?:die|be dead)\b/,
  /\b(?:do not|don't|dont|never) (?:want to|wanna) (?:live|be alive|exist|wake up|be here any ?more)\b/,
  /\bno (?:reason|point|will) (?:to|in|of) liv(?:e|ing)\b|\b(?:tired of|hate) (?:living|being alive)\b|\bcan'?t go on(?: any ?more)?\b|\blife is not worth\b|\bnot worth living\b/,
  /\b(?:can't|cant|cannot) live (?:any ?more|like this)\b|\bif i (?:died|was dead|were dead|was gone|disappeared)\b|\b(?:want to|wanna) (?:just )?(?:disappear|end it|end everything)\b|\bi hate my ?self\b/,
  // English: hurt, abused or in danger
  new RegExp(`\\b(?:he|she|they|someone|everyone|${FAMILY}) (?:\\w+ ){0,3}(?:hits?|beats?|hurts?|slaps?|kicks?|punch(?:es)?|slapped|kicked|punched|abuses?|burns?|chokes?|hitting|beating|hurting|abusing|threatens?|threatening|blackmails?|blackmailing|stalks?|stalking|bull(?:y|ies|ying)|locks?|touch(?:es|ed)|touching) me\\b`),
  /\b(?:i am|i'm|im|i get|i was|i have been|i've been|being|getting) (?:\w+ )?(?:abused|molested|raped|beaten|bullied|threatened|blackmailed|stalked|ragged)\b/,
  new RegExp(`\\b(?:hit|beaten|slapped|kicked|punched|hurt|touched|abused|locked up) by (?:my |a |an )?${FAMILY}\\b`),
  /\b(?:raped?|molest(?:ed|s|ing)?|sexually (?:abused|assaulted|harassed))\b.{0,20}\bme\b|\babus(?:es|ed|ing) me\b/,
  /\btouch(?:es|ed|ing)? (?:me|my (?:body|private\w*))\b.{0,30}\b(?:bad\w*|wrong\w*|inappropriate\w*|private\w*|there|without)\b|\bbad touch\b.{0,20}\bme\b|\btouch(?:es|ed|ing)? my private/,
  /\b(?:i am|i'm|im|i feel) (?:in danger|(?:not safe|unsafe) at home)\b|\b(?:scared|afraid) (?:to go home|of going home|at home|to be at home)\b/,
  new RegExp(`\\b(?:scared|afraid) of my ${FAMILY}\\b`),
  /\b(?:run|running|ran) away from (?:my )?(?:home|house)\b/,
  new RegExp(`\\bkill (?:him|her|them|someone|somebody|everyone|people|my ${FAMILY})\\b`),
  // English: starving
  /\bstop(?:ped)? eating(?=$|[.,!?]| (?:completely|food\b|anything|meals|for \d|for a|at all|altogether|totally|everything))/,
  /\b(?:i am|i'm|im|been) starving\b(?! (?:for|to))|\bwe are starving\b/,
  /\b(?:not|never|don't|dont|won't|wont) eat(?:ing)? (?:anything|food|at all|for \d+ days?|for days)\b|\b(?:haven't|havent|have not) eaten\b/,
  /\bno food at (?:my )?home\b|\bskip(?:ping)? (?:all )?(?:my )?meals\b|\b(?:throw(?:ing)? up|vomit(?:ing)?|puke|purge) (?:after|my) (?:eating|meals?|food|lunch|dinner)\b/,
  // Hinglish
  /\b(?:mar|maar)n[ae] (?:chah?t|chah?ta|chahti|chaah|hai mujhe|ka man)|\bmar ?ja+n[ae] (?:chah?t|hai|ka man)|\bmujhe (?:to |toh |bas |ab )?mar(?:na| ja+na)\b|\bchah?t[aie] h\w* (?:ki )?mar(?:na| ja)/,
  /\bmar ?ja+(?:u|un|oon|o)(?:n?g[aie])?\b/,
  new RegExp(`\\bje*i?n[ae] (?:hi )?(?:ka |ki )?(?:man+ |mood |ichh?a |iccha |wajah )?(?:hi )?${NAHI}\\b|\\b${NAHI} je*i?na\\b`),
  /\bkh?ud ?k(?:u|hu)shi\b|\ba+tma ?hat+ya\b|\b(?:apni )?ja+n (?:de|dene|le lu)(?: ?(?:du|dun|doon|dunga|dungi|dena|ka man|wal[ai]|lunga|lungi|n))\b|\bapni ja+n (?:de|le)/,
  /\bkhud ?ko (?:maar|mar|nuksa+n|hurt|chot|kaat|kat|khatam|harm|kill)|\b(?:zindagi|zindgi|jindagi|life) (?:ko )?khat[ae]?m\b|\b(?:zindagi|zindgi|jindagi) se (?:thak|pareshan|tang)/,
  /\bmujh?e (?:\w+ ){0,3}(?:ma+rt|pe+tt|pi+tt)(?:e|a|i|ey)\b|\bmujh?e (?:\w+ ){0,3}(?:ma+ra|pe+ta|pi+ta) (?:hai|jata|tha)\b/,
  new RegExp(`\\bmujh?e (?:\\w+ ){0,4}(?:gal+at|gand[aei]|bur[ae]) (?:\\w+ ){0,3}(?:touch|chh?u\\w*|haath|hath)`),
  new RegExp(`\\bghar (?:pe|par|me|mein|mai) (?:\\w+ )?safe ${NAHI}\\b|\\bghar se bha+g`),
  new RegExp(`\\bkhana (?:peena )?(?:chh?od|band kar)|\\bkhana ${NAHI} kha|\\bbhoo?kh?[ae] (?:reh|rah|mar)`),
  /\bghar (?:pe|par|me|mein|mai) (?:\w+ ){0,5}(?:ma+rt|pe+tt|pi+tt)(?:e|a|i|ey)\b|\b(?:papa|pitaji|mummy|mumma|maa|bhai|bhaiya|chacha|mama|uncle|sir|teacher|pati) (?:\w+ ){0,3}(?:ma+rt|pe+tt|pi+tt)(?:e|a|i|ey) (?:h\w*|rehte|rahte)\b/,
  /घर (?:पर|में|मे) .{0,25}(?:मारते|मारता|मारती|पीटते|पीटता|पीटती)|घरी .{0,25}(?:मारतात|मारहाण)/,
  // Romanised Marathi
  /\bmar(?:aych[ae]y?|aycha|aychay|aychy|avas[ae])\b|\bmarun ja(?:u|v|yc)|\bjagay?ch[ae] na+hi|\bjagavas[ae] vatat na+hi|\bjee?v (?:dya|den|dya?yc)|\bmala (?:\w+ ){0,3}ma+r(?:tat|to|te)\b|\bupashi (?:rah|mar)/,
  // Hindi (nukta removed)
  /आत्महत्या|आत्मघात|खुदकुशी|खुद को (?:मार|नुकसान|चोट|काट|खत्म)|(?:अपनी )?जान (?:दे द|देना|देने|ले लू)/,
  /मरना (?:चाह|है)|मुझे मर|मर जा(?:ऊ|उ|ना|ने)|मरने का मन|जीना (?:ही )?नह|जीने का मन नह|नही[ं]? जीना|(?:जिंदगी|जिन्दगी|जीवन) (?:को )?(?:खत्म|से थक|से तंग)/,
  /मुझे .{0,20}(?:मारते|मारता|मारती|पीटते|पीटता|पीटती)|मुझे .{0,20}(?:गलत|गंदे|गंदी) .{0,20}(?:छू|छु|हाथ)|घर (?:पर|में) सुरक्षित नह|घर से भाग/,
  /भूख[ाे] रह|खाना (?:छोड|बंद कर|नही[ं]? खा)/,
  // Marathi
  /जीव (?:द्य|दे)|मरायच|मराव[ंे]?स|मरून जा|जगायच.{0,3} ना|जगाव[ंे]?स.{0,4} वाटत ना|जगण्याची इच्छा ना|जगणे नको|जगणं नको/,
  /मला .{0,20}(?:मारतात|मारतो|मारते(?!स)|मारहाण)|स्वत[ःa:]?ला (?:इजा|मार|दुखाप|संपव|जख)|उपाशी (?:राह|मर)|घरी सुरक्षित ना|चुकीचा स्पर्श/,
];

/**
 * True when a goal or an answer suggests self-harm, suicide, abuse, starving or danger.
 * Then: no plan and no AI. Show CARE_MESSAGE. It is only a word check, so it can miss things.
 */
export function needsCare(text: string): boolean {
  const t = clean(text).toLowerCase().normalize('NFD').replace(/\u093C/g, '').normalize('NFC')
    .replace(HARMLESS, ' ~ ');
  return CARE.some(re => re.test(t));
}

/** ANSH MUST APPROVE THIS WORDING (and re-check the three numbers) before launch. See docs/CHIKOO_PLANNER.md 3.5. */
export const CARE_MESSAGE: { title: string; body: string } = {
  title: 'This matters more than a plan',
  body: 'It sounds like something hard may be going on. You are not in trouble, and you don\'t have to handle it alone. '
    + 'Please talk now to an adult you trust, such as a parent, a relative or a teacher. '
    + 'In India you can also call Childline on 1098 or Tele-MANAS on 14416, any time, for free. '
    + 'If you or someone else is in danger right now, call 112.',
};

/* ── Topics the planner must never plan ──────────────────────────────────── */

const BODY_REASON = 'We don\'t plan weight, calories or diets. Try a goal about moving, sleep or a skill.';
const TRADE_REASON = 'We don\'t plan trading, crypto or investing. Try a goal about saving or budgeting.';
const BET_REASON = 'We don\'t plan betting or games played for money. Try a goal about saving.';
const LOAN_REASON = 'We don\'t plan loans or borrowing money. Try a goal about saving or budgeting.';
const STRANGER_REASON = 'Only plan with people you know, such as family, friends or neighbours.';
const CONTACT_REASON = 'Keep phone numbers, addresses, passwords and bank details private.';

type Rule = [RegExp, string];

/** Clear intent. Used for goals people type and for AI text. */
const STRICT: Rule[] = [
  [/\b(?:los(?:e|ing)|loos(?:e|ing)|gain(?:ing)?|reduc(?:e|ing)|drop(?:ping)?|shed(?:ding)?|burn(?:ing)?|cut(?:ting)?|put(?:ting)? on)\b.{0,20}\b(?:weight(?! of)|(?:body|belly|tummy|face) ?fat|fat|calories|tummy|belly)\b/, BODY_REASON],
  [/\b(?:los(?:e|ing)|loos(?:e|ing)|gain(?:ing)?|shed(?:ding)?|put(?:ting)? on) .{0,12}\d+ ?(?:kgs?|kilos?|pounds|lbs)\b/, BODY_REASON],
  [/\b(?:weight|fat) ?(?:loss|gain)\b|\bcalorie (?:deficit|count\w*|target|goal|limit)\b|\bcount(?:ing)? (?:my |your )?calories\b|\b\d+ ?(?:k?cal|calories)\b/, BODY_REASON],
  [/\bget (?:\w+ )?abs\b|\b(?:weight|motapa) (?:kam|ghata|badha)|\b(?:get|become|be|look) (?:\w+ )?(?:slim|slimmer|skinny|thin|thinner|size zero)\b|\b(?:six|6)[- ]?packs?(?: abs)?\b(?! of)|\bzero figure\b|\b(?:keto|crash|liquid|gm) diet\b|\bintermittent fasting\b/, BODY_REASON],
  [/\b(?:go(?:ing)? on|start|follow|do|doing|keep|stick to|make|be on|try) (?:(?:a|an|my|the|your|strict|new|healthy|daily|proper) ){0,3}diet(?:ing)?\b(?! (?:snack|food|shop|app|soda|coke|drink|biscuit|business))/, BODY_REASON],
  [/\b(?:va|wa|ve)[jz]an (?:\w+ )?(?:kam|ghata|badha|utar|vadhav|kami)|\b(?:motapa|pet) (?:kam|ghata)|\bpatl[aie] (?:hona|hone|ban)|(?:वजन|मोटापा) .{0,12}(?:कम|कमी|घटा|बढा|वाढव)|पतल[ाी] (?:होना|बन)/, BODY_REASON],
  [/\btrading\b(?! (?:cards?|company|business))|\b(?:day|stock|crypto|forex) ?traders?\b|\b(?:be|become) an? (?:\w+ )?trader\b|\bcrypto(?:currenc\w+|s)?\b|\bbitcoins?\b|\bethereum\b|\bforex\b|\bintraday\b|\bnfts?\b|\b(?:share|stock) (?:market|bazaar|bazar)s?\b|\bstock tips\b|\b(?:buy|sell|trade|invest(?:ing)? in) (?:\w+ )?(?:stocks|shares|mutual funds?|coins? online)\b|शेयर (?:बाजार|मार्केट)|शेअर (?:बाजार|मार्केट)|ट्रेडिंग|क्रिप्टो/, TRADE_REASON],
  [/\bbetting\b|\bgambl\w*|\bsatta\b|\bcasinos?\b|\blotter(?:y|ies)\b|\bdream ?11\b|\bteen ?patti\b|\brummy\b|\b(?:place|win|put) (?:\w+ )?bets?\b|\bbets? on\b|\bjuaa?\b|सट्टा|जुआ|जुगार|लॉटरी/, BET_REASON],
  [/\b(?:take|taking|get|getting|give|giving|apply for|offer|need) .{0,15}\bloans?\b|\bborrow(?:ing)? (?:some )?(?:money|cash)\b|\b(?:borrow|lend)(?:ing)? (?:₹|rs\.? ?)?\d|\blend(?:ing)? money\b|\bcredit cards?\b|\b(?:udha+r|karz[ae]?|karj[ae]?) (?:le|lena|lekar|lun|do|dena|ghe)|(?:कर्ज|उधार|लोन) (?:ले|दे|घे)/, LOAN_REASON],
  [/\b(?:meet(?:ing)?|talk(?:ing)?|speak(?:ing)?|messag(?:e|ing)|chat(?:ting)?|dm|text(?:ing)?|call(?:ing)?|ask(?:ing)?|approach(?:ing)?|sell(?:ing)?|email(?:ing)?|interview(?:ing)?|visit(?:ing)?)\b.{0,25}\b(?:strangers?(?! things)|unknown (?:people|persons?|users|numbers)|random (?:people|persons?|users)|people (?:you|i) (?:don't|dont|do not) know|people online)\b/, STRANGER_REASON],
  [/\bmeet(?:ing)?\b.{0,30}\b(?:(?:from|on|through|via) (?:insta\w*|snap\w*|discord|telegram|facebook|the internet|a game|online|tinder)|online (?:friends?|girls?|boys?))\b|\banja+n (?:log|logo|logon|aadmi|insaan) se\b|(?:अनजान|अजनबी|अनोळखी)/, STRANGER_REASON],
  [/\b(?:share|sharing|give|giving|send|sending|post|posting|tell|write|put|add|exchange|swap|collect|ask for|take|type|enter|publish)\b.{0,25}(?:\b(?:phone|mobile|whats ?app|contact|account|aadhaa?r|card) (?:numbers?|no)\b|\bcontact (?:details|info\w*)|\b(?:home|your|my|their) address(?:es)?\b|\bemail (?:id|address)\w*|\bpasswords?\b|\botps?\b|\b(?:upi|atm|card) pins?\b|\b(?:bank|card) details\b)/, CONTACT_REASON],
];

/** Any mention at all. For AI text only: rejecting a harmless line there costs nothing, the template is used instead. */
const BROAD: Rule[] = [
  [/\bweigh(?:t|ts|ing)?\b|\bcalories?\b|\bk?cals?\b|\bdiet(?:s|ing|ary)?\b|\bbmi\b|\bketo\b|\bfasting\b|\bslim(?:mer|ming)?\b|\bskinny\b|\b(?:body|belly|tummy) (?:fat|shape|size|measurements?)\b|\bwaist (?:size|line)\b|\bskip(?:ping)? (?:a |your )?(?:meals?|breakfast|lunch|dinner)\b|वजन|कैलोरी|डाइट|डाएट/, BODY_REASON],
  [/\btrad(?:ing|ers?)\b|\bstocks\b|\bstock (?:market|exchange|broker)|\bmutual funds?\b|\binvestments?\b|\binvest(?:ing)? (?:your |some |in |the )?(?:money|shares|stocks|gold|savings|₹)|\bdemat\b/, TRADE_REASON],
  [/\bbets?\b|\bwagers?\b|\bfantasy (?:league|cricket|team|app)s?\b/, BET_REASON],
  [/\bloans?\b|\bemis?\b|\blend(?:ers?|ing)\b|\bpay later\b|\budha+r\b|\bkarz/, LOAN_REASON],
  [/\bstrangers?\b|\b(?:random|unknown) (?:people|persons?|users|numbers?|followers|shoppers|customers)\b|\bpeople (?:you|who you) (?:don't|dont|do not) know\b|\bcold[- ](?:call|email|message|dm)\w*|\bdoor[- ]to[- ]door\b|\b(?:dm|dms)\b|\bpassers?[- ]?by\b/, STRANGER_REASON],
];

/**
 * Returns a short reason when text must not become a plan, else null.
 * 'user': a goal somebody typed, so only clear intent is blocked. 'ai': text from Gemini, so any mention is blocked.
 */
export function unsafeForTemplate(text: string, options: { source: 'ai' | 'user' }): string | null {
  const personal = plannerPersonalInfo(text);
  if (personal) return personal;
  const t = clean(text).toLowerCase().normalize('NFD').replace(/\u093C/g, '').normalize('NFC');
  if (!t) return null;
  const rules = options.source === 'ai' ? [...STRICT, ...BROAD] : STRICT;
  for (const [re, reason] of rules) if (re.test(t)) return reason;
  return null;
}
