/* Reactions that can come up several times in one meeting need a deeper pile. These are added to the groups in script-stars.js and script-crew.js. */
const STAR_BAD = {
  prima: `Ugh. That gave my pearls a rash.
I'm afraid I've gone temporarily deaf. On purpose.
Is there an adult with you?
You've made my tea go cold, and it was iced.
That's not how we do things in Buckingham... shire.
My fan has stopped fanning me. Look. She's in shock.
Shush. No, more than that. Shush.
I felt that in my corset, and not kindly.
What a thing to say to a person in gloves.
No, no, no. Back in your box, and take the box with you.
I've had warmer compliments from a parking meter.
One simply doesn't. One simply never has.
My butler would throw you out, if he weren't on his break.
Oh, how very Tuesday of you.
Somebody fetch my smelling salts. And my normal salt.
I'm going to blink slowly until you stop.
Darling, that was a crime. A small one, but still.
You've creased my mood.
I shall be telling my diary about this. In red.
Was there more, or was that the whole tragedy?
That's a no from my eyebrows.
I've worn itchy hats that were more charming.
Goodness. You just kept going, didn't you?
Even the wallpaper's embarrassed.`,
  hare: `Oof. Right in the whiskers.
Dude. My kids are in the next room. ALL of them.
That's a thumbs down, man. I don't have thumbs. That's how bad it is.
Lame, bro. Lame as a three-legged tour.
You're losing the room, man. And it's a really small room.
Whoa, whoa. Somebody cover the drummer's ears. Get a bigger blanket.
That was like biting into a wax carrot.
I'm gonna go chew on something till I feel better.
Aw, dude. I was rooting for you. Get it? Rooting? I'm sad now.
Nah, man. That vibe's got fleas.
You just killed my buzz and stepped on its tail.
Harsh, bro. Real harsh.
Kevin liked it. That's how I know it's bad.
My nose stopped twitching. It NEVER stops twitching.
That's hawk talk, man. That's how hawks talk.
Did the room just get smaller? I kinda want to dig.
No, dude. No. Rewind yourself.
That's gonna leave a mark on my fluff.
Not righteous, man. Not even left-eous.
I've had vet visits that were more fun.
You're scaring the bass player. He's under the amp.
Bad call, squeezebox. Bad, bad call.
Even my foot's disappointed, and it's usually pretty upbeat.
Boo, man. In a really high voice. Boo.`,
  rapperz: `Whoa. Somebody check on that joke. It ain't moving.
You just lost a point, and you didn't have a point.
Nope. Rewind the tape. Burn the tape.
He said that out loud. With his mouth.
That's a trip hazard, man. We both tripped on it.
My hat just turned around so it wouldn't have to look at you.
Is it too late to be one rapper? I wanna leave without him.
That was off the beat, off the street, and off my list.
Man, my grandma would throw a slipper at that.
You hear crickets? We didn't even bring crickets.
Oh no. Oh no no no. That's six no's. Three each.
That's colder than the pizza.
You were doing fine till you did that.
Who let him talk? Did you let him talk?
I'm folding my arms again. I had JUST unfolded them.
Naw. Take that back to the store.
We're gonna act like the bus went by.
You stepped on the groove, man. It's a suede groove.
My tracksuit just zipped itself up.
Ouch. For you, not for us.
Weak. Like tea made by a guy who hates tea.
That made my belt buckle dull.
You owe the room an apology. Start with the lamp.
Hard pass. Soft pass. Every kind of pass.`,
  memeo: `NO. THE CORRECT ANSWER WAS ANYTHING ELSE.
PLEASE REMOVE THAT REMARK FROM THE ROOM.
GARY HAS UNPLUGGED HIMSELF.
OUR ENTHUSIASM HAS BEEN RECALLED BY THE FACTORY.
THAT WAS LOUD AND ALSO WRONG.
WARNING. CHARM NOT FOUND.
THE GOOD TILE IS NO LONGER AVAILABLE TO YOU.
WE FELT A PINCH. NOBODY PINCHED US. IT WAS YOU.
THIS IS WHY WE WEAR GLOVES.
MORALE HAS DROPPED INTO THE BASEMENT. WE HAVE NO BASEMENT.
A SPRING HAS COME LOOSE IN THE FRIENDSHIP.
INVALID. INVALID. SLIGHTLY RUDE.
THE MACHINE HAS STOPPED HUMMING TO GLARE AT YOU.
YOUR SCORE IS A TRIANGLE. TRIANGLES ARE BAD.
PLEASE WAIT WHILE WE FORGET THAT.
THE GOGGLES HAVE FOGGED WITH REGRET.
YOU ARE NOW SITTING IN THE LESSER CHAIR.
GARY'S MOTHER WOULD NOT LIKE THAT. WE WILL NOT TELL HER.
THAT HAS VOIDED THE WARRANTY ON THIS CHAT.
SORROW LEVELS ARE AT KNEE HEIGHT.
WE HAVE STAMPED YOUR HAND. THE STAMP SAYS "HMM."
THAT WORD ORDER HURT US.
A FUSE HAS BLOWN. IT WAS THE KIND ONE.
TRY AGAIN. BUT NOT LIKE THAT. NOT EVER LIKE THAT.`,
  harry: `That's given me a stitch, and I've not moved.
Oh, lad. You were doing so well when you were quiet.
Me hearing aid's just switched itself off.
That's the sort of thing the bass player used to say. We left him in Luton.
I'll need another biscuit to get over that.
No. That's a rainy sort of a thing to say.
I've been heckled by sheep, son, and they were kinder.
You've put a draught in the room.
By heck. That curdled.
You wouldn't say that in front of me nan.
I'm not angry, lad. I'm just very, very old, and now I'm older.
That's a bum note, that is.
I felt me slippers go cold.
Have you ever thought of stopping?
That'll not do. That'll not do at all.
I've lost me place in me own story now. Look what you did.
There's a time and a place, lad. It's neither.
Ooh, that stung. Like nettles, but with a moustache.
The lamp and I are both disappointed.
I knew a parrot who said that. We gave him away.
I was going to offer you cake. I've put it back.
Well, that's flattened me custard.
You'll look back on that and wince. I'm wincing for you now.
No, son. Take that outside and give it a shake.`
};
const STAR_OK = {
  prima: `I've no notes. I've no applause, either.
That'll keep. Like a turnip.
Mm-hm. I was listening with one ear. The pretty one.
Perfectly plausible, darling. Pass me that grape.
You've said it, and now it's been said.
I suppose that's how regular people talk.
A fair point, plainly dressed.
Well, it didn't hurt.
I'm neither thrilled nor ill.
Go on. I'm giving you half a nod.
Noted, in very small writing.
That's a cardigan of an answer, love.`,
  hare: `Fair enough, bro. My ears stayed level.
Yeah, I can dig it. A shallow dig.
Hm. That's a two-whisker answer, man.
Okay, dude. That's just, like, information.
I'll sniff it over.
Not bad, not rad.
Uh-huh. Fluffy's thinking. That's what that face is.
You're all right, man. Keep hopping.
That's a side salad, dude. It's fine. It's a side salad.
Cool story, bro. Medium story.
I'm like, sixty percent ears on that one.
Sure. The burrow will discuss.`,
  rapperz: `We heard you. Both of us. In order.
That's a solid "huh."
I ain't mad at it. I ain't mailing it a card, either.
Put that one in the middle pile.
Okay, okay. The hat's level.
That's straight talk. No swing on it, but it's straight.
Mm. That's a sidewalk answer. It's flat, but it gets you there.
We'll circle back. He'll circle left, I'll circle right.
All right, that's one brick. Build the house.
It's a plain bagel, man. I'll eat a plain bagel.
Sounds like something a person would say.
You're standing on the line. Pick a foot.`,
  memeo: `YOUR STATEMENT HAS BEEN WEIGHED. IT WEIGHS SOME.
NO REACTION WAS SCHEDULED.
WE HAVE NODDED INTERNALLY.
THE MACHINE SAYS "PERHAPS." IT OFTEN SAYS "PERHAPS."
LOGICAL. SLIGHTLY DUSTY. LOGICAL.
WE HAVE PLACED THAT ON THE MIDDLE SHELF.
NEITHER WARM NOR COLD. LIKE GARY.
STATEMENT RECEIVED. HAT LEVEL UNCHANGED.
WE WILL TELL THE POTATO. IT WILL NOT BE EXCITED.
TRUE. ALSO SHORT. WE LIKED THE SHORT.
THE DIAL WOBBLED AND WENT BACK TO SLEEP.
THAT WAS A NORMAL THING TO SAY. SUSPICIOUSLY NORMAL.`,
  harry: `Right. Aye. I'll put that with the others.
That's one way of looking at it. There's a window, too.
I dare say. I've not dared much lately.
You're not wrong, lad. You're not a sunrise, either.
Well, there we are, then.
I heard a fella say that on a tram once.
It's a start. I've started many a thing.
That's plain bread, that is. I don't mind plain bread.
Mm-hm. Mind if I shut me eyes while I consider it?
You could be right. The clock's right twice a day.
That went in one ear, and it's having a look round.
Aye, all right. We'll see where it wanders.`
};
const DEEPER = [ // [who, words from the original line, more]
  ['mama', "Don't you use that tone", `Take that back, or no pudding till you're fifty.
I have photographs, Salvatore. Of the bath. I'll send them to the papers.
Are you hearing yourself? Because the Pope can. He's on the wall.
You'll be the death of me, and I've already picked the dress.
That's a very big mouth for a boy in my chair.
Excuse me? EXCUSE me? I'm turning off the stove for this.
I should charge you for the seat.
My blood pressure just sat down next to me.
Don't smile. It wasn't funny. Don't make ME smile.
You were a sweet baby. What happened? Was it the accordion?
I'm going to count to three. In Italian. Slowly.
One more like that and I'm knitting you a very ugly sweater.
The saints are covering their ears.
Go and stand outside, and come in again as somebody nicer.
You got that from your father, and he can have it back.
I raised you with manners. Where did you leave them? On the bus?
That's going in my diary, next to what you did at your confirmation.
No wonder the plant's drooping.
You just lost the good fork.
I'm not angry. I'm chopping. There's a difference. It's small.
Your cousin Vinny never spoke to his mother like that. Look at him. He's got a boat.
I'm telling Mrs. Petrillo. She'll tell everybody.`],
  ['mama', "Mm-hm. Eat something", `Could be. Pass me that pot.
That's what they all say, and then they need a ride home.
Hm. My ears heard it. My heart's still deciding.
You've got good points. You've got one good point. Eat.
If you say so. You also said the hamster was sleeping.
I'll chew on it. You chew on that.
Not bad. Your uncle would've cried by now, but not bad.
Let me sit down. Okay. I'm sitting. Is there more?
I'm nodding, but it's about the bread. This is good bread.
So you say. Elbows off the table.
Maybe yes, maybe no, maybe more cheese.
That's half a reason. Where's the other half?`],
  ['mama', "Again with the hand out", `I hear the accordion on the stairs, and I hide my purse. Come in.
You look like a boy with a bill. Sit down. Who do we owe?
Oh! It's my son, the star. He's here to see his mother, the wallet.
Wait, let me put my teeth in. Okay. How bad is it?
I've got one hand on the rosary and one hand on the purse. Speak.
You've come for soup, or you've come for money. The soup's ready.
Don't kiss me yet. Tell me the number first.
Again? I just washed the floor from last time. Come, come, sit.
Let me guess. The music business needs a mother.
I told the ladies at bingo you'd be by. I've won a dollar on it.
You've got that walk. That's the "Ma, I need something" walk.
Did you eat? Eat first. Bad news goes down better with bread.`],
  ['mama', "No. Not this time. I love you", `No. I've looked in the purse, and all I found was a mint. Have the mint.
My heart says yes, but my heart doesn't pay the gas bill.
No, and I'm going to light a candle for you. A small one. They're expensive.
Not today. Today I'm a poor old woman with a very nice sofa.
No. Your grandmother said no to me, and look, I invented something.
I'm saying no with love. It's still a no, but feel how warm it is.
Salvatore, the well is dry. The well would like a phone call sometimes.
No money. But I've got nine jars of sauce with your name on them.
No. Ask the shouting man. He's got a fountain pen.
You'll thank me one day. Not today. Today you'll sulk. Here's a cookie.
I can't. I promised the church a new roof, and God asks nicer than you.
No, my love. Go outside and play. Play for people. With a hat.`],
  ['extra', "Is that an accordion? Here's five bucks", `I gave at the office. The office gave at me. Fine, here.
Is there a volume knob on you? No? Here's a dollar anyway.
My ex-husband played one of those. Take this. Learn from his mistakes.
You know any songs with an ending?
I'm not crying. I'm late. But that was kind of nice.
Here's two bucks and a mint. The mint's from the heart.
A pigeon just walked out on you, pal. That's rough. Here.
I've got a headache and a dollar. You can have both.
Hey, it's that guy! The guy! From the other platform!
I asked for peace and quiet, and the city sent you. Here's a quarter. Keep going.
That's the best thing I've heard down here. The other thing was a rat.
You play like nobody's listening. Somebody ought to tell you.`],
  ['chet', "In a cruel twist, a man called Weird Sal", `Adding insult to injury, there's an accordion involved. It's in stores now.
In lighter news, there's a comedy version of their hit out today. It isn't very light.
By coincidence, a man in a loud shirt has just released a joke about them. He seems nervous.
Asked to comment, parody singer Weird Sal said "uh-oh." His record's out today.
And if that weren't enough, somebody's rhymed about it. Today. With a polka beat.
Their biggest song also has a silly twin tonight. It's by a man named Sal.
Experts call it the worst timing since the ice cream truck at the funeral. Sal's record is out now.`],
  ['chet', "Sources describe a ghostwriter with a mirrored hat", `Police aren't involved, but one of them did hum a carol.
We've obtained a napkin. Handwriting experts say it's "mostly gravy."
A taxi driver recalls a passenger who paid entirely in sequins.
A trail of tinsel leads from Sal's door to an alley. It's June.
One witness heard a voice cry out for "one more rhyme for turkey."
Our sketch artist drew the suspect. It's just a very large hat.
We called the number on the lyrics. It was a pie shop.
A nearby raccoon has declined to comment.`],
  ['barb', "Rumours tonight that parody star Weird Sal", `He sings them. He squeezes them. But does he write them? Tonight, we ask rudely.
It's the question on everybody's lips, Chet. Who put the words on HIS lips?
A mystery in the music business tonight. The clues rhyme.
Fans of Weird Sal may want to sit down. We're told somebody else has been standing in.
There's talk of a secret pen, Chet. And it may not be Sal's.
Tonight, we investigate a moustache with something to hide.
Is Sal the brains, or just the bellows? Sources say bellows.
A shadow has fallen over the world of silly songs. It's quite a tall shadow, in boots.`]
];
for (const st in STAR_BAD) { STAR_MORE[st].bad += '\n' + STAR_BAD[st]; STAR_MORE[st].ok += '\n' + STAR_OK[st]; }
for (const [who, on, text] of DEEPER) { const g = CREW_MORE.find(c => c[0] === who && c[1].some(o => o.startsWith(on) || on.startsWith(o))); g[2] += '\n' + text; }
CREW_MORE.push( // how careers start and end
  ['mama', ["Salvatore! Take off your shoes."], `Salvatore! Is that you, or is somebody strangling a goose in my hallway?
You're home! Why is there an accordion? I thought we gave it to your cousin!
Shh! My stories are on. Okay, it's a commercial. What have you done to your lip? Is that a moustache?
Look who's up before noon! And dressed! And carrying a... oh, Salvatore. Not the squeezebox.`],
  ['sal', ["Nobody died, Ma. I'm going to be"], `Ma, I've decided. I'm going to change the words to famous songs, and people will pay me. I need a tiny bit of money to start.
It's my calling, Ma! Parody songs! I'll be on television! I just need somebody to believe in me, and also a cheque.
Ma, sit down. I'm not going to dental school. I'm going to sing about lunch. And I need a loan.
I'm going to be a star, Ma! The silly kind! But stars need seed money. That's what the book said.`],
  ['sal', ["Okay. I've got money, a label"], `So this is it. I've got a record deal and a sandwich. New chart's out in a couple of days. I should go and meet people.
I'm a recording artist! I should practise saying that. But first, there's time to make some friends.
Money, check. Label, check. Talent, pending. I've got a couple of days before I need a song. Who should I see?
A real label! A real desk! I'm not allowed to sit at it. I've got some free time before the new chart, though.`],
  ['band', ["Hey, are you the guy hiring?"], `Are you Sal? We're a band. We think. We came in the same van.
Hi! We saw your ad on a lamp post. We took the lamp post. Is that okay?
We heard you need a band. We've got instruments, and we know which end to hold.
Hey. We're looking for work. We've got no names, but we've got references. They're also blank.`],
  ['ike', ["You've got thirty SECONDS!"], `WHO are you? Who let you IN? Never mind! TALK! I'm having a HEART ATTACK at noon!
SIT! No, STAND! No, sit and TALK! I've got two phones ringing, and one's a SHOE!
You've got till I finish this SANDWICH, kid! I eat FAST! What's your ACT?
Another one with a MOUSTACHE! Make it QUICK! My chair's on FIRE! It's a small fire! GO!`],
  ['sal', ["Ike Producerberg! Eats a Goose"], `Ike Producerberg! Sank his boat on a juice iceberg! Is that anything?
Ike Producerberg! He'll never let a loose verb lurk! No? Hang on!`],
  ['sal', ["*HOOOOONK* That was the quiet"], `*HOOOOONK* Sorry! There was a moth in it!
*HOOOOONK* And that's just the warm-up! It's got a big brother!`],
  ['sal', ["I turn hits into funnier hits, Mr. Producerberg"], `People already know the tune, Mr. Producerberg. I just give them a reason to laugh at it.
Every hit gets sold once, sir. With me, it gets sold again, wearing a silly hat.`],
  ['ike', ["That's not a real SANDWICH!"], `That RHYMED! It nearly RHYMED! It was in the same STREET as a rhyme! SIGNED!
Nobody's EVER rhymed my name! They've only ever SPAT it! You're SIGNED!`],
  ['ike', ["My EARS! That's the worst thing"], `My WINDOW broke! I HATED that window! You're SIGNED!
The whole BUILDING heard that! They're applauding! Or EVACUATING! SIGNED!`],
  ['ike', ["Sell it TWICE? Kid"], `I don't understand it, but I heard the word "SOLD"! SIGNED!
That's the first SMART thing anybody's said in here since the CARPET guy! SIGNED!`],
  ['ike', ["Here's the deal! Make a million"], `Listen UP! A million bucks, and I'll put your FACE on the building! Three flops, and I'll put your face on the SIDEWALK! Go get me a HIT!
RULES! Make a million, you're a STAR! Flop three times, you're a STORY I tell at parties! Now go find a SONG!
Simple DEAL! One million dollars, you WIN! Three flops, you're back at your MOTHER'S! Go! Find a HIT! And close the DOOR!`],
  ['chet', ["Good evening. A man with an accordion has become"], `Tonight, a story with a moustache. Weird Sal has made one million dollars. No, I'm reading it right.
Good evening. History was made today, and it wheezed. Weird Sal is a millionaire.
Our top story. He sang about lunch, and lunch paid him back. Weird Sal has made his million.
Breaking news from the world of squeezing. A parody singer has made a million dollars. My own children will never respect me again.`],
  ['barb', ["Economists are calling it 'weird'"], `Accordion sales have tripled, Chet. Earplug sales are up nine hundred percent.
His mother says she always knew. She also says he looks thin.
Banks are asking him to please stop singing in the vault. Back to you, Chet.
Music teachers everywhere are said to be lying down in dark rooms.`],
  ['demento', ["Sal, in all my years of spinning"], `I've played nine thousand strange records, Sal, and tonight I crown a king! The greatest parody singer in the world! Mind the crown, it's a colander!
Wind up everything you own, dementites! We have a champion! There has never been a finer singer of the wrong words!
Sal, my boy, when they ask me who was the greatest of them all, I shall honk twice and point at you!
I knew it the day you walked in with that squeezebox! You're the greatest there's ever been, and the silliest, and that's the same thing!`],
  ['prof', ["I... concede. Your scansion"], `It pains me to say this on the air. Well done. There. I've said it. I shall need a cushion.
I came here to object. I find that I am... clapping. Somebody stop my hands.
I have torn up my review, sir. I've written a new one. It says "Oh, very well."
You've won. I've brought you my second-best bow tie. Don't look at me while I give it to you.`],
  ['demento', ["Congratulations on the money, Sal."], `A million dollars, Sal! Very impressive. Now, about the songs. Drop by some evening. Bring a pencil.
Well, you've filled your pockets, my boy. Come and see me, and we'll see about filling the records.
You've got the gold, Sal. I'm still waiting for the goofy. My door's open. It squeaks in B flat.`],
  ['mama', ["A million dollars! That's nice."], `A million! So now you can afford to call me.
Very good, Salvatore. I'm putting it on the fridge. Now wash your hands, it's nearly dinner.
A million dollars, and still with that shirt! Come here. I'm so proud I could burst. Have a meatball.`],
  ['kid', ["Aw, tough break, Sal."], `Shoot, Sal. You had a fella WRITIN' for you? I can't even get a fella to spell-check my truck!
Dang, buddy. They're sayin' you're a fake. If it helps, I'm real, and nobody likes that either!
Well, that's a cryin' shame. You want a job? I need somebody to hold the horn!`],
  ['ike', ["That's it, Sal! You're DROPPED!"], `You're DONE, Sal! FINISHED! I'm turning your office into a CLOSET! It WAS a closet! I'm turning it BACK!
It's OVER, kid! I've given you more chances than my DENTIST! Get out! Take the PLANT! It's DEAD!
DROPPED! Off the LABEL! I'm not CRYING! I'm SWEATING from my EYES! GO!`],
  ['mama', ["Their loss. Your room is just how"], `Come in, come in. Who needs them? I made soup. I made it when I heard the news. It's a big pot.
So you're not famous. You're still my son. Put on your slippers and play me something.
That man shouts too much. I never liked him. Your bed's made, and there's cake.`]
);
