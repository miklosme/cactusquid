// object objFluid (index 0)
// sprite: sprFluid
// mask: -1
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
goleft=-1
alarm[0]=1+random(5)
hormove=0
movespeed=1
image_blend=c_red
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=5
/*if !place_free(x,y) {
move_outside_solid(90*floor(random(4)),8*myspeed)

exit
}*/
repeat (2) {
if movespeed>4 movespeed=4
if place_free(x,y+1) {
move_contact_solid(270,8)
hormove=0
if movespeed<1 movespeed=1
movespeed+=0.5
goleft=-1
exit
} else {
if round(random(3))=2 goleft=-1
if goleft=-1 goleft=round(random(1))
if goleft=1 {
if place_free(x-1,y) {move_contact_solid(180,8) if movespeed>0 movespeed-=0.25 exit} else goleft=0
}
if goleft=0 {
if place_free(x+1,y) {move_contact_solid(0,8) if movespeed>0 movespeed-=0.25 exit} else {
goleft=-1
if place_free(x-1,y) {move_contact_solid(180,8) if movespeed>0 movespeed-=0.25 goleft=1 exit}
}
}
}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
