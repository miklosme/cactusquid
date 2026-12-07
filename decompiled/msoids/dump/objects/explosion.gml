// object explosion (index 1)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
xspace=200
yspace=200
lines=10
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if lines>0
{
lines-=0.5
if xspace>0 xspace=xspace*0.95
if yspace>0 yspace=yspace*0.95
repeat (random(lines))
{
if round(random(2))>0 draw_set_color(c_yellow) else draw_set_color(c_red)
draw_primitive_begin(pr_trianglestrip)
draw_vertex(x-xspace*0.5+random(xspace),y-yspace*0.5+random(yspace))
draw_vertex(x-xspace*0.5+random(xspace),y-yspace*0.5+random(yspace))
draw_vertex(x-xspace*0.5+random(xspace),y-yspace*0.5+random(yspace))
draw_vertex(x-xspace*0.5+random(xspace),y-yspace*0.5+random(yspace))
draw_vertex(x-xspace*0.5+random(xspace),y-yspace*0.5+random(yspace))
draw_primitive_end()
}
}
else instance_destroy()
// --- end code ---
