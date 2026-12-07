// object water_bearer (index 18)
// sprite: sprite26
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=0
reload=0
// --- end code ---

// ===== EVENT: collision with ninja_player (type=4, subtype=17) =====
// --- code action ---
on=1
persistent=1
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if persistent=0 exit
if reload>0 exit
reload=5
instance_create(x,y+32,drop)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if room=flower_garden
{
global.flow=0
with flower if image_index=0 global.flow+=1
if global.flow=0 global.flowers=1
}
if on=1
{
if reload>0 reload-=1
if instance_exists(ninja_player) 
{
x=ninja_player.x-(14*ninja_player.image_xscale)
y=ninja_player.y
persistent=1
}
else
{
if instance_exists(ninja_ex)
{
x=ninja_ex.x-16
y=ninja_ex.y
persistent=0
}
}
}
draw_sprite(sprite_index,image_index,x,y)
// --- end code ---
