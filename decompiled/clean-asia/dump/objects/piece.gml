// object piece (index 5)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if flash>0
{
flash-=0.05
if my_color=c_red or my_color=c_fuchsia my_color2=c_yellow else my_color2=c_red
image_blend=merge_color(my_color,my_color2,flash)
}
// --- end code ---
