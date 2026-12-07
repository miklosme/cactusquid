// object objRoad (index 21)
// sprite: sprRoad
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
created=0
image_index=choose(0,1,2)
if y<15*5 image_index=choose(0,1)
if y>room_height-sprite_height-15*5 image_index=choose(0,2)
depth=999
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<room_width {
if created=1 exit
created=1
way=image_index
if way=1 {
my_id=instance_create(x+sprite_width,y+15*4,objRoad)
}
if way=2 {
my_id=instance_create(x+sprite_width,y-15*4,objRoad)
}
if way=0 {
my_id=instance_create(x+sprite_width,y,objRoad)
}
my_id.hspeed=hspeed
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<-sprite_width instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(objCar) hspeed=-objCar.my_speed
draw_sprite(sprite_index,image_index,x,y)
// --- end code ---
