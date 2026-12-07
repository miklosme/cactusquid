// object grenade (index 25)
// sprite: sprGrenade
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c_green
gravity=0.2
vspeed=-3
hspeed=1.5
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
global.my_x=x
global.my_y=y
with enemysoldier
{
if point_distance(x,y,global.my_x,global.my_y)<32
{
instance_destroy()
repeat (5) {my_id=instance_create(x,y,miniexplosion) my_id.image_blend=c_red my_id.image_speed=0.5}
controller.combotime=100
sound_play(kill)
}
}

h=random(255)
s=random(255)
v=255
repeat (5) {my_id=instance_create(x,y,miniexplosion) my_id.image_speed=0.5 my_id.image_blend=c_orange}
controller.shake=3
controller.ex=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>my_y+abs(vspeed)
{
instance_destroy()
}
// --- end code ---
