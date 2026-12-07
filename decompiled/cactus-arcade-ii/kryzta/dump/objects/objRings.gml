// object objRings (index 12)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=1
s1=0
s2=0
s3=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
alpha2=draw_get_alpha()
draw_set_alpha(alpha)
draw_set_color(c_white)
draw_circle(x,y,s1,1)
draw_circle(x,y,s2,1)
draw_circle(x,y,s3,1)
draw_set_alpha(alpha2)
s1+=8
s2+=6
s3+=4
if alpha>0 alpha-=0.01 else instance_destroy()
// --- end code ---
