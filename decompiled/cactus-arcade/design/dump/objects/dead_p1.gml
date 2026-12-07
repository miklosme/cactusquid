// object dead_p1 (index 12)
// sprite: sprite4
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
with enemy
{
draw_set_alpha(alpha)
draw_set_color(c_red)
draw_line(x,y,dead_p1.x,y)
draw_line(dead_p1.x,dead_p1.y,dead_p1.x,y)
}
with power_up
{
draw_set_alpha(alpha)
draw_set_color(c_lime)
draw_line(x,y,x,dead_p1.y)
draw_line(dead_p1.x,dead_p1.y,x,dead_p1.y)
}
draw_set_alpha(1)
draw_sprite(sprite_index,image_index,x,y)
// --- end code ---
