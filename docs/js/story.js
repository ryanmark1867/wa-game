/* Words people say. Kept apart from the rules so it is easy to add jokes. */
const STARS = {
  prima: { tint: '#ea4b8b', theme: 'pop', need: 75, rounds: 4,
    hi: ["Oh, 'ello, darling. I'm frightfully busy being iconic.", "Do excuse the accent, guv'nor. It comes and goes. Like my cousin Dale, in Saginaw."],
    mood: {
      vain: ["Everyone's always looking at me. It's exhausting. Are you looking at me? You should be.", "Do you like the hat? It's a fedora. I invented hats."],
      bored: ["*yawn* Nobody's made me laugh since Lansing. I mean London.", "I say, this is duller than a wet weekend in Kalamazoo."],
      suspicious: ["And what exactly do you intend to DO to my song, Mister Accordion?", "My manager says parody people are just burglars with rhyming dictionaries."],
      greedy: ["Fedoras don't buy themselves, love. What's in it for me?", "Cone-shaped things are very expensive to manufacture, you know."],
      sentimental: ["Sometimes I miss Michigan. I mean... Mayfair. *sniff*", "My nana used to sing to me. In her Buick."] },
    yes: "Oh, go on then. Make me look fabulous, or I'll have you beheaded. Is that still a thing?", no: "Absolutely not. Cheerio. Toodle-pip. Go Lions." },
  hare: { tint: '#5a2a6a', theme: 'rock', need: 72, rounds: 4,
    hi: ["DUDE. Welcome to the warren! Don't step on Fluffy. He's the drummer.", "We've been partying since Easter! That's, like, our Super Bowl!"],
    mood: {
      vain: ["Check out this hair, man. Four cans. PER EAR.", "People say we're the best-looking rock band under two feet tall."],
      bored: ["Tour's so dull, bro. Bus, stage, carrot. Bus, stage, carrot.", "We already chewed through the TV cable. Got any jokes?"],
      suspicious: ["Hold up. Last guy who said 'trust me' pulled us out of a HAT.", "You're not from a cosmetics company, are you, man?"],
      greedy: ["We got forty-one kids, dude. EACH.", "Know what organic lettuce costs on the road?"],
      sentimental: ["My mom had two hundred of us. And she came to every recital. *thump*", "Sometimes I look at my own foot and I think... lucky."] },
    yes: "ROCK AND ROLL! Do it, dude! Hop to it! Get it? HOP? ...We wrote that one.", no: "Not cool, man. *thump thump thump* That means leave." },
  rapperz: { tint: '#c23a2a', theme: 'rap', need: 74, rounds: 4,
    hi: ["Yo, it's Rapper One!", "And I'm Rapper Two! We're Two Rapperz, and we came to count to two!"],
    mood: {
      vain: ["Peep the bowlers. Hand-steamed. By a professional steamer.", "Who's the freshest duo in this dressing room? Take your time."],
      bored: ["Sound check took nine hours. It's two mics, man. TWO.", "Say something funny. We rhymed all day, our mouths are tired."],
      suspicious: ["You ain't gonna make us look foolish? We wear hats for a living.", "What's the angle, accordion man? There's always an angle."],
      greedy: ["Laces cost money. That's why we don't use none.", "These tracksuits are dry clean only. You feel me?"],
      sentimental: ["Our moms sewed these tracksuits. By hand. In Queens.", "Before we were two rapperz... we were just one rapper each."] },
    yes: "Aight, you got it! He's got it! We both said it! That's how you know!", no: "Nah. And also: nah. That's one from each of us." },
  memeo: { tint: '#3a7a9a', theme: 'wave', need: 70, rounds: 4,
    hi: ["GREETINGS. WE ARE FIVE NORMAL MEN FROM AKRON.", "PLEASE STAND BEHIND THE YELLOW LINE. IT IS FOR THE POTATO."],
    mood: {
      vain: ["THE HATS CONCENTRATE OUR ENERGY. DO YOU ADMIRE THE HATS.", "OUR JUMPSUITS ARE RATED FOR MOST SPILLS. MANY FIND THIS ATTRACTIVE."],
      bored: ["WE HAVE NOT EXPERIENCED HUMOR SINCE 1977. PROCEED.", "TELL US A JOKE. WE WILL SIMULATE LAUGHTER. HA. READY."],
      suspicious: ["EXPLAIN YOUR PURPOSE. USE SHORT WORDS. NO SUDDEN POLKA.", "ARE YOU FROM THE GOVERNMENT. BLINK ONCE."],
      greedy: ["RUBBER IS NOT FREE. STATE A FIGURE.", "WE REQUIRE FUNDS FOR THE MACHINE. DO NOT ASK ABOUT THE MACHINE."],
      sentimental: ["GARY'S MOTHER PACKS OUR LUNCHES. WE LOVE GARY'S MOTHER.", "WE FEEL A WARM SENSATION. IT MAY BE A LEAK. IT MAY BE FEELINGS."] },
    yes: "PERMISSION GRANTED. YOU MAY NOW DEVOLVE. THIS IS A SMILE.", no: "REQUEST DENIED. RELEASE THE POTATO." },
  harry: { tint: '#2a8a9a', theme: 'slow', need: 86, rounds: 5,
    hi: ["Hello, hello. Sit down, lad. This reminds me of a story. It was 1964. Or '65. Was it '64? There was a dog in it.", "...and that, my boy, is how I came to own the ferry. Now, what was it you wanted?"],
    mood: {
      vain: ["They say this is a young man's suit. Would you say it's a young man's suit?", "Some critics said the eleven-minute version was too long. What do you say?"],
      bored: ["I've had tea with three popes, you know. Not one of them could tell a joke.", "Everyone's so serious nowadays. We used to laugh. There was a walrus, once."],
      suspicious: ["You young fellas all want a piece of the old catalogue. Why should I trust you?", "Last chap who asked turned me ballad into a cat food advert."],
      greedy: ["Got four ex-wives and a castle with damp. You understand me.", "Always read the contract, lad. I didn't. That's how I lost Tuesdays."],
      sentimental: ["I wrote that one for me mum, you know. She never cared for it.", "The lads and me, before the fame, in the back of that van... it was a smelly van."] },
    yes: "You've a good heart, lad. Go on. Take the song. It's very long, mind, bring a trolley.", no: "No, I don't think so, son. But it reminds me of another story. It was 1966..." }
};
const BEST = { vain: 'flatter', bored: 'joke', suspicious: 'honest', greedy: 'cash', sentimental: 'mama' };
const TACTICS = {
  flatter: { t: 'Pour on the flattery', s: 'Works on egos', say: { prima: "I have never seen anyone wear a hat so... on their head.", hare: "I could hear your hair from the parking lot.", rapperz: "You two are the best two of anything I've ever counted.", memeo: "Your hats are extremely stacked.", harry: "You don't look a day over the Magna Carta, sir. I mean that nicely." } },
  joke: { t: 'Crack a joke', s: 'Risky, but it is your trade', say: { prima: "Why did the accordion player cross the road? He was asked to.", hare: "What do you call a rabbit with a hit record? Hip-hop. Wait, wrong room.", rapperz: "Knock knock. Who's there? Polka. Polka who? Exactly.", memeo: "Two atoms walk into Ohio. They decompose.", harry: "My agent says I'm outstanding in my field. He left me in a field." } },
  honest: { t: 'Be straight with them', s: 'Explain exactly what you will do', say: { any: "Cards on the table: I only parody songs people love. If I'm making fun of anybody, it's me. You get the credit and a cheque." } },
  cash: { t: 'Slide over $3K', s: 'Costs $3K whether or not it works', say: { any: "I happen to have an envelope here. It fell out of my accordion. Several times." } },
  mama: { t: 'Tell them about Mama Sal', s: 'Go for the heart', say: { any: "My mama raised me on her own. She invented correction fluid so I could make mistakes. She cried when she heard your song." } }
};
const REACT = {
  good: { prima: "Ooh! You ARE a clever little sausage!", hare: "HAHA! This guy gets it! *thump thump*", rapperz: "Yo! Okay! OKAY! He's alright!", memeo: "OUR DIALS HAVE MOVED TO THE RIGHT.", harry: "Ha! That's lovely, that is. Reminds me of George. Or Ringo. Or the dog." },
  ok: { prima: "Hmm. Quite. Go on.", hare: "Uh, sure, man. Whatever.", rapperz: "Mm-hm. We're listening.", memeo: "NOTED. FILED. SHREDDED.", harry: "Aye, well. Fair enough, I suppose." },
  bad: { prima: "How perfectly ghastly. Ew. I mean, 'ew' in British.", hare: "Not cool, dude. My ears went down.", rapperz: "Did he just...? He just did. Wow.", memeo: "INCORRECT. A SMALL ALARM IS SOUNDING IN GARY.", harry: "Ooh, no. No, lad. That's put me right off me biscuit." }
};
const TICKER = ["Man solves cube, wife leaves", "Shoulder pads now visible from space, says NASA", "Local video store fines man $4,000 for not rewinding", "Scientists: hairspray hole 'actually quite pretty'", "Mall declared 51st state", "Aerobics instructor still going, authorities concerned", "New soda formula 'exactly as brown as before'", "Area teen says phone cord 'can almost reach the bathroom'", "Leg warmers recalled after ankles overheat", "Computer with 64K memory 'all anyone will ever need', says man with 64K computer", "Pac-shaped man eats 240 dots, blames ghosts", "Moon still there", "Fondue injures nine", "Break-dancer stuck, crowd applauds", "Waterbed owner feeling a bit seasick", "Mustache shortage enters third week", "Dow Jones up, Dow Smith down", "Telephone answered; it was for Karen", "Neon now considered a neutral", "Walkman user struck by quiet car, enjoyed the song"];
const SCANDALS = {
  prima: ["PRIMA DONNA NOT BRITISH", "Birth certificate shows singer is from Michigan. Britain 'relieved'."],
  hare: ["ROCK BAND IN LETTUCE BUST", "Hare Metal found asleep in farmer's field. Farmer was named McGregor."],
  rapperz: ["TWO RAPPERZ: IS IT ACTUALLY THREE?", "Third man seen in tracksuit. Mathematicians called in."],
  memeo: ["MEME-O REVEALED TO BE NORMAL", "Hazmat suits found to contain five accountants. Fans 'devastated'."],
  harry: ["HARRY LIVERPOOL FROM LEEDS", "Ballad legend 'only went to Liverpool once, for shoes'."]
};
const PUNS = [
  ["I used to play the accordion professionally...", ["but there was too much squeezing for the money.", "and then I stopped.", "because of the war."]],
  ["My doctor told me to watch my drinking...", ["so now I do it in front of a mirror.", "and I said okay.", "he is a nice doctor, Dr. Phillips."]],
  ["I opened a bakery for musicians...", ["everything has a good roll and a flat bun.", "it sells bread to musicians.", "bread is made from wheat."]],
  ["My cassette player is on a diet...", ["it keeps eating tapes, but only the thin ones.", "electronics are fascinating.", "I bought it at the mall."]],
  ["I asked the librarian for a book on polka...", ["she said, 'It's under self-harm.'", "it was a red book.", "libraries are free."]],
  ["I dated a girl who played the triangle...", ["but it was just one ting after another.", "she had brown hair.", "triangles have three sides."]],
  ["A clown held the door for me...", ["it was a nice jester.", "I walked through it.", "doors are useful."]]
];
PUNS[4] = ["I asked the librarian for a book on polka...", ["she said, 'Two steps to your left.'", "it was a red book.", "libraries are free."]];
const TOPICS = ['microwave dinners', 'jury duty', 'my cat', 'the dentist', 'aerobics', 'garage sales', 'the mall', 'phone cords', 'casserole', 'leg warmers', 'airline food', 'the VCR clock'];
const FUNNY = /chees|pizza|pickle|ham|spam|sausage|burrito|taco|donut|potato|gravy|butter|bacon|noodle|meatball|tuna|mayo|bean|cake|pie|yogurt|sandwich|sock|pants|underwear|toupee|wig|moustache|mustache|nose|butt|belly|toe|toilet|plunger|mom|mama|uncle|aunt|cousin|dentist|doctor|lawn|mower|minivan|bus|cat|dog|goat|chicken|llama|hamster|pigeon|goose|duck|squirrel|monkey|weasel|accordion|polka|kazoo|coupon|mall|tax|irs|dmv|microwave|vcr|fax|beeper|robot|spandex|leg ?warmer|perm|hairspray|diet|jazzercise|aerobic|nap|snore|burp|fart|sneez|laundry|couch|fridge|refrigerator|wallet|parking|neighbo|boss|office|stapl|haircut|bald|elbow|knee|soup|salad|cereal|waffle|pancake|nugget|jell|fondue|gum/gi;

