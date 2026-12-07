// object bullet2 (index 20)
// sprite: sprBullet
// mask: -1
// parent: bullet
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
i=0
image_xscale=2
while !place_meeting(x,y,enemy) and place_free(x,y) and i<100
{
y+=8
i+=1
}
//if place_meeting(x,y,enemy) y+=4*sign(player.scale)
if i=100 instance_destroy()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !place_free(x,y) {instance_destroy() instance_create(x,y,hit)} else {if image_alpha=1 image_alpha=0 else instance_destroy()}
// --- end code ---
