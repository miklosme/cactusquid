// object godhead (index 14)
// sprite: facespr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=3
image_yscale=3
image_speed=0
energie=600
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(arm) or energie<=0
{
instance_destroy()
if instance_exists(player) gameplay.time+=200
repeat (16)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=random(6)
}
gameplay.god+=1
}
if y<180 y+=2
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=0) =====
// --- code action ---
if other.type=1 exit
if energie>0 energie-=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
repeat 3
{
draw_sprite_ext(sprite_index,image_index,x,y,1+random(6),1+random(6),-15+random(30),c_white,0.1+random(0.4))
}
draw_sprite_ext(sprite_index,image_index,x,y,3+random(0.2),3+random(0.2),-5+random(10),c_white,0.7+random(0.4))
// --- end code ---
