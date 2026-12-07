// object objHandFeed (index 88)
// sprite: sprHandFeed
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=32
image_xscale=room_width/128
image_yscale=5
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<objHeadEat.x+16*8 hspeed=abs(hspeed)
if x>room_width and hspeed>0 {
if hspeed>0 {
y=64+random(room_height-128)
my_id=instance_create(x,y,objFood)
if global.meat>0 {
my_id.image_index=floor(random(2))
hspeed=-abs(hspeed)
global.meat-=1
exit
}
if global.mushrooms>0 {
my_id.image_index=2
hspeed=-abs(hspeed)
global.mushrooms-=1
exit
}
if global.fishes>0 {
my_id.image_index=2
hspeed=-abs(hspeed)
global.fishes-=1
exit
}
with my_id instance_destroy()
instance_destroy()
}
hspeed=-abs(hspeed)
}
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
