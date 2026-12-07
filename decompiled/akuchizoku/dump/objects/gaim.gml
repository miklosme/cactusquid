// object gaim (index 58)
// sprite: tag_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-12 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
find_enemy=0
image_xscale=4
image_yscale=4
reload=0
target=-100000
my_x=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(target) and find_enemy=1
{
if target.sprite_index=greenspr or target.sprite_index=brownspr or target.sprite_index=bluespr  
{
x=target.master.x+tx
y=target.master.y+ty
exit
}
x=target.x+tx
y=target.y+ty
if target.sprite_index=sprite28 exit
if target.energie<=0 {find_enemy=0 target=-10000 exit}
if speed>0 {sound_play(latch) speed=0}
on=1
}
else
{
target=-10000
if reload>0 reload-=1 else
{
on=0
if point_distance(x,y,woman.x+37+my_x,woman.y+my_y)>12
{
direction=point_direction(x,y,woman.x+37+my_x,woman.y+my_y)
speed=8
}
else {x=woman.x+37+my_x y=woman.y+my_y if speed>0 {sound_play(latch) speed=0}}
}
}
// --- end code ---

// ===== EVENT: collision with piece (type=4, subtype=126) =====
// --- code action ---
if hspeed<16 exit
if target<0 
{
target=other.master
tx=x-other.master.x
ty=y-other.master.y
}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if hspeed<16 exit
if target<0 
{
target=other.id
tx=x-other.x
ty=y-other.y
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
