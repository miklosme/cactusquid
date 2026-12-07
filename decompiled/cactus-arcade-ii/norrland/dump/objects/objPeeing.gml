// object objPeeing (index 112)
// sprite: sprPenis
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
pressure=0
pee=480
background_color=make_color_hsv(0,50,40)
image_blend=c_teal
over=0
reload=0
wait=90
sound_loop(sndPee)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if over=1 {
if wait>0 wait-=1 else {
global.my_room=rmForrest1
global.text="INGE PISS KVAR!"
global.subtext="NOTHING LEFT!"
room_goto(rmMessage)
}
}
if pressure>1 and over=0 {
if reload>0 reload-=pressure*0.2 else {
reload=10
my_id=instance_create(x+24*image_xscale,y,objPee)
my_id.speed=3+pressure
}
pee-=pressure*0.1
if pee<=0 {sound_stop(sndPee) sound_play(sndContinue) over=1}
pressure*=0.92
}

if over=0 {
if round(random(60))=2 {
my_id=instance_create(-10+round(random(1))*(room_width+20),380,objAnt)
}
}
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if pressure<1 pressure=1 
pressure*=1.1
if pressure>26 pressure=26
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(make_color_hsv(50,100,200))
draw_rectangle(256,480-pee,768,480,0)
if over=1 {
background_color=make_color_hsv(70,100,150)
image_blend=c_red
with objAnt image_blend=c_white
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
