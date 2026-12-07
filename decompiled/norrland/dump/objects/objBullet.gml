// object objBullet (index 47)
// sprite: sprBullet
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0.5
image_blend=make_color_hsv(0,0,200)
// --- end code ---

// ===== EVENT: collision with objEnemy (type=4, subtype=48) =====
// --- code action ---
if image_index<2 {
if other.dead=1 {
repeat (20) {
my_id=instance_create(x,y,objBloodDrop)
my_id.direction=random(360)
my_id.speed=4+random(8)
}
}
other.dead=1
instance_destroy()
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
