// object decept_piece (index 63)
// sprite: sprite26
// mask: -1
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=1
height=6
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=0 {if height>2.5 height-=0.05} else {if height<6 height+=0.1}
if global.my_b1.on=0 and global.my_b2.on=1 and global.my_b3.on=1 and global.my_b4.on=1 global.type=1 else global.type=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(merge_color(c_gray,c_ltgray,(height-2.4)/3.5))
d3d_draw_block(x-7,y-7,0,x+7,y+7,height,-1,1,1)
draw_set_color(c_white)
d3d_draw_block(x-8,y-8,0,x+8,y+8,2,-1,1,1)
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if point_distance(x,y,player_obj.x,player_obj.y)<16
{
if on=1 {if global.my_b1=id sound_play(approve) else sound_play(deny) on=0} else {sound_play(deny) on=1}
}
// --- end code ---
