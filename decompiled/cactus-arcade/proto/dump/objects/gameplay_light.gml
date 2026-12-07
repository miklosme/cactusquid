// object gameplay_light (index 41)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
d3d_start()
d3d_set_lighting(1)
d3d_set_perspective(1)
d3d_set_culling(1)
level=0
//level=2
draw_x=0
draw_y=0
shake=0
draw_set_color(c_white)
bgseed=0
my_id=instance_create(160,-150,strings)
my_id.limit=60
with my_id check_limit()
my_id=instance_create(160,-150,strings)
my_id.z=-340
my_id.limit=400
with my_id check_limit()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(80))=1 and instance_exists(player) create_birds()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if shake>0 shake-=0.02
d3d_set_projection(160+draw_x+(-shake*0.5+random(shake)),160+draw_y+(-shake*0.5+random(shake)),300,160,130,0,0,0,1)
d3d_set_lighting(0)
//draw_set_color(background_color)
//d3d_draw_floor(-1000,-1000,-250,1320,1240,-250,-1,1,1)
//draw_set_color(c_white)
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(30))=1 draw_x=0
if round(random(30))=1 draw_y=0
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if !instance_exists(player) instance_create(160,140,player)
// --- end code ---
