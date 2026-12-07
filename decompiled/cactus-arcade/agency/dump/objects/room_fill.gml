// object room_fill (index 24)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
start_x=16
start_y=16
repeat ((room_width-32)/16)*((room_height/16)-2)
{
instance_create(start_x,start_y,disappearblock)
if start_x+16<room_width-16 start_x+=16 else {start_x=16 start_y+=16}
}
alarm[0]=200
shots=24
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if shots>0 shots-=1 else exit
instance_create(random(room_width),random(room_height),native)
alarm[0]=30
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if shots=0 and !instance_exists(native)
{
with disappearblock {if scale>0 scale-=0.01 else instance_destroy()}
if !instance_exists(disappearblock) and !instance_exists(door) {my_id=instance_create(room_width/2,room_height/2,door) my_id.on=1}
}
// --- end code ---
