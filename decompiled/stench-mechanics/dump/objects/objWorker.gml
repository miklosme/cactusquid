// object objWorker (index 24)
// sprite: sprPlayer
// mask: sprCaptain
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
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if reload>0 or instance_exists(objMessage) exit
if place_meeting(x,y,objPlayer) 
{
my_id=instance_create(x,y,objMessage)
if objPlayer.naked=0
{
with my_id
{
global.worker=1
my_text[0]="The captain told me#to fix the generators..."
my_text[1]="But I can't find#anything wrong with them!"
my_text[2]="The captain has been#acting weird lately..."
my_text[3]="Maybe the stench#has gotten to him!"
messages=3
}
}
else
{
with my_id
{
global.worker=1
my_text[0]="Why aren't you wearing#your suit Mary?!"
my_text[1]="You know the stench is#dangerous if inhaled!"
my_text[2]="Go put something on#for christ's sake!"
messages=2
}
}
}
// --- end code ---
