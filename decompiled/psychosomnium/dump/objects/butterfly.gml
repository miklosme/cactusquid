// object butterfly (index 9)
// sprite: butterflyspr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.1
image_xscale=2
image_yscale=2
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=0 exit
if instance_exists(P1)
{
if point_distance(x,y,P1.x,P1.y)<50 {on=0 my_id=instance_create(x,y,messager) my_id.message[0]="BUTTERFLY: Welcome to the 'dreamworld'! This is your dream,#Jimmy! Don't mind me, I'm just flapping..."}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
