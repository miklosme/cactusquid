// object objPatologist (index 43)
// sprite: sprPlayer
// mask: sprPlayerMask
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
if !place_free(x+hspeed*8,y) or place_free(x+hspeed*8,y+1) {hspeed=-hspeed image_xscale=-image_xscale}
image_index+=abs(hspeed)*0.2
if x<512 {hspeed=abs(hspeed) image_xscale=1}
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
if objPlayer.naked=0 and global.patologist=0
{
with my_id
{
my_text[0]="Who are you?#Why are you here?"
my_text[1]="Oh, it's you Mary! I couldn't#tell because of the suit..."
my_text[2]="I'm a bit shaken up..."
my_text[3]="The captain killed#Mike and Jane!"
my_text[4]="He said he executed#them for espionage!"
my_text[5]="That's bullshit!#He's crazy!"
my_text[6]="The bastard even forced me to#perform an autopsy on them."
my_text[7]="After he left I went#here to hide myself."
my_text[8]="I suggest you do the same!"
messages=8
}
}
else
{
with my_id
{
my_text[0]="Oh Mary, the captain#killed Mike and Jane!"
my_text[1]="He said he executed#them for espionage!"
my_text[2]="That's bullshit!#He's crazy!"
my_text[3]="The bastard even forced me to#perform an autopsy on them."
my_text[4]="After he left I went#here to hide myself."
my_text[5]="I suggest you do the same!"
messages=5
}
}
global.patologist=1
}
// --- end code ---
