// object neckpiece (index 93)
// sprite: neckpiece_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
stretch=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if target.object_index=neckboss
{
stretch=target.stretch
x=target.x+144
y=target.y+152
}
else
{
if target.stretch=0
{
if stretch>0 stretch-=0.05 else stretch=0
}
if target.stretch=1
{
if stretch<1 stretch+=0.05 else stretch=1
}
x=target.x+lengthdir_x(40*stretch,angle*neckboss.amount*target.stretch)
y=target.y+lengthdir_y(40*stretch,angle*neckboss.amount*target.stretch)
}
if y>420 and round(random(2))=1 {my_id=instance_create(x,y+16,smoke) my_id.hspeed=-8}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
