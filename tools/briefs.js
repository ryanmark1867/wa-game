// Production brief for every hit: how the original record sounds, and the key it is in. Describes eras, instruments and voices, never a real performer.
const V={prima:'bright, confident young female lead vocal, slightly nasal, playful, double-tracked chorus',hare:'gritty high-pitched male rock tenor lead vocal, raspy, screaming ad-libs, stacked gang backing vocals',rapperz:'two male rappers trading lines, loud shouted old-school delivery, call and response',memeo:'deadpan quirky nervous male vocal, clipped and staccato, group chant answers',harry:'warm gentle British male tenor vocal, intimate, soft harmonies'};
const SAL='comedic nasal high-pitched male lead vocal, cheerful, exaggerated, crystal clear diction, accordion joining the band';
const B={
 mercenary:['C major','1984 synth-pop hit, LinnDrum drum machine, big gated reverb snare, Yamaha DX7 bells, bouncing Juno synth bass, sparkling analog polysynth, handclaps'],
 luggage:['A minor','1985 New York club dance-pop hit, driving slap bass, LinnDrum with congas and timbales, big claps, chorus funk guitar, warm Juno synth pads, gated snare'],
 crossline:['F major','1984 bubbly post-disco pop hit, syncopated analog synth bass, chorus-drenched muted guitar, DX7 electric piano, electronic Simmons toms, gated snare'],
 metaphor:['D minor','1986 dramatic pop ballad-to-dance hit, minor key, gospel choir, DX7 bells, moody synth pads, booming gated reverb toms and snare'],
 carrot:['E minor','1987 arena glam metal hit, enormous gated reverb drums, thick chorus-laden distorted power chords, stomping groove, crowd shouts, pinch harmonics'],
 livinhare:['E minor','1986 stadium hard rock anthem, galloping bass, distorted guitars, talk box riff, soaring 80s synthesizers, huge gated drums, key-change energy'],
 cottontail:['G major','1988 glam metal power ballad, chorus twelve-string acoustic guitar, big gated reverb drums, wailing electric guitar, synth strings'],
 drumsolo:['A minor','1985 live arena heavy metal, thunderous double bass drums, huge gated tom rolls, crashing cymbals, distorted guitar stabs'],
 kicks:['A minor','1986 old-school hip hop, booming Roland TR-808 kick, cracking DMX drum machine snare, turntable scratches, sparse beat'],
 walkthis:['E minor','1986 rap rock crossover, big reverberant rock drum break, crunchy overdriven guitar riff, turntable scratches, cowbell'],
 kingofchalk:['D minor','1985 hip hop, heavy gated reverb Oberheim DMX drum machine, distorted electric guitar stabs, orchestra hits, aggressive'],
 inventory:['G minor','1983 electro funk rap, TR-808 beat, cowbell, handclaps, funky slap bass groove, vocoder answers, party crowd'],
 dripit:['E minor','1980 new wave hit, tight dry motorik drums, whip crack snare accent, fat Moog synth bass riff, jerky surf guitar'],
 subhuman:['A minor','1981 art-punk new wave, frantic scratchy guitar, stiff robotic drums, bleeping analog synth, dry studio sound'],
 beaker:['D minor','1982 synth-punk, buzzing Moog sequencer bass, clanging Simmons electronic drums, squealing analog synth lead, fast'],
 jocko:['C major','1981 new wave march, tribal floor toms, marching gated snare, twangy guitar, buzzing analog synth, chanting men'],
 longroad:['Bb major','1983 British soft rock piano ballad, chorus grand piano, DX7 electric piano, lush synth strings, slow gated reverb drums, soaring saxophone'],
 yesterbeard:['F major','1982 British soft pop ballad, chorus acoustic guitar, synth strings, gentle drum machine, tender, melancholy'],
 ebony:['E major','1982 polished soft rock duet-style ballad, DX7 electric piano, smooth fretless bass, LinnDrum, warm synth strings, soft sax'],
 heyjudy:['F major','1984 British pop-rock singalong ballad, bright 80s piano, chorus guitar, big gated drums, synth brass, huge crowd choir']};
module.exports={V,SAL,B};
