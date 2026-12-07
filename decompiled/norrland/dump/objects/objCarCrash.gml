// object objCarCrash (index 25)
// sprite: sprCarCrash
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
image_xscale=14
image_yscale=7
sound_play(sndCarCrash)
alarm[0]=50
alarm[1]=180
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
global.my_room=rmForrest1
global.text="TILLBAKS TILL#VERKLIGHETEN!"
global.subtext="BACK TO REALITY!"
room_goto(rmMessage)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
sound_play(sndCarCrash)
alarm[0]=50
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_navy)
draw_rectangle(-100,240,room_width+100,480,0)
draw_rectangle(0,20,120,240,0)
draw_rectangle(150,80,270,240,0)
draw_rectangle(300,120,420,240,0)
draw_rectangle(450,40,570,240,0)
draw_rectangle(590,80,710,240,0)
draw_rectangle(740,60,860,240,0)
draw_rectangle(890,100,1020,240,0)
image_blend=merge_color(c_maroon,c_red,random(1))
image_index=0
draw_snap()
image_blend=c_white
image_index=1
draw_snap()
// --- end code ---
