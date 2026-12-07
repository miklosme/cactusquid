// object objBlood (index 44)
// sprite: sprBlood
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if instance_exists(objMessage) {hspeed=0 reload=10}
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if reload>0 or instance_exists(objMessage) exit
if place_meeting(x,y,objPlayer) 
{
my_id=instance_create(x,y,objMessage)
global.foundblood=1
with my_id
{
my_text[0]="There's a lot of blood#on this wall..."
my_text[1]="I really don't like#the look of this!"
messages=1
}
}
// --- end code ---
