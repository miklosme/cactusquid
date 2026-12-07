// object hit (index 15)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-4 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
size=1
sound_play(hitsnd)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(merge_color(c_white,c_yellow,random(1)))
d3d_draw_ellipsoid(x-size,y-size,z-size,x+size,y+size,z+size,-1,1,1,8)
if size>0 size-=0.1 else instance_destroy()
// --- end code ---
