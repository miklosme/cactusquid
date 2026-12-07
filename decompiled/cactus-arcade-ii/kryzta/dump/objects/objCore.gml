// object objCore (index 15)
// sprite: sprBullet
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=3
image_yscale=3
life=100
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
instance_create(x,y,objExplode)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if life>0 life-=0.1 else instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if place_meeting(x,y,objPlayer)
{
if life>0 life-=1 else instance_destroy()
global.x=x
global.y=y
with objEnemy
{
if point_distance(x,y,global.x,global.y)<300
{
draw_electric(x,y,global.x,global.y)
if energie>0 energie-=0.1 else {instance_create(x,y,objExplode) instance_destroy()}
}
}
}
draw_circle(x,y,6,1)
draw_rectangle(x-4,y-4,x+4,y+4,1)
// --- end code ---
