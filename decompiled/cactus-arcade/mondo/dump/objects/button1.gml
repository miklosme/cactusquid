// object button1 (index 58)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
out=3
on=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=1
{
if out>0.5 out-=0.05
}
if on=1 and button2.on=1 {if instance_exists(transparent_horwall) sound_play(completed) with transparent_horwall {instance_destroy()}}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_ltgray)
d3d_draw_block(x,y-1,7,x+out,y+1,9,-1,1,1)
draw_set_color(c_gray)
d3d_draw_block(x,y-1.3,6.7,x+0.2,y+1.3,9.3,-1,1,1)
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if point_distance(x,y,player_obj.x,player_obj.y)<12 {if on=0 sound_play(push) on=1}
// --- end code ---
