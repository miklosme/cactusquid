// object objFishing (index 78)
// sprite: sprFishing
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=5
image_blend=make_color_hsv(30,100,150)
image_speed=0
throwingpower=0
target=0
instance_create(x,y,objFishCamera)
repeat (12) {
instance_create(640+random(1400),280+random(64),objFishingFish)
}
sound_loop(sndFishingBg)
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if instance_exists(objHook) {
if objHook.speed>0 exit
}
if throwingpower<30 throwingpower+=0.2
image_index=0
with objHook instance_destroy()
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
sound_stop(sndFishingBg)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
last_index=image_index
if image_index<target image_index+=0.5 
if last_index<3 and image_index=3 {
sound_play(sndThrowHook)
my_id=instance_create(x,y,objHook)
my_id.speed=throwingpower
my_id.direction=25
throwingpower=0
}
draw_snap()
i=0
repeat (throwingpower) {
draw_set_color(make_color_hsv(0,100,180))
draw_rectangle(view_xview[0]+32+i*32,view_yview[0]+400,view_xview[0]+32+i*32+24,view_yview[0]+430,0)
i+=1
}
// --- end code ---

// ===== EVENT: keyrelease Z (type=10, subtype=90) =====
// --- code action ---
if throwingpower=0 exit
target=3
sound_play(sndSwing)
// --- end code ---
