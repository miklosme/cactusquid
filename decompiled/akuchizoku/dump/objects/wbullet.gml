// object wbullet (index 59)
// sprite: hbullet_spr
// mask: -1
// parent: player_shot
// solid=0 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
damage=1
life=120-random(10)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(target)
{
motion_add(point_direction(x,y,target.x,target.y),1)
if speed>16 speed=16
}
else if speed<16 speed+=0.5
if life>0 life-=1 else {instance_destroy() instance_create(x,y,bblip)}
// --- end code ---

// ===== EVENT: collision with piece (type=4, subtype=126) =====
// --- code action (applies to other) ---
with (other) {
if visible=0 {with other instance_destroy() instance_create(other.x,other.y,blip) exit}
if gravity>0 exit
if image_xscale>1
{
shrink_piece()
}
else
{
instance_destroy()
if round(random(2)) instance_create(x,y,rblip) else instance_create(x,y,blood_splat)
}
if master.weak=0 {with other instance_destroy()} else {with other {if round(random(1))=0 instance_destroy()}}
}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if other.sprite_index=sprite28 
{
with other
{
my_id=instance_create(x,y,bullet)
my_id.hspeed=10000
}
instance_destroy()
instance_create(x,y,bblip)
exit
}
instance_destroy()
instance_create(x,y,bblip)
if other.energie>0 other.energie-=damage
with other
{
if variable_local_exists("alpha")
{
if alpha<=0 alpha=1
}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
