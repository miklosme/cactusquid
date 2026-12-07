// object cursor (index 10)
// sprite: sprite6
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0.2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_meeting(x,y,pointable) and instance_nearest(x,y,pointable).visible=1
{
interface.time=120
interface.my_text=instance_nearest(x,y,pointable).my_text
}
// --- end code ---
// --- code action ---
image_angle=point_direction(player.x,player.y,x,y)
image_blend=player.image_blend
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x=mouse_x
y=mouse_y
draw_my_sprite()
// --- end code ---
