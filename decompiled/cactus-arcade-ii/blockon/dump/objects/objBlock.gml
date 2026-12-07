// object objBlock (index 1)
// sprite: sprBlock
// mask: sprBlockMask
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2+random(0.1)
image_index=random(10)
image_blend=c_gray
dir=random(360)
length=random(1)
my_dir=0
// --- end code ---

// ===== EVENT: mouse right_button (type=6, subtype=1) =====
// --- code action ---
if objEditor.on=0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
my_dir+=image_speed*10
if round(random(1.5))=0
{
dir=my_dir
length=random(1)
}
draw_sprite_ext(sprite_index,image_index,x+lengthdir_x(length,dir),y+lengthdir_y(length,dir),image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
