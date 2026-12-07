// object object6 (index 6)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
time=140
savedroom=room0
armed=0
energie=0
limit=0
alpha=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_create(x,y,player)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player) time=90 else 
{
if time>0 time-=1 else {if room=savedroom exit else room_goto(savedroom)}
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
colors=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha>0 alpha-=0.01 else {depth=10 exit}
depth=-10
draw_set_color(c_black)
draw_set_alpha(alpha)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_alpha(1)
draw_set_color(c_lime)
// --- end code ---
