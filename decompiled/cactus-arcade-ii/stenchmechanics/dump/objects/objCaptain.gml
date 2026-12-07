// object objCaptain (index 36)
// sprite: sprCaptain
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
image_speed=0
shooting=45
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
fade_out()
sleep(100)
room=ending
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if instance_exists(objMessage) {hspeed=0 reload=10}
if global.theend=1 and !instance_exists(objMessage)
{
sprite_index=sprCaptainGun
if shooting>0 shooting-=1
if shooting>0 or !instance_exists(objPlayerEnd) exit
shooting=2
my_id=instance_create(x+image_xscale*20,y,objCutsceneBullet)
my_id.direction=90-image_xscale*90-5+random(10)
my_id.speed=24
}
// --- end code ---

// ===== EVENT: collision with objCutsceneBullet (type=4, subtype=51) =====
// --- code action ---
repeat (16)
{
my_id=instance_create(x-12+random(24),y-12+random(24),objBloodSmoke)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=0.5+random(2)
}
repeat (16)
{
my_id=instance_create(x-12+random(24),y-24+random(24),objBloodDrop)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=4+random(4)
my_id.vspeed=-abs(my_id.vspeed)
}
instance_destroy()
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if global.lights=1 and global.findcorpse1=1 and global.findcorpse2=1 and global.foundblood=1 and global.worker=1 and global.patologist=1 visible=1 else visible=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if reload>0 or instance_exists(objMessage) or visible=0 exit
if !instance_exists(objPlayer) exit
if place_meeting(x,y,objPlayer) 
{
my_id=instance_create(x,y,objMessage)
global.theend=1
if global.exposed=1 and objPlayer.armed=0
{
with objPlayer {instance_destroy() my_id=instance_create(x,y,objPlayerEnd2) my_id.naked=naked my_id.armed=armed}
with my_id
{
my_text[0]="I really like the smell#of this..."
my_text[1]="I wonder why they call#it the stench."
my_text[2]="I've met the Holy Father...#Did you meet him?"
my_text[3]="He taught me how to#enjoy the stench."
my_text[4]="He taught me how to#survive on my own."
my_text[5]="Do you want to survive, Mary?"
my_text[6]="I don't think so."
messages=6
}
exit
}

if global.exposed=1 and objPlayer.armed=1
{
with objPlayer {instance_destroy() my_id=instance_create(x,y,objPlayerEnd1) my_id.naked=naked my_id.armed=armed}
with my_id
{
my_text[0]="I see you've met the Holy Father.#I can see it in your eyes."
my_text[1]="Have you also grown#to like the smell?"
my_text[2]="I can't be without it.#I think about it all day long."
my_text[3]="These animals are truly#fantastic creatures!"
my_text[4]="But let's get down to#business shall we?"
my_text[5]="We both know#why you're here."
my_text[6]="So... Let's get#it over with."
messages=6
}
exit
}

if global.exposed=0
{
with objPlayer {instance_destroy() my_id=instance_create(x,y,objPlayerEnd2) my_id.naked=naked my_id.armed=armed}
with my_id
{
my_text[0]="I'm sorry Mary,#but I know your secret."
my_text[1]="You're a spy aren't you?#I always suspected it."
my_text[2]="Well you know what#happens to spies..."
my_text[3]="You brought this#on yourself!"
messages=3
}
exit
}

}
// --- end code ---
