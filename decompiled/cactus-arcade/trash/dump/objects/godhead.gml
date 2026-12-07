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
if instance_exists(player) {gameplay.time+=500 gameplay.myscore+=500}
repeat (16)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=random(6)
}
sound_play(bigexpl)
gameplay.god+=1
}
if y<180 y+=2
// --- end code ---

// ===== EVENT: collision with shot2 (type=4, subtype=24) =====
// --- code action ---
instance_create(other.x,other.y,explosion)
if energie>0 energie-=2 else 
{
repeat (10)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2
}
gameplay.time+=10
gameplay.myscore+=10
instance_destroy()
explode()
}
with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=0) =====
// --- code action ---
with other instance_destroy()
if other.type=1 exit
if energie>0 energie-=other.image_xscale*0.25 else 
{
repeat (3)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2
}
gameplay.time+=25
gameplay.myscore+=25
instance_destroy()
explode()
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
repeat 3
{
draw_sprite_ext(sprite_index,image_index,x,y,1+random(6),1+random(6),-15+random(30),c_white,0.1+random(0.4))
}
draw_sprite_ext(sprite_index,image_index,x,y,3+random(0.2),3+random(0.2),-5+random(10),c_white,0.7+random(0.4))
// --- end code ---
