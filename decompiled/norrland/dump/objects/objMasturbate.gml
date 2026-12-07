// object objMasturbate (index 116)
// sprite: sprMasturbate
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
arousal=0
jerkspeed=0
my_y=0
background_color=make_color_hsv(70,100,60)
over=0
wait=100
sound_loop(sndMasturbate)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if over=1 {
if wait>0 wait-=1 else {
global.my_room=rmForrest1
global.text="GUD VA SKÖNT!"
global.subtext="GOD THAT'S GOOD!"
room_goto(rmMessage)
}
y=280
objPorn.x-=8
my_id=instance_create(x,y-16*16,objSemen)
my_id.speed=12+random(12)
my_id.direction=85+random(10)
my_id.limit=1
} else {
if jerkspeed>0 jerkspeed*=0.98 else jerkspeed=0
if jerkspeed>11 and arousal>=95 {over=1 sound_play(sndBloodFlow3) sound_stop(sndMasturbate)}
arousal+=jerkspeed*0.12
if arousal>100 arousal=100
if arousal>0 arousal-=1 else arousal=0
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if over=1 or keyboard_check(vk_up) exit
if my_y<100 {
jerkspeed+=0.29
my_y+=jerkspeed
}
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if over=1 or keyboard_check(vk_down) exit
if my_y>-100 {
jerkspeed+=0.29
my_y-=jerkspeed
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if over=0 draw_set_color(c_yellow) else draw_set_color(c_aqua)
draw_rectangle(0,240-jerkspeed*8*(arousal*0.01),room_width,240+jerkspeed*8*(arousal*0.01),0)
if over=0 {
draw_sprite_ext(sprite_index,0,x,y,12,16,0,c_teal,1)
draw_sprite_ext(sprite_index,1,x,y+my_y,12,8,0,c_purple,1)
} else {
background_color=c_red
draw_sprite_ext(sprite_index,0,x,y,12,16,0,c_fuchsia,1)
draw_sprite_ext(sprite_index,1,x,y+my_y,12,8,0,c_white,1)
}
// --- end code ---
