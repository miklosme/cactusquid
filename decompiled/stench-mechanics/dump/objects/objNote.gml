// object objNote (index 42)
// sprite: sprNote
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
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
global.findcorpse1=1
with my_id
{
my_text[0]="'Make sure to turn off all#lights when not needed.'"
my_text[1]="'It'll keep power usage down.'#-The Captain"
messages=1
}
}
// --- end code ---
