// object activator (index 34)
// sprite: sprite1
// mask: -1
// parent: heightchanger
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
z1=380
z2=396
over=0
reload=0
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=14) =====
// --- code action ---
reload=80
global.check=0
with activator
{
if reload>0 {reload=60 global.check+=1}
}
if global.check=4 and over=0 {with activator over=1 with door on=1 sound_play(confirmed)}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_white)
if reload>0 or over=1 draw_set_alpha(0.6+random(0.1)) else draw_set_alpha(0.3+random(0.1))
d3d_draw_block(x,y,z1,x+16,y+16,z2,-1,1,1)
draw_set_alpha(1)
if reload>0 reload-=1
// --- end code ---
