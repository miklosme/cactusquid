// object objFish (index 26)
// sprite: sprFish1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=round(5+random(15))*(1-round(random(1))*2)
image_yscale=round(5+random(15))
image_blend=c_black
hspeed=sign(image_xscale)
image_speed=0.1
image_index=random(100)
sprite_index=choose(sprFish1,sprFish2)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x-abs(image_xscale*24)>room_width x=-abs(image_xscale*24)
if x+abs(image_xscale*24)<0 x=room_width+abs(image_xscale*24)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=c_dkgray
x-=abs(image_xscale)
draw_snap()
image_blend=c_black
x+=abs(image_xscale)
draw_snap()
// --- end code ---
