// object bpiece (index 8)
// sprite: piece
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
energie=50
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player)
{
if round(random(60))=1 
{
repeat (10)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=1+random(2)
}
instance_destroy()
explode()
}
}

image_alpha=0.75+random(0.2)
if reload<100
{
image_angle+=turn
}
if reload>0 reload-=1 else reload=300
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
if round(random(2))=0
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2
}
if energie>0 energie-=other.image_xscale*0.25 else 
{
gameplay.time+=15
gameplay.myscore+=15
repeat (10)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2
}
instance_destroy()
explode()
}
with other instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if speed=0 instance_destroy()
// --- end code ---
