// object objFallAsleep (index 100)
// sprite: sprFallAsleep
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.25
image_xscale=8
image_yscale=7
image_blend=make_color_hsv(0,150,120)
y=240
image_index=1
sound_play(sndFallAsleep)
background_color=make_color_hsv(160,100,60)
image_index=1
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if global.level=20 {
global.text=string_upper("Ja drömde att#nån annan styrde#mina armar!")
global.subtext="I DREAMT SOMEONE WAS#CONTROLLING MY ARMS!"
global.my_room=rmBeatYourself
room_goto(rmMessage) exit
}
if global.level=28 {
global.text=string_upper("Ja råkade sätta#kniven i huvet,#otäck dröm!")
global.subtext="I ACCIDENTALLY PUT A KNIFE#IN MY HEAD, SCARY DREAM!"
global.my_room=rmStabHead
room_goto(rmMessage) exit
}
//----------------------------------------\\
if global.level=24 {
global.text=string_upper("Ja drömde att ja#spela rysk roulette!")
global.subtext="I DREAMT I PLAYED#RUSSIAN ROULETTE!"
global.my_room=rmRoulette
room_goto(rmMessage) exit
}
if global.level=16 {
global.text=string_upper("Ja körde#bil i drömmen#de gick jättefort!")
global.subtext="I DROVE A CAR IN MY DREAM,#IT WENT REALLY FAST!"
global.my_room=rmCar
room_goto(rmMessage) exit
}
if global.level=8 {
global.text=string_upper("Ja drömde att#ja va en fågel!")
global.subtext="I DREAMT I WAS A BIRD!"
global.my_room=rmChicken
room_goto(rmMessage) exit
}
if global.level=12 {
global.text=string_upper("I min dröm va#ja djupt ner i#mörka havet!")
global.subtext="IN MY DREAM I WAS DOWN#DEEP UNDER THE SEA!"
global.my_room=rmFishes
room_goto(rmMessage) exit
}
if global.level=4 {
global.text=string_upper("Ja drömde nån#jävel tvinga mig#å dansa!")
global.subtext="I DREAMT SOME BASTARD#FORCED ME TO DANCE!"
global.my_room=rmDance
room_goto(rmMessage) exit
}
room_goto(rmForrest1)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(random(255),150,120)
draw_snap()
// --- end code ---
