// object death (index 7)
// sprite: sprDeath
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=1
on=1
image_xscale=2
image_yscale=2
my_x=x
my_y=y
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if room=room13 and instance_number(object_index)<=1 {instance_create(416,208,P4) room=global.saveroom exit}
if !instance_exists(player) and instance_number(object_index)<=1 room=global.saveroom
if instance_exists(P5) {if P5.active=0 and !instance_exists(messager) room=global.saveroom}
if room=room13 and instance_number(object_index)<=1 and instance_exists(P2) room=global.saveroom
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_index>22 instance_destroy()
if on=0 {image_speed=0.2 gravity_direction=point_direction(x,y,my_x,my_y) exit}
my_id=instance_create(x-10+random(20),y-10+random(20),death)
my_id.gravity=0.2
my_id.direction=random(360)
my_id.speed=2+random(3)
my_id.image_index=image_index+random(23-image_index)
my_id.image_speed=0
my_id.my_x=x
my_id.my_y=y
my_id.on=0
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
