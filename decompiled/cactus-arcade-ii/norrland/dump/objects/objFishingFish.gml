// object objFishingFish (index 84)
// sprite: sprFish
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=-2+random(4)
image_speed=abs(hspeed)*0.1
image_xscale=3+random(5)
image_yscale=3+random(3)
image_blend=make_color_hsv(150-random(30),100-random(50),120-random(30))
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<640 hspeed=abs(hspeed)
if x>2400 hspeed=-abs(hspeed)
if round(random(180))=2 {
hspeed=-2+random(4)
image_speed=abs(hspeed)*0.1
}
image_xscale=-abs(image_xscale)*sign(hspeed)
// --- end code ---

// ===== EVENT: collision with objHook (type=4, subtype=79) =====
// --- code action ---
i=0
repeat (8) {
my_id=instance_create(x,y,objBloodSplat)
my_id.direction=i*45
my_id.speed=12
my_id.image_angle=frac(i*0.5)*90
i+=1
}
sound_play(sndGetFish)
instance_destroy()
global.fishes+=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
