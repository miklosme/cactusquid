// object objAutoLight (index 26)
// sprite: sprLight
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=1
image_speed=0
image_index=1
start_y=y
while place_free(x,y+1)
{
y+=8
}
light_y=y
y=start_y
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
if on=1
{
draw_set_blend_mode(bm_add)
draw_set_color(make_color_hsv(0,0,30))
draw_rectangle(x+8,y+24,x+24,light_y+24,0)
draw_set_blend_mode(bm_normal)
}
// --- end code ---
