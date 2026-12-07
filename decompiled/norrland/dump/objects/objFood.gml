// object objFood (index 89)
// sprite: sprFood
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=-32
image_speed=0
image_xscale=4
image_yscale=4
image_blend=make_color_hsv(0,100,160)
image_index=random(4)
// --- end code ---

// ===== EVENT: collision with objHeadEat (type=4, subtype=87) =====
// --- code action ---
other.image_speed=0.5
other.alarm[0]=50
sound_play(sndEat)
i=0
repeat (8) {
my_id=instance_create(x,y,objBloodSplat)
my_id.direction=i*45
my_id.speed=12
my_id.image_angle=frac(i*0.5)*90
my_id.gravity=0.2
i+=1
}
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<-64 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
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