/* Recorded dialogue (snd/say). Most lines are spoken as written. Where a line holds a title, a price or a score,
   the recording leaves that part out. sayKey names the file; tools/record_lines.py makes the recordings from the same rules. */
const spoken = text => (/\u2060/.test(text) ? text.replace(/\u2060[^\u2060]*\u2060/g, ' ').replace(/\s+/g, ' ').trim() : text)
  .replace(/^"[^"]*"\? /, '').replace(/(owe Producerberg) \$[\d.,]+K?\./, '$1.').replace(/By \$[\d.,]+K?! /, '').replace(/\$[\d.,]+K?\. /, '').replace(/^\d+ percent[!?] /, '')
  .replace(/a parody of "[^"]*" today/, 'a parody of that exact song today').replace(/I have reviewed "[^"]*"\./, 'I have reviewed your little composition.').replace(/"[^"]*" hits the stores/, 'Your record hits the stores')
  .replace(/^HA! HAHAHA! "[^"]*"! (I hate how much I love it!).*$/, 'HA! HAHAHA! $1').replace(/^(It's OKAY, Sal! It's no lasagna, but it's OKAY!).*$/, '$1').replace(/^(What IS this, Sal\?).*$/, '$1 I need to lie down!').trim();
const sayKey = (who, text) => { let h = 2166136261; for (const c of who + '|' + spoken(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return who + '-' + h.toString(36); };
