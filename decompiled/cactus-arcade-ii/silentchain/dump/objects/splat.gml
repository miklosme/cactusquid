// object splat (index 3)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
color=c_black
// --- end code ---

// ===== EVENT: collision with player_piece (type=4, subtype=0) =====
// --- code action ---
exit
if other.dead=0 
{
other.size+=size*0.1 
instance_destroy()
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if size>0.01 size-=0.005 else instance_destroy()
image_xscale=size
image_yscale=size
draw_circle_color(x,y,size*32,color1,color2,0)
// --- end code ---
