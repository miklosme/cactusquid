// object boss_start (index 49)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_walls[0]=0
my_walls[1]=0
my_walls[2]=0
my_walls[3]=0
start=0
number=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
my_walls[walls]=instance_create(0,start_y,wall)
if walls<4 {walls+=1 alarm[0]=20 start_y+=32  sound_play(door_appear)} else {with eye start=1 with mouth start=1}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) exit
if player.x>120 and start=0 {start=1 alarm[0]=10}
if !instance_exists(boss) {if time_end>0 time_end-=1 else {with player instance_destroy() with object6 instance_destroy() room_goto_next()}}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
start_y=224
walls=0
start_x=32
if variable_local_exists("start")
{
if start=1
{
i=0
repeat 4
{
if my_walls[i]>0 {with my_walls[i] instance_destroy()}
i+=1
}
start=0
}
}
time_end=360
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if time_end<150 draw_set_alpha(1-(time_end/150)) else exit
draw_set_color(c_black)
draw_rectangle(0,0,room_width,room_height,0)
// --- end code ---
