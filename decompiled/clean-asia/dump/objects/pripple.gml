// object pripple (index 11)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
ripple[0]=2
ripple[1]=3
ripple[2]=4
my_color=c_lime
sound_play(explode)
instance_create(x,y,explosion)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
i=0
draw_set_color(make_color_hsv(50,random(255),255))
repeat 3
{
draw_circle(x,y,ripple[i],1)
i+=1
ripple[i-1]+=1+i*3
}
if ripple[0]>1000 instance_destroy()
// --- end code ---
