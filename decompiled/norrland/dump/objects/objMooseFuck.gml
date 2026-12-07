// object objMooseFuck (index 108)
// sprite: sprFucking
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=8
image_yscale=12
background_color=make_color_hsv(40,30,30)
image_blend=make_color_hsv(100,80,120)
arousal=200
over=0
sound_loop(sndFuck)
wait=120
index=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if over=1 {
my_id=instance_create(x+9*image_xscale-20+random(40),y+5*image_yscale-20+random(40),objSemen)
my_id.direction=45-15+random(30)
my_id.speed=16+random(12)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if over=0 {
if image_speed>0 image_speed-=0.012
if image_speed>=0.4 {
over=1
sound_stop(sndFuck)
sound_play(sndBloodFlow1)
}
} else {
image_speed=0
image_index=2 
if wait>0 wait-=1 else {
global.my_room=rmForrest1
global.text="SKÖNT Å KNULLA!"
global.subtext="FEELS GOOD!"
room_goto(rmMessage)
}
}
draw_set_color(make_color_hsv(0,100,90))
if over=1 {
background_color=make_color_hsv(40,100,120)
image_blend=c_red
}
if over=0 {
if index<1 index+=image_speed*0.5 else index-=1
i=0
repeat (1024/256) {
draw_rectangle((i+round(index))*128,40,(i+round(index))*128+128,room_height-40,0)
i+=2
}
}


color=image_blend
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
image_speed+=0.115
// --- end code ---
