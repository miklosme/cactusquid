// object objPoop (index 110)
// sprite: sprPoop
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=8
image_yscale=12
background_color=make_color_hsv(230,100,50)
image_blend=make_color_hsv(200,80,120)
over=0
sound_loop(sndPoop)
wait=120
index=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if over=1 and wait>80 {
my_id=instance_create(x,y,objShit)
my_id.direction=255+random(30)
my_id.speed=4+random(4)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if over=0 {
if image_index>0 image_index-=0.012
if round(image_index)=6 {
over=1
sound_stop(sndPoop)
sound_stop(sndDrinkBeerBg)
sound_play(sndBloodFlow1)
}
} else {
image_index=0
if wait>0 wait-=1 else {
global.my_room=rmForrest1
global.text="FÄRDIG BAJSAT!"
global.subtext="DONE SHITTING!"
room_goto(rmMessage)
}
}
draw_set_color(make_color_hsv(0,100,90))
if over=1 {
background_color=make_color_hsv(240,150,190)
image_blend=c_orange
}
if over=0 {
if index<1 index+=image_index*0.025 else index-=1
i=0
repeat (480/120) {
draw_rectangle(40,(i+round(index))*60,room_width-40,(i+round(index))*60+60,0)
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
image_index+=0.2
// --- end code ---
