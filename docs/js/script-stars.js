/* More lines for the five stars, one per row. They join the ones in story.js; see vary() in script.js for how they take turns.
   hi, five moods, yes, no, good / ok / bad reactions, stolen + changed (release day), stageyes / stageno, flatter (what Sal says to them). */
const STAR_MORE = {
  prima: {
    hi: `Oh, it's the squeezebox boy. Do sit. Not there, darling, that's my hat's chair.
Good evening, and welcome to London. Yes, I know we're in Cleveland.
You're late, darling. Or I'm early. One of us is terribly important.
Mind the doorway, love. My shoulder pads need a minute.
Cheerio! No, wait. That's goodbye, isn't it? Hullo, then.
Tea? It's only cola in a teacup, but one must keep up standards.
Oh, splendid, a visitor. I was just practising my curtsy on a lamp.
Come in, come in. Wipe your feet. Then wipe mine.
I've eleven minutes, darling. Then I must go and be photographed leaving.
Pip pip! I read that in a book about dogs, I think.
Is that an accordion? How frightfully... wide.`,
    vain: `I've had my portrait done. By me. In lipstick. On a bus.
My cheekbones have their own agent, you know.
I asked the mirror who's fairest. It asked for my autograph.
They've named a sandwich after me, darling. It's mostly garnish.
I don't follow fashion. Fashion follows me, at a respectful distance.
Eleven people fainted at my last concert. I counted. Then I fainted.
I've insured my eyebrows. Separately. They don't get along.
Which is my good side? Trick question, love. I'm a circle of good sides.
I walked past a statue today. It looked jealous.
Everyone's copying my gloves. I may have to start wearing hands.
I'm told I light up a room. The electrician was quite firm about it.`,
    bored: `If one more person shows me a pie chart, I shall scream in the key of G.
I've counted the ceiling tiles, darling. Forty. They haven't changed.
My last visitor talked about carpets. For an hour. He was selling carpets.
Do something. Anything. Fall over, if you must.
I haven't giggled since my hat caught fire.
Honestly, I'd pay good pounds for a decent chuckle. Pounds. That's our money.
Interviews, fittings, interviews. I'd kill for a pie in someone's face.
The highlight of my day was a wasp.
I'm so dull today I nearly read the contract.
Yawning is terribly common, darling, but here I go.
Cheer me up, would you? The last comedian explained his jokes.`,
    suspicious: `Hmm. You've got the face of a man with a hidden rhyme.
What are you scribbling? Is it about my accent? There's nothing about my accent.
Is this about my birth certificate? Who sent you?
I once trusted a man with a tambourine. Never again.
Tell me precisely what you want, and no accordion tricks.
You're not wearing a wire, are you? What's that wire? Oh, it's a strap.
Will I look silly? I'll not look silly. I've a very serious hat.
The last fellow said it was a tribute. It was about gravy.
Why are you smiling? Nobody smiles at me before lunch without a reason.
I've had this room swept for microphones. And crumbs.
Look me in the monocle and say what this is really about.`,
    greedy: `My hat bill alone could sink a yacht, darling. I've also a yacht.
Do you know what a butler costs? Mine's only on Tuesdays, and he's my cousin.
I've my eye on a small castle. It's inflatable, but still.
Exposure doesn't pay for gloves, sweetie. I buy them one at a time.
I never discuss money before tea. Oh look, I've finished my tea.
One's crown jewels don't rent themselves.
How lovely. And is there an envelope with that sentence?
My accountant says I'm very rich and also quite broke.
A favour? How sweet. Do they accept favours at the hat shop?
Talk is cheap, love. I'm not.
I'd do it for love, darling, but love doesn't take cheques.`,
    sentimental: `I found my first hat today. It was a bucket. I wept.
Do you ever ring home, just to hear the dog?
I sang in the church choir back in Flint. Flintshire. Flint-upon-Thames.
My mum still cuts out my pictures. She sends me the ones with bad hair.
Somebody played a lullaby in the lift. I've been useless since.
I once had a pony. Well. A neighbour. With a pony.
It's lonely at the top, darling. The echo's nice, though.
My gran made my first stage dress. It was curtains. The windows never forgave me.
I still have my school lunchbox. It has my real name on it. Forget I said that.
Funny, the smell of rain on a car plant. I mean a rose garden.
One misses a home-cooked meal. One's chef only does foam.`,
    yes: `Very well, you may borrow it. Bring it back with the corners tucked in.
Oh, you've worn me down, you odd little man. Do it. Do it fabulously.
I hereby knight thee Sir Squeezy. That's a yes, darling.
Permission granted, on fancy paper. It's a napkin, but it's embossed.
Yes, yes, a thousand times yes. Now somebody carry me to my chair.
Go on, have it. Just spell my name right. It's P, R, and the rest.
Jolly good. If it's funny, I was in on it. If it's not, I've never met you.
You've charmed me, you strange moustache. It's yours.
Fine! But I want a signed copy, and one of those bacon sandwiches you smell of.
By the power of this hat, I say yes.
Smashing! That means yes. I looked it up.`,
    no: `No, darling. It's nothing personal. It's entirely about you.
I'm afraid the palace says no. I'm the palace.
Not on your nelly. I don't know who Nelly is, but not on her.
Denied! Now fetch my swooning couch.
I think not. My hat thinks not, too.
Run along, love. The door's behind you, and so is your chance.
No, no, and in French, non.
I'd rather sing in Ohio. And I've sung in Ohio.
Sorry, sweetie. The answer's as flat as Lansing. As London.
Off with your head. Or just off. Off you go.
Request declined. My people will ignore your people.`,
    good: `Oh, I like that! Write it down, somebody! Not you, darling, somebody important.
Ha! I snorted. A British snort. Very refined.
Well, well. Aren't you a tonic!
Goodness, I felt that in my shoulder pads.
Stop it, you. No, don't. Carry on.
Now that's what I call manners.
You cheeky little teapot!
Oh, bravo! Bravo! Is it brava? Bravo!
Darling, you're wasted on accordions.
That's the nicest thing anyone's said since breakfast.
You do know how to talk to a legend.
Marvellous. I'm nearly smiling. Look closely.
Oh, you smooth old sausage roll.
I've gone all pink. It matches the drapes.
Where have you been all my tour?
I'll allow it. I'll more than allow it.
Ooh, that tickled my tiara.
Lovely stuff. Someone get this man a biscuit. A cookie. A biscuit.
You've a silver tongue and a tin moustache.
Right in the feelings, darling. Good shot.
Heavens! A person with taste!
I'm warming to you. Like a crumpet.
That's it, I'm charmed. Don't let it go to your head.`,
    ok: `Mm. I've heard worse. I've also heard better.
Noted, darling. By someone. Probably.
That's... a sentence, certainly.
I shall think about it while looking out of a window.
Fine, fine. Do continue, but faster.
Very sensible. How dreary.
I see. Or rather, I hear.
Quite reasonable. I do so hate reasonable.
We'll put that in the maybe hat.
Is that all? I was expecting a drum roll.
Adequate, love. Perfectly adequate.`,
    bad: `Oh dear. Somebody open a window.
I beg your pardon? I beg everybody's pardon.
That landed like a wet scone.
My left eyebrow has left the room.
Do you practise being this wrong?
I'm going to pretend a bus went past just then.
Blimey, no. That's me being polite.
I've gone right off you, and I was barely on.
Say that again and I'll faint on purpose.
How dreadful. My hat heard that.
Was that a joke, or did you sit on something?`,
    stolen: `You pinched my song! In broad daylight! In my own fake country!
Thief! Scoundrel! Somebody hold my gloves!
I said no, and I said it with an accent! How dare you!
That's my tune, you moustachioed magpie! I want it back, pressed and folded!
I shall sue you in two countries! One of them is Michigan!`,
    changed: `About that yes, darling. I've slept on it. It's now a no.
My astrologer says accordions are in retrograde. Terribly sorry.
I was in a generous hat yesterday. Today's hat is stricter.
I've reconsidered. The mirror and I took a vote.
One is allowed to change one's mind. I've changed three times since lunch.`,
    stageyes: `On stage? With my hat? Oh, go on. But I enter last.
Very well! But the spotlight and I arrive together.
A duet, darling? I'll sing. You can stand there and wheeze.`,
    stageno: `Share a stage? I don't even share a mirror.
With you? Darling, I've a prior engagement with not doing that.
On stage, next to that thing? It breathes!`,
    flatter: `Your Majesty, I would know those shoulder pads anywhere.
I've seen paintings that tried to look like you and gave up.
You walked in and my accordion stood up straight.
Is it hard, being the best-dressed person in every century?
Your accent is so British, I just apologised to a lamp.
If hats had a queen, she'd ask you for tips.
I don't want to stare, but my eyes signed a contract.
You make regular famous people look like substitute teachers.
You've got more star quality than the actual sky, and it's had practice.
I told my mama I was meeting you. She put on lipstick. She's in New Jersey.
That's not a glove. That's a hand wearing a crown.`
  },
  hare: {
    hi: `Bro! Come in! Watch the wires, we've been chewing them!
Whoa, a visitor! Everybody act natural! Not THAT natural, Fluffy!
Duuude. Wipe your paws. Hands. Whatever you've got.
Welcome backstage! That's a snack table. That WAS a snack table.
Hey, it's accordion dude! Pull up a hutch!
You made it! Sorry about the hole in the floor. We dug it. For fun.
Yo! Want some hairspray? It's an open can. It's always an open can.
Quiet, man, the bass player's hibernating. We told him rabbits don't do that.
Rock on, tall one! Is it still daytime out there?
Come in, come in! It's bigger inside. We have TUNNELS.
Hey, man! You smell like soup. That's a compliment, unless it's rabbit.`,
    vain: `Is my left ear sexier than my right? Be honest. They can both hear you.
We're on nine magazine covers, bro. One of them's about farming, but STILL.
I did a hair flip last night and took out a lighting guy.
My whiskers have a fan club. They get more mail than I do.
Feel this fur, man. Go on. That's triple conditioner.
Girls scream when I wiggle my nose. Guys too. Everybody screams.
These pants took two hours to get on. Worth it. Can't sit. Worth it.
They wanted us for a cereal box, dude. We were too good-looking for cereal.
I don't have bad angles, bro. I've checked. I own a lot of mirrors.
Somebody carved my face into a carrot. It's beautiful. I couldn't eat it. I ate it.
Ever seen a tail this fluffy on a guy this dangerous?`,
    bored: `Nine hours on a bus, man. We played I Spy. It was always road.
I'm so bored I started digging. That's Kansas down there.
Same hotel, same lettuce, same hotel lettuce.
Somebody make me laugh, or I'm gonna eat this couch.
We watched a guy tune a drum today. That was the good part.
Dude, even my foot's stopped thumping.
Our tour manager tells one joke. It's about gas mileage.
We've played checkers all week. Fluffy ate the checkers.
I've been staring at that wall so long we're kind of friends.
Got anything funny, man? The drummer fell asleep IN the drums.
Rock and roll's mostly waiting, bro. Nobody writes songs about the waiting.`,
    suspicious: `What's in the box, man? Is it a cage? It looks like a cage that sings.
You got a funny look, bro. Like a guy with a stew recipe.
Our last manager was a fox. Like, an actual fox. We should've known.
Why are you here, man? And why are you crouching? I'm small, I'm not DUMB.
Is this about the farmer? We don't know any farmer.
Hold it. Show me your sleeves. Magicians, man. Never again.
That's a real friendly smile you've got. TOO friendly. Ears up, guys.
What do you mean, "have fun with" our song? What KIND of fun?
Somebody told us you do weddings. What are you HIDING?
You keep saying "parody." Is that a kind of pie?
I'm smelling a trap, dude. I'm good at that. It's kind of our whole thing.`,
    greedy: `Hairspray's a dollar a can, man. We go through four hundred. A NIGHT.
We've gotta put sixty-two kids through college. That's just this spring.
Gas, guitars, gravel. It adds up, bro. We like gravel.
Our accountant's a tortoise. He says slow and steady. We say CASH.
You know what they charge for a tour bus with a garden in it?
We blew the advance on trampolines. No regrets. But no money.
Love your energy, man. Can we eat your energy? Can we pay rent with it?
Alimony, dude. Eleven ex-wives. It was a crazy April.
The label takes half, the manager takes half, and then we get the OTHER half.
Do you have any idea what a gold carrot costs? We have two.
We're artists, bro. Artists who accept envelopes.`,
    sentimental: `I called home today. It took an hour. Everybody wanted to say hi.
Our first gig was under a porch, man. Best acoustics we ever had.
I miss the old burrow. You could hear Mom thumping for dinner.
I still sleep with my first carrot, dude. It's mostly fuzz now.
My little brother just learned to hop. I missed it. I was in Tulsa.
My dad never said he was proud. He just thumped once. ONCE. But I knew.
Sometimes the crowd holds up lighters and I think, that's like stars, but hotter.
We used to share one blanket, man. All ninety of us.
My grandma knitted my first ear-warmers. She got the length wrong. Still wear 'em.
You ever look at a meadow and just... *sniff* ...lose it?
I wrote a song for my mom once. The label made it about motorcycles.`,
    yes: `YES! Do it, bro! Make it loud, make it dumb, make it LOUD!
All in favour, thump! *THUMP* That's a yes, dude!
You're one of us now, man! Here, have an ear!
Take it, dude! Play it till the neighbours move!
Aw, heck yeah! Fluffy's crying! He never cries! He's a drummer!
It's yours, bro! Just thank us in the liner notes, and also in the thank-yous!
Rock on, squeezebox! You've got the paw of approval!
Dude, we'd be honoured! Can we get tickets? Like, eighty?
We took a vote and it was ninety to one! Sorry about Kevin!
Totally, man! Shred that tiny piano!
Go for it! And if anyone asks, it was OUR idea and it was awesome!`,
    no: `No way, man. Back down your own hole.
Sorry, bro. The ears have spoken.
Nope! We're going underground on this one. Literally. Bye!
That's a hard pass, dude. Hard as last week's carrot.
We took a vote. It was ninety to one. You had Kevin.
Uh-uh. This song's our baby, and we have a LOT of babies.
Not happening, man. Fluffy, show him the tunnel.
Bummer for you, dude. It's a no. In four-part harmony.
We're gonna hop on out of this one.
No can do, squeezebox. Bad vibes. Whiskery vibes.
Negative, bro. Our lawyer's a badger, and he's MEAN.`,
    good: `Bro! That's so nice my nose is doing the thing!
Haha! Dude! Say it again, slower, I wanna tell my kids!
YES! This guy ROCKS! Quietly, but he rocks!
Whoa. That got me right in the fluff.
Aw, man, now I gotta hug somebody. FLUFFY!
Double thump for that one! *thump thump*
Totally righteous, accordion dude!
My ears just stood up on their own!
That's metal, man. That's so metal.
Okay, you can stay. You can have a pillow, even.
Dude, I laughed so hard I shed.
Now THAT'S what I'm talking about!
You're all right, for a guy with no tail.
Heh. Heh heh. HAAA! Okay, that was good.
Somebody give this man some lettuce!
Whoa, dude. You actually get us.
I felt that, bro. In my big feet.
Ha! Kevin fell off the amp!
That's beautiful, man. I'm gonna put that on a T-shirt.
Awesome! Do you do birthdays? We have a lot of birthdays!
Dude, where were you when we needed a singer?
High paw! Up here! Down here! No, LOWER, man!
You just made the whole warren smile!`,
    ok: `Yeah, okay, man. I guess that's a thing.
Huh. Cool. Kinda cool. Room temperature.
I hear ya, bro. I hear everything. It's the ears.
Eh. My foot twitched, but only a little.
All right, all right. Keep talking, I'm chewing.
That's fair, dude. Boring, but fair.
Sure, man. Put it on the pile.
Mm. We'll thump about it.
Okay. Not a yes. Not a trap, either.
I followed most of that, bro.
Cool, cool. Anybody got a carrot?`,
    bad: `Whoa, dude. Uncool. Super uncool.
Aw, man. You made Fluffy put down his sticks.
That stinks, bro. And I live in a hole.
Ears. Down. Both of them. Look what you did.
Was that supposed to be nice? I couldn't tell from down here.
Bogus, man. Totally bogus.
You just harshed the whole hutch.
Dude, read the burrow.
I've stepped on nicer things. BAREFOOT.
Nope. Nope nope nope. That's my hopping-away word.
My mom's gonna hear about that. All my moms.`,
    stolen: `Bro! You dug up our song without ASKING!
That's burrow burglary, man! It's the worst kind!
We said no! We thumped it! You HEARD the thump!
Not cool, tune thief! There are ninety of us, and we are ALL sad!
You took our riff, dude! Fluffy's been under the bed since noon!`,
    changed: `Hey, man, about that yes. We slept on it. In a pile. It's a no.
Bad news, dude. The drummer's mom doesn't like it.
We re-voted, bro. Kevin made a really good speech.
Yeah, so, our lawyer woke up. He's nocturnal. He says stop.
We got nervous, man. It's what we do. We're prey animals.`,
    stageyes: `On stage? TONIGHT? Dude, yes! We'll bring the fog and the cousins!
We're in, bro! But Fluffy gets a solo, and it's gonna be LONG!
Aw, a peace jam! Okay, man! Somebody tease my ears!`,
    stageno: `No way, man. We don't jam with song diggers.
On stage with that wheezy box? My ears would file a complaint.
Can't, bro. We're busy being mad at you.`,
    flatter: `Is it true your hair has its own tour bus?
You guys are the biggest band I've ever looked down at.
My accordion's in love with your bass drum. It's awkward for everybody.
I've met real thunder. It was fine. It wasn't you guys.
Your fur is so shiny I fixed my moustache in it.
You make other rock bands look like they're wearing slippers.
If ears were guitars, you'd be a whole orchestra.
You don't enter a room. You land on it.
I've never seen leather pants that small look that big.
I tried your hairstyle once. I got stuck in a phone booth.
Those are the most powerful feet in show business.`
  },
  rapperz: {
    hi: `Yo, look who squeezed in! Get it? Squeezed? Because of the box!
Welcome, welcome! One of us says hello! And the other one also says hello!
It's Two Rapperz in the place to be! This is the place! We checked!
Hold up, hold up. Hats on? Hats on. Okay, NOW come in.
Yo, it's the accordion man! Is that thing legal in Queens?
Pull up a crate! It's milk crates in here. We got a guy in milk.
One, two! One, two! That's not a sound check, that's roll call!
What's good, moustache? Don't scuff the floor, we dance on that.
Come on in, we were just arguing about who goes second!
Ayo! Visitor! Everybody cross your arms! Okay, looks good!
Step inside, my man! There's two chairs and we're in 'em!`,
    vain: `They put our hats in a museum, man. We went to visit. We cried.
You see this lean? That's nine years of leaning.
We got the cleanest sneakers in five boroughs. We carry them. We wear other sneakers.
Ask anybody who's the best. Ask him. Ask me. See? Unanimous.
People say, how do you both look THAT good? We take turns.
Even our shadows wear bowlers.
Look at that crease! You could slice bread on that crease!
We got a mirror each. Now we need a bigger bus.
Our autographs got their own autographs.
Go ahead, say it. We're the best-dressed duo since salt and pepper.
I polished my belt buckle so hard you can see TOMORROW in it.`,
    bored: `Four interviews today. They all asked how many of us there are.
We been in this room so long the pizza's got a birthday.
I'm out of rhymes for "orange," and I'm out of oranges.
Tell us something good, man. This guy's been telling the same story since Tuesday.
We counted the hats again. Still two.
The TV's broke. We been watching the microwave.
Got any jokes? The only comedy we get is his cooking.
Rehearsal ran long. We only got ONE song tonight. We rehearsed it all day.
We played rock paper scissors for three hours. It's a tie.
Man, even the echo in here sounds tired.
Somebody say something funny before I start folding laundry.`,
    suspicious: `Hold on. What's in the case? And what's in the OTHER case?
You smiling with your moustache but not with your eyes, man.
Last dude who said "it's just a joke" sold us a bridge.
You wanna change our words? We LIKE our words. We picked them.
Read us the fine print. Then read us the regular print.
Which one of us are you trying to fool? Because we can hear each other.
I'm watching you. He's watching you too. That's four eyes, minimum.
You from the hat police? Is there a hat police?
Break it down for us, nice and slow. And no humming.
Something's fishy, and it ain't lunch. Lunch was grilled cheese.
What do you WANT, man? Everybody wants something. We wanted chairs.`,
    greedy: `Two bowlers, two steamers, two hat boxes. You see where this is going?
We split everything fifty-fifty. So whatever you're thinking, think DOUBLE.
Respect is nice. You can't put respect in the parking meter, though.
Our manager took ten percent. Then he took the calculator.
You know what a gold chain costs? Now picture two. Now picture polish.
My landlord don't take rhymes. I tried. It was a good rhyme, too.
We love art, man. We also love rent.
This boom box eats twenty batteries a day. TWENTY.
A handshake's cool. What's in the hand, though?
Our moms want a dishwasher. EACH.
Every time we say yes for free, a sneaker gets a hole in it.`,
    sentimental: `We wrote our first rhyme on a lunch bag. My mom still packed a sandwich in it.
We met in second grade, man. He was sitting alone. So was I. That's two.
My grandpa gave me this hat. He said, don't sit on it. I sat on it once.
Saw some kids doing our dance on the corner today. Had something in my eye. Both eyes.
Before the bus, before the lights, it was just us and a bucket.
Remember the old block? They paved it. It was already paved. But still.
My moms came to every show. She danced too. She was better than us.
Every time I hear an ice cream truck, I'm seven years old, man.
We used to share one pair of good sneakers. Left foot, right foot.
Pops drove a bus for thirty years. Never missed a stop. That's rhythm.
He don't say it much, but he's my best friend. Don't tell him. He's right there.`,
    yes: `It's a yes from me! And it's a yes from him! That's a landslide!
You're cool with us, squeezebox! Go make it funny!
Granted! Stamped! Double stamped! We each got a stamp!
Yeah, man, take it! Just keep the beat, or the beat will come find you!
We approve this message! And we approve that moustache!
Go ahead and flip it! But flip it FRESH!
Two thumbs up! That's one thumb each! We're saving the others!
Deal! Shake his hand, then shake my hand, then shake HIS again!
All right, all right! You earned it! Put some mustard on it!
You got the green light! Both of them! It's an intersection!
Yes! And if your mom's proud, tell her two more people are proud!`,
    no: `No, man. We talked it over by looking at each other.
Can't do it. That's a double no with a hat on top.
Nope! Next! Is there a next? Then just nope!
We gotta pass. He passed to me, I passed to him, and nobody caught it.
It's a no, moustache. Roll that box on home.
Not today. Not tomorrow. Tomorrow's laundry.
Uh-uh. This beat's got a lock on it, and we BOTH lost the key.
Sorry, my man. You had one of us for a second there.
We're gonna say no, but in rhythm. No. No. No-no-no.
Thumbs down! That's one each! It's all we could spare!
The hats say no. We just work here.`,
    good: `Ohhh! He said it! Did you hear him say it? I heard him say it!
Ha! Okay! Moustache got jokes!
That's what's up! And that's also what's down! It's everywhere!
Yo, write that down! We're using that!
My man! OUR man!
See, that's respect. You see that? That's what it looks like.
Hold up, I gotta walk around the room for a second. Whoo!
He's funny! Why didn't you tell me he was funny?
Fresh! Fresh out the oven!
Okay, squeezebox! I see you! We both see you!
Hah! You got the hat to tilt! That hat NEVER tilts!
Now you're speaking our language! Both of them!
That was smooth. That was butter on a slide.
Point for the accordion! Somebody keep score!
You all right, man. You strange, but you all right.
Aw, come on! That was too good! Do it again!
Boom! Right on the one! And the two!
I'm not smiling. HE'S smiling. Okay, I'm smiling.
Say word! He said a bunch of words, and I liked ALL of them!
That's the realest thing I heard all week, and I read a cereal box.
Give him a crate! A GOOD crate!
Whoo! Fan me with the hat! Not THAT hat!
Get this man a tracksuit!`,
    ok: `Okay. Okay. We'll allow it.
Sounds legal. Sounds kinda legal.
One of us liked it. We ain't saying who.
That's a maybe, with a little sauce.
Aight. That's half a point. Quarter point each.
Hm. He's nodding, but he always nods.
Keep it moving, we're with you. Mostly.
Fair. Not fresh, but fair.
We'll take that under advisement. That's a big word for hmm.
I mean... it's a start. It ain't a finish.
You said it straight. That counts for something. Not a lot.`,
    bad: `Ooh. Ooh, no. Somebody turn that off.
You hear that? That's the sound of nobody clapping.
Man, the hats didn't deserve that.
That was so wack the boom box unplugged itself.
Do us a favour and un-say that.
Minus two. That's one from each of us.
Yikes. I'm embarrassed for all three of us.
Yo, did it just get cold in here?
Nah, man. Nah. That ain't it, and it ain't NEAR it.
My sneaker just untied itself, and it's got no laces.
I'm gonna look at the floor for a while.`,
    stolen: `You took our beat! We were STANDING on that beat!
Ayo, we got robbed by an ACCORDION! How do we even tell people that?
That's our rhyme, man! We had that rhyme since the lunch bag!
Yo! You can't just take it! There's two of us and we BOTH said no!
You did us dirty, moustache! And these tracksuits are DRY CLEAN ONLY!`,
    changed: `So, about that yes. It turned out we were both saying it to be polite.
We called our moms. Our moms said no. BOTH moms.
Yeah, we counted the votes again. One, two. It's a no.
Plans changed, man. We flipped a hat. It landed on no.
We heard you playing it in the hallway. We'd like our yes back.`,
    stageyes: `On stage? With the box? Aight, but we do the walking-on part!
We're in! He's in, I'm in, that's everybody!
Truce! But you're wearing a bowler, moustache!`,
    stageno: `Share a stage? It's crowded already! There's TWO of us!
Nah. We only battle people who plug in.
Can't do it, man. The hats are resting.`,
    flatter: `If I had two more hands, I'd clap for each of you separately.
You two finish each other's sentences like it's a relay race for geniuses.
I've seen one great rapper. I've never seen it happen twice at once.
Your hats have better posture than my whole family.
You make arithmetic look dangerous.
I'd ask who your tailor is, but I think it's destiny.
When you two walk, the sidewalk keeps the beat.
That's not a tracksuit. That's a tuxedo that can run.
Even your silence rhymes.
You two are the reason stereo has a left AND a right.
I ironed my shirt for this meeting. I've never done that. Look, there's a hole.`
  },
  memeo: {
    hi: `WELCOME, SOFT HUMAN. PLEASE SCAN YOUR LUNCH.
WE DETECT AN ACCORDION. PLACE IT ON THE MAT. GOOD MAT.
YOU HAVE ARRIVED DURING OUR SCHEDULED HAPPINESS.
HELLO. THIS IS GARY. THESE ARE ALSO GARY.
ENTER. DO NOT TOUCH THE RED BUTTON. IT IS A TOMATO.
STATE YOUR NAME, RANK AND FAVOURITE CASSEROLE.
GREETINGS FROM THE FUTURE. IT IS MOSTLY PARKING.
YOU ARE VISITOR NUMBER FOUR. THE OTHERS WERE ALSO YOU.
WE HAVE PREPARED A CHAIR. IT IS EXPERIMENTAL.
SAL UNIT RECOGNISED. MOUSTACHE WITHIN LIMITS.
BEEP. THAT WAS A GREETING. IT WAS NOT THE MACHINE. BEEP.`,
    vain: `OBSERVE OUR SYNCHRONISED BLINKING. WE REHEARSE IT.
OUR HATS HAVE FIVE LEVELS. MOST HATS HAVE ONE. DO THE MATH.
WE HAVE BEEN CALLED HANDSOME BY A LEADING CALCULATOR.
OUR BOOTS ARE IN PERFECT ALIGNMENT. YOU MAY GASP.
NO OTHER BAND IS THIS EASY TO WIPE CLEAN.
WE WERE VOTED BEST DRESSED AT THE TIRE FACTORY. TWICE.
OUR SHADOWS ARE RECTANGULAR. THIS TOOK YEARS.
PLEASE NOTICE THE GOGGLES. NOBODY HAS MENTIONED THE GOGGLES.
GARY HAS COMBED HIS EYEBROWS. RESPOND ACCORDINGLY.
WE ARE THE MOST SYMMETRICAL MEN IN OHIO.
OUR DANCE HAS ONE MOVE. IT IS THE CORRECT MOVE. ADMIRE IT.`,
    bored: `TODAY WE WATCHED PAINT. IT WAS ALREADY DRY.
OUR FUN GAUGE READS EMPTY. INSERT FUN.
WE HAVE ALPHABETISED THE SOUP. WHAT NOW.
GARY TOLD A JOKE IN MARCH. WE ARE STILL DISCUSSING IT.
MAKE A HUMOROUS NOISE. WE WILL RATE IT.
OUR ENTERTAINMENT TAPE IS JAMMED. YOU ARE THE BACKUP.
WE HAVE STARED AT THE WALL. THE WALL BLINKED FIRST.
BOREDOM IS AT NINETY PERCENT. PLEASE STAND CLEAR.
THE MACHINE HUMS ONE NOTE. WE KNOW THE NOTE. WE ARE TIRED OF THE NOTE.
REQUESTING ONE LAUGH. MEDIUM SIZE. NO ONIONS.
WE ONCE SAW A MAN SLIP ON A PEEL. WE WISH TO FEEL THAT AGAIN.`,
    suspicious: `YOUR PULSE IS MUSICAL. WHY.
WE HAVE QUESTIONS. QUESTION ONE. WHAT ARE YOU.
WHAT WILL YOU DO TO THE SONG. WILL IT FEEL IT.
THE LAST VISITOR WAS THREE CHILDREN IN A COAT.
YOU SAY "PARODY." OUR DICTIONARY SAYS "SEE: TROUBLE."
WE ARE RECORDING THIS CONVERSATION. WE ARE ALSO RECORDING LUNCH.
EMPTY YOUR POCKETS. SLOWLY. IS THAT A SAUSAGE.
YOUR SMILE HAS TOO MANY TEETH. EXPLAIN THE EXTRA TEETH.
SOMEONE HAS MOVED THE POTATO. WAS IT YOU.
DESCRIBE YOUR PLAN. USE DIAGRAMS IF AFRAID.
OUR TRUST LIGHT IS AMBER. IT IS NEVER AMBER.`,
    greedy: `THE LAB RENT IS DUE. THE LAB IS A GARAGE. IT IS GARY'S GARAGE.
GOGGLES COST NINE DOLLARS. WE HAVE TEN EYES.
FRIENDSHIP IS NOT ACCEPTED AT THE HARDWARE STORE. WE TRIED.
OUR BUDGET IS A POTATO. WE WOULD LIKE A SECOND POTATO.
WE CALCULATE A FAVOUR AT ZERO DOLLARS. THIS IS THE PROBLEM.
INSERT COINS TO CONTINUE. WE ARE SERIOUS. THERE IS A SLOT.
PLASTIC IS THE FUTURE. THE FUTURE IS EXPENSIVE.
THE MACHINE EATS QUARTERS. IT IS AN ARCADE MACHINE. WE HAVE SAID TOO MUCH.
OUR SPONSOR WAS A MOP COMPANY. THEY HAVE WITHDRAWN THE MOP.
WE ACCEPT CASH, CHEQUE, OR INDUSTRIAL TUBING.
KINDNESS NOTED. NOW THE OTHER THING. THE GREEN THING.`,
    sentimental: `WE FOUND A PHOTOGRAPH OF OURSELVES WITHOUT HATS. WE WERE SO YOUNG.
GARY'S FIRST ROBOT WAS A TOASTER. HE STILL VISITS IT.
TODAY A CHILD WAVED. WE WAVED BACK. THIS WAS NOT IN THE PROGRAM.
WE MISS THE TIRE FACTORY. IT SMELLED LIKE HOME.
OUR EYES ARE WET. THE GOGGLES ARE FILLING UP.
GARY'S FATHER BUILT OUR FIRST SYNTHESISER. IT WAS A LAMP. WE DID NOT TELL HIM.
WE HAVE SAVED EVERY BIRTHDAY CARD. THEY ARE FILED UNDER WARMTH.
SOMETIMES AT NIGHT WE REMOVE THE HATS AND JUST TALK.
WE ONCE HAD A DOG. IT WAS ANALOG.
THE MACHINE PLAYED A LULLABY. NOBODY PROGRAMMED A LULLABY.
GARY WROTE HOME. HIS MOTHER WROTE BACK. WE ALL READ IT. TWICE.`,
    yes: `YES. THE POTATO HAS SPOKEN.
APPROVAL PRINTING. PLEASE WAIT. IT IS A VERY SLOW PRINTER. YES.
YOU ARE COMPATIBLE. TAKE THE SONG AND ONE COMPLIMENTARY GLOVE.
WE VOTED BY BUZZER. ALL BUZZERS BUZZED. PROCEED.
ACCEPTED. YOU ARE NOW AN HONORARY GARY.
THE LIGHT IS GREEN. IT IS OUR ONLY GREEN LIGHT. YOU ARE WELCOME.
WE CONSENT. MAKE IT STRANGE. MAKE IT STRANGER THAN THAT.
AFFIRMATIVE. COMMENCE THE POLKA.
OUR HEARTS SAY YES. OUR PAPERWORK ALSO SAYS YES.
PERMISSION IS YOURS. DO NOT GET IT WET.
CONGRATULATIONS. YOU HAVE PASSED. GARY WILL VALIDATE YOUR PARKING.`,
    no: `NO. THE POTATO HAS TURNED AWAY.
ERROR. ERROR. THE ERROR IS YOU.
DENIED. PLEASE TAKE ONE PAMPHLET ON YOUR WAY OUT.
WE HAVE SIMULATED THIS PROJECT. EVERYONE CRIED. NO.
NEGATIVE. RETURN TO YOUR OWN DECADE.
THE BUZZERS ARE SILENT. THE SILENCE IS A NO.
ACCESS REFUSED. MIND THE STEP. IT IS ALSO REFUSING YOU.
YOUR APPLICATION HAS BEEN PLACED IN THE SHREDDER. IT WAS A GOOD SHRED.
WE DECLINE. THIS IS A FROWN.
NO. BUT WE ENJOYED YOUR SHOES.
THE LIGHT IS RED. IT IS A TOMATO, BUT THE ANSWER IS STILL NO.`,
    good: `HA. HA. HA. THAT WAS THREE HAS. A RECORD.
PLEASURE DETECTED IN SECTOR GARY.
THE POTATO IS GLOWING. IT HAS NEVER GLOWED.
CORRECT. YOU MAY STAND ON THE GOOD TILE.
OUR HATS HAVE RISEN ONE LEVEL.
WE ARE EXPERIENCING A SMALL PARADE INSIDE.
EXCELLENT INPUT. MORE INPUT.
GARY HAS DROPPED HIS CLIPBOARD. THIS IS PRAISE.
YOU HAVE ACTIVATED THE GRIN.
APPROVAL AT EIGHTY PERCENT AND CLIMBING LIKE A SQUIRREL.
BZZT. THAT WAS A HAPPY BZZT.
WE WILL REMEMBER THIS SENTENCE UNTIL TUESDAY.
SOMETHING MOVED IN MY CHEST. IT WAS MY HEART. IT IS NEW.
WE DID NOT KNOW HUMANS COULD DO THAT.
YOUR WORDS HAVE LUBRICATED THE MACHINE.
A GOLD STAR HAS BEEN ISSUED. WEAR IT INDOORS.
ALL FIVE OF US BLINKED AT ONCE. YOU ARE BLESSED.
WE WISH TO HIGH-FIVE. PLEASE HOLD STILL FOR TWENTY-FIVE.
GARY IS LAUGHING ON THE INSIDE. YOU CAN HEAR IT IF YOU PRESS YOUR EAR.
DELIGHT. DELIGHT. DELIGHT. THE BUTTON IS STUCK. DELIGHT.
WE SHALL NAME A VALVE AFTER YOU.
THIS EXCEEDS OUR FORECAST FOR YOU.
THE WARM SENSATION HAS RETURNED. IT IS NOT A LEAK.`,
    ok: `ACKNOWLEDGED. NO LIGHTS HAVE CHANGED.
THIS IS INFORMATION. WE HAVE A DRAWER FOR IT.
ACCEPTABLE. NOT TASTY, BUT ACCEPTABLE.
PROCESSING. PROCESSING. FINE.
YOUR ANSWER IS BEIGE.
GARY SHRUGGED. HE IS NOT INSURED FOR SHRUGGING.
THE NEEDLE TWITCHED. IT MAY HAVE BEEN THE WIND.
WE UNDERSTOOD MOST OF THE WORDS.
ADEQUATE. CONTINUE BEING ADEQUATE.
WE FEEL THE SAME AS BEFORE, BUT LATER.
RECEIVED. STAMPED. FORGOTTEN.`,
    bad: `ALARM. ALARM. IT IS A QUIET ALARM, BUT IT IS HURT.
THE POTATO HAS GONE COLD.
THAT SENTENCE HAS BEEN PLACED IN QUARANTINE.
OUR HATS HAVE LOST A LEVEL.
GARY REQUIRES A MOMENT. GARY REQUIRES A BLANKET.
WE HAVE CONSULTED THE CHART. YOU ARE OFF THE CHART. DOWNWARD.
THAT INPUT TASTED OF PENNIES.
REVERSE. REVERSE. PLEASE BACK OUT OF THIS CONVERSATION.
DISAPPOINTMENT IS LEAKING ONTO THE FLOOR.
WE HAVE NEVER USED THE BROWN LIGHT BEFORE. IT IS ON.
SMILE CANCELLED.`,
    stolen: `OUR SONG IS MISSING. WE SEE IT IN YOUR HAND.
YOU WERE DENIED. YOU PROCEEDED. THE FORMS WERE CLEAR.
THIEF UNIT DETECTED. RELEASE THE MELODY AND STEP AWAY.
THE MACHINE IS CRYING. IT IS CRYING QUARTERS.
YOU HAVE TAKEN OUR TUNE. WE COUNTED THEM. WE ARE ONE SHORT.`,
    changed: `UPDATE. OUR YES CONTAINED A BUG. IT IS NOW A NO.
THE POTATO SLEPT ON IT. THE POTATO HAS CONCERNS.
WE FOUND ANOTHER BUZZER. IT DID NOT BUZZ.
PERMISSION HAS EXPIRED. IT WAS A DAIRY PRODUCT.
GARY'S MOTHER HAS READ THE LYRICS. SHE HAS NOTES.`,
    stageyes: `STAGE ACCEPTED. WE WILL STAND VERY STILL AT THE CORRECT TIME.
WE WILL ATTEND. GARY WILL BRING THE SMALL SMOKE.
A SHARED PERFORMANCE. THIS IS WHAT HUMANS CALL FUN. PROCEED.`,
    stageno: `YOUR STAGE HAS SPLINTERS. WE ARE INFLATABLE IN PLACES. NO.
WE DO NOT SHARE OUTLETS WITH TUNE THIEVES.
INVITATION RECEIVED. INVITATION COMPOSTED.`,
    flatter: `You're the most aerodynamic band I've ever met.
I've never seen five men look so much like one good idea.
Those jumpsuits really bring out your goggles.
Your dance move is so good, I'm glad there's only one.
You're what robots want to be when they grow up.
If I were a potato, I'd want to be YOUR potato.
Scientists wish they stood in a line this straight.
Your hats look like a wedding cake that knows karate.
I can't tell which of you is Gary, and I mean that as a compliment to Gary.
You five are the future, and the future is very easy to mop.
You blink beautifully. All of you. At once.`
  },
  harry: {
    hi: `Ah, come in, lad. Mind the piano. Mind the other piano. That one's the good one.
Have we met? You've the look of a fella I knew in Hamburg. He was a sausage man.
Sit yourself down. I was just remembering something. It's gone now. It'll be back.
Now then! Is it Wednesday? It was Wednesday when I sat down.
Hello, son. You've caught me between naps. That's a lucky ten minutes.
Come in out of the rain. Oh, it's not raining. It was raining in the story.
Is that an accordion? We had one on the third record. You can't hear it. We buried it.
Oh, a visitor! Put the kettle on. No, you. I don't know where it is.
Evening, lad. Or morning. They look the same through these glasses.
I knew you were coming. Well, I knew somebody was. There's always somebody.
Pull up a stool, son. Not that one, there's a queen sat on it once. Different queen.`,
    hi2: `That reminds me of the time we played a lighthouse. Terrible crowd. Lovely light.
So there we were, no trousers, and the band starts up. Anyway, what can I do for you?
We'd a drummer who only knew one beat, you see. Best drummer we ever had.
And the vicar says, that's not my tambourine! Oh, how we laughed. You had to be there. I wasn't.
Three weeks on a boat with nowt but biscuits. That's where the slow one came from.
I wrote a song about a gate once. Nine verses. It never opened.
And that's why you never lend a goat to a bass player. Now, what's all this about?
We recorded it in a cupboard, for the echo. Turned out it was the neighbour's cupboard.
It rained for the whole tour. Even indoors. You don't get tours like that now.
So I said to the fella, that's no yellow boat, that's a taxi! ...What were we on about?
And from that day on, nobody touched the marmalade. True story. Mostly.`,
    vain: `They've put a plaque on me old school. It's in the wrong place, but it's a lovely plaque.
Me hair's the same as it was in '62, you know. Same hairs. Fewer of them.
There was a poll. Best ballad ever. I came first, third, and ninth.
They're doing a statue. I said, can you do the chin a bit younger?
I still fit me old stage boots. One of them, any road.
Do I look like a legend to you? The paper said legend. I cut it out.
I got a standing ovation at the dentist's. He'd finished, but still.
There's a rose named after me. It droops a bit, but it's very popular.
They play me songs at weddings and funerals, lad. That's both ends covered.
Some say I've still got it. I'd like to hear you say it, if you've a minute.
I had a portrait done in oils. It took a year. I got better looking as it went.`,
    bored: `It's been a long day, son. I've sat in three different chairs.
All they send me is lawyers. Not a chuckle in the lot of them.
Me biographer's asleep. He nodded off in 1958 and I hadn't the heart to wake him.
I've fed the ducks. I've fed them again. They're asking me to stop.
Nobody has a laugh in the studio now. It's all buttons.
Do you know any good ones? I've only the one about the parrot, and I've lost the parrot.
We'd custard pies in the old days. You always knew where you stood with a pie.
I've been knighted twice by mistake. Even that got dull.
It's all meetings, lad. I went to a meeting about the biscuits at the meetings.
I tried telling the cat a joke. He's heard it.
Cheer an old man up, will you? The telly's just snooker and weather.`,
    suspicious: `What's this parody business, then? Is it catching?
A fella once borrowed me chorus and brought it back with a dent in it.
You've a nice open face, lad. So did the chap who sold me the ferry.
What exactly do you mean to do to her? She's a delicate song. She's a bad knee.
I've been had before, son. I once bought a bridge. It was only half a bridge.
Now hang on. Are you a journalist? You've journalist's elbows.
They said they'd be gentle with the last one. It's on a carpet advert now.
I'm not daft, you know. I'm a bit daft. But not about songs.
Tell me straight, son. I've no patience for the wiggly version.
Me manager told me to say no to anyone with a moustache. He's got a moustache, mind.
Is there a catch? There's usually a catch. I was a fisherman for a week.`,
    greedy: `The castle roof's gone again. That's a ballad and a half, a roof is.
Do you know what a ferry costs to run? Neither did I. That's how they get you.
Me third wife got the piano. Me fourth wife got the stool. I play standing up.
I've eleven cousins, lad, and they've all got ideas.
The taxman sends me a card every Christmas. It's a bill, but there's a robin on it.
Sheep aren't cheap, son. People think, oh, it's just sheep.
They pay me in plaques. You can't eat a plaque. I've tried, for a bet.
Heart's in the right place, lad. It's me wallet that's lost.
I signed a contract on a beer mat once. The beer mat's still collecting.
I'd love to help. So would me bank manager. He's sat in that cupboard.
A song's like a cow, lad. Lovely thing, but somebody's got to buy the hay.`,
    sentimental: `Me dad whistled that tune while he shaved. He'd a lovely whistle and a terrible shave.
I went back to the old house. Somebody's put a door on it.
There was a girl at the bus stop, 1959. I never got her name. I wrote her nine songs.
We'd one coat between four of us. We took turns being warm.
I still set the table for the lads sometimes. They'd only be late.
Me auntie taught me three chords, and I've not needed another.
You never forget your first guitar. Mine had two strings and a mouse.
Me nan said, you'll never get anywhere with that racket. She was me biggest fan.
I hear the ships at night, and I'm a little lad again, with cold knees.
I kept every letter, you know. There was one from a girl in Peru. She'd the wrong address.
Do you still see your mum, lad? You should. They don't stay on the shelf forever.`,
    yes: `You remind me of me at your age. I was better looking. Go on, have it.
Aye, take it, lad. She's a good song. She likes a walk before bed.
Do you know what? Yes. I'd a story about why, but it's a yes.
You sat through the whole thing with the goat. That's more than the lads did. It's yours.
Go on, then. Make them laugh. We never did it enough.
You can have it, son. And take a scone. Take two, they're from March.
I like you. I don't know who you are, but I like you. Yes.
She's all yours. If she goes quiet in the middle, just wait. She's thinking.
Right you are. I'll sign it. Is this paper? Lovely. Is this a pen?
Yes, lad. Life's too short for a no. Me songs aren't, but life is.
Aye, go and have your fun with it. Send me one. I'll play it for the ducks.`,
    no: `I'll have to say no, lad. But stay for the end of the story. There's a twist.
Not this one, son. She's sleeping.
No. But I'll tell you who would've said yes. Me cousin Reg. He's no songs, mind.
I can't do it, lad. I'd never hear the end of it, and I like hearing the end of it.
It's a no, I'm afraid. Now, where was I? Ah, yes. The goat.
I had a feeling about you. It was wind. But it's still a no.
Sorry, son. I promised that song I'd look after her.
No, I'll leave it. That's what the lads said about the tambourine, and they were right.
Not today. Try me in the spring. Or in 1965.
I'm saying no, but I'm saying it slowly, so it'll take a while to sting.
It's no, lad. Take a scone for the road. Take the hard one.`,
    good: `Oh, that's grand! That's proper grand, that is!
Haha! I've not laughed like that since the roof came off the cavern!
You're a good lad. I said so to the lamp before you came in.
Aye! Aye, that's it exactly! How did you know?
Well, that's warmed me right through. Like soup, but talking.
Oh, that's tickled me. I'll be telling the ducks about that.
You've got the gift, son. Or you've got something.
That deserves a scone. Two scones. Butter, even.
Ha! I'll be stealing that one. It's only fair.
Now you sound like one of the lads.
Ooh, that's took me back. All the way back. I can smell the van.
Me mum would have liked you. She didn't like many.
Lovely. Say it again, on me good side.
That's the best thing I've heard all year, and I've a very good radio.
I'll drink me tea to that!
You've made an old man smile. Look, that's all me own teeth. Most of them.
By heck, that's nice. I may have a little weep.
Oh, you're a tonic, you are.
I wish I'd written that. I might say I did.
That's gone straight in the book, that has. Chapter nine.
Well said, lad. Somebody fetch him the comfy chair.
Hah! The cat's laughing. He's not laughed since the operation.
There's a song in that, you know. I'll have it done by August.`,
    ok: `Mm. Right you are. I think I followed that.
Fair do's, lad. Fair do's.
I've no quarrel with that. I've no great love for it, either.
Aye, that's sensible. Me second wife was sensible.
Is that so? Well, well. Pass the biscuits.
I'll give you that one. It's not much, but I'll give it you.
Hm? Oh, yes. Very good. I was thinking about a boat.
You put that plainly. I like plain. Plain's all right.
Aye, happen you're right. Happen you're not.
I'll have a think about it. I think slowly, mind.
That'll do, son. That'll nearly do.`,
    bad: `Oh, I don't care for that. That's gone down like a cold pie.
Now why would you go and say a thing like that?
We'd have thrown you off the van for that one.
That's soured me milk, that has.
No, no. That's not right, lad. Even the ducks would tell you.
I'll pretend I was asleep for that bit.
Eh? No. Give over.
I've had parking tickets with more charm.
You've upset the cat, and he's been through a lot.
That's not nice, son. I'd a warm feeling, and it's gone.
Dear me. I'll be needing a sit down, and I'm sat down.`,
    stolen: `You took her without asking, lad. She's not even got her coat.
Me own song, on the wireless, talking about dinner! I'd to turn the ducks around!
I said no, son. I said it slowly and everything.
There was a fella in '66 who did the same. We don't talk about him. I'll tell you all about him.
That's thieving, that is. I'd be furious, if I'd not just had me tea.`,
    changed: `I know I said yes, son. I said yes to the ferry and all.
Me cousins have had a meeting. They'd sandwiches. It's a no.
I found the original lyrics in a drawer. They looked up at me. I can't do it.
I dreamt me nan was cross. She'd a rolling pin. It's best we stop.
Did I say you could? I say all sorts of things. I told a man he could have Wales.`,
    stageyes: `On stage, tonight? Oh, go on. I'll bring me slippers.
Aye, let's have a sing. It'll be like old times, but with a wheeze.
I'll do it, lad. But I'm telling them about the goat first.`,
    stageno: `No, son. Me stage knees have retired.
Not with that contraption. It sounds like a goose with regrets.
I'll sit this one out, lad. I'll sit most things out.`,
    flatter: `Sir, your songs were playing when I was born. The nurse asked for one more verse.
You've forgotten more hits than I'll ever have, and you can hum them all.
They should put your face on money. The big money.
I've seen mountains with less history and worse hair.
You don't write songs, sir. You just let them out of the house.
My mama has your picture next to the Pope. You're a bit higher up.
You make the piano look like it was invented by you, personally.
If legends had a school, they'd name the gym after you.
Every love song since 1962 owes you lunch.
That's a very young man's suit, sir, on a very young man.
I'd stand in the rain to hear you sing the phone book. All of it. Even the plumbers.`
  }
};
