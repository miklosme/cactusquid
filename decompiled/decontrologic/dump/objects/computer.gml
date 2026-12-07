// object computer (index 11)
// sprite: computer_spr
// mask: -1
// parent: examine
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
image_speed=0
my_text="It won't turn on!#The power must be off."
if global.pushed_button=1
{
instance_destroy()
instance_create(x,y,computer_on)
}
// --- end code ---
