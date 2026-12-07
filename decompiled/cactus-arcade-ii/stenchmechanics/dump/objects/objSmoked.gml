// object objSmoked (index 46)
// sprite: sprSmoked
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
image_speed=0
alarm[0]=25+random(100)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=25+random(100)
hspeed=(1-round(random(2)))*2
if instance_exists(objMessage) hspeed=0
if hspeed<0 image_xscale=-1 if hspeed>0 image_xscale=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if instance_exists(objMessage) {hspeed=0 reload=10}
if !place_free(x+hspeed*8,y) {hspeed=-hspeed image_xscale=-image_xscale}
image_index+=abs(hspeed)*0.2
if reload=0 and objPlayer.armed=1 
{
dir=0
repeat (24)
{
my_id=instance_create(x-12+random(24),y-12+random(24),objSmoke)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=0.5+random(2)
}
instance_destroy()
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if global.exposed=1 and objPlayer.armed=0 visible=1 else visible=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if reload>0 or instance_exists(objMessage) or visible=0 exit
if place_meeting(x,y,objPlayer) 
{
my_id=instance_create(x,y,objMessage)
objPlayer.armed=1
with my_id
{
my_text[0]="Welcome child!#I am the holy father."
my_text[1]="I'm not sure that you#know about it yet, but..."
my_text[2]="Your life is in danger.#But don't worry!"
my_text[3]="I will provide you with a tool#that might save your skin."
my_text[4]="Here, take this gun!#Press Z to use it."
messages=4
}
}
// --- end code ---
