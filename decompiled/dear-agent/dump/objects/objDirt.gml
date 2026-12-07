// object objDirt (index 2)
// sprite: sprDirt
// mask: -1
// parent: objBlock
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c_maroon
life=15+random(10)
energie=8
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_meeting(x,y-1,objFluid) or place_meeting(x-1,y,objFluid) or place_meeting(x+1,y,objFluid) {if life>0 life-=1 else {
repeat (12) {
my_id=instance_create(x+random(8),y+random(8),objBreak)
my_id.image_blend=image_blend
my_id.direction=point_direction(x+4,y+4,my_id.x,my_id.y)
my_id.speed=random(1)
}
instance_destroy()
}
}
// --- end code ---
