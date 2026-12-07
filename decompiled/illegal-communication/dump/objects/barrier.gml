// object barrier (index 21)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
move_contact_solid(90,-1)
on=1
my_y=y
while place_free(x,my_y)
{
my_y+=1
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) visible=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if on=0 exit
draw_set_alpha(0.25+random(0.5))
if global.colors=1 draw_set_color(c_red) else draw_set_color(global.color)
draw_line(x+16,y,x+16,my_y+30)
if collision_line(x+16,y,x+16,my_y+30,player,0,1)>0 {with player instance_destroy()}
draw_set_alpha(1)
// --- end code ---
