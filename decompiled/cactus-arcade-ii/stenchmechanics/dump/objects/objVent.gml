// object objVent (index 35)
// sprite: sprVent
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
global.my_x=x+16
global.my_y=y+80
with objSmoke
{
if point_distance(x,y,global.my_x,global.my_y)<192
{
motion_add(point_direction(x,y,global.my_x,global.my_y),0.1)
if speed>2 speed=2
}
}
// --- end code ---
