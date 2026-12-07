// object objPlayer (index 1)
// sprite: sprPlayer
// mask: sprPlayerMask
// parent: -100
// solid=0 visible=1 depth=-1 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
naked=1
armed=0
global.exposed=0
reload=0
global.roomx=4
global.roomy=8
my_id=instance_create(x,y,objMessage)
with my_id
{
my_text[0]="Oh boy, it's#already morning?"
my_text[1]="If I had known this#job was so tough..."
my_text[2]="I wouldn't have taken it."
my_text[3]="And the captain is#such an asshole!"
my_text[4]="Thank god it's only two weeks#left before we go home!"
messages=4
}
pause=30
test=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if place_free(x,y+1)
{
if place_meeting(x,y,objLadder) {if place_free(x,y+16) sprite_index=sprPlayerClimb else sprite_index=sprPlayer if vspeed>0 vspeed=0 gravity=0} else {sprite_index=sprPlayerFall gravity=1}
}
else
{
gravity=0
}


if room=x4y8 {global.check=1 with objLight {if on=0 global.check=0} global.x4y8lights=global.check}
if room=x3y7 {global.check=1 with objLight {if on=0 global.check=0} global.x3y7lights=global.check}
if room=x3y6 {global.check=1 with objLight {if on=0 global.check=0} global.x3y6lights=global.check}
if room=x3y4 {global.check=1 with objLight {if on=0 global.check=0} global.x3y4lights=global.check}
if room=x5y9 {global.check=1 with objLight {if on=0 global.check=0} global.x5y9lights=global.check}
if room=x5y7 {global.check=1 with objLight {if on=0 global.check=0} global.x5y7lights=global.check}
if room=x4y7 {global.check=1 with objLight {if on=0 global.check=0} global.x4y7lights=global.check}

if global.x4y8lights+global.x3y7lights+global.x3y6lights+global.x3y4lights+global.x5y9lights+global.x5y7lights+global.x4y7lights=7 global.lights=1 else global.lights=0
if instance_exists(objMessage) pause=30
if place_meeting(x,y,objSwitch) {if pause<30 pause+=1}
if global.lights=1 and global.findcorpse1=1 and global.findcorpse2=1 and global.foundblood=1 and global.worker=1 and global.patologist=1 
{
if pause>0 {pause-=1 exit}
if test=0
{
test=1
my_id=instance_create(x,y,objMessage)
my_id.my_text[0]="'Attention everyone!!#This is the captain speaking!'"
my_id.my_text[1]="'I see that my notes have#gone completely unnoticed!'"
my_id.my_text[2]="'The generators are going#to overheat if this keeps up!'"
my_id.my_text[3]="'Everyone come to the engine#room so we can talk about it!'"
my_id.my_text[4]="'That is all.#Over and out.'"
my_id.messages=4
}
}
else
{
test=0
pause=30
}
// --- end code ---

// ===== EVENT: collision with objGiraffe (type=4, subtype=47) =====
// --- code action ---
if other.visible=0 exit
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

// ===== EVENT: collision with objSmoke (type=4, subtype=5) =====
// --- code action ---
if global.exposed=0 and naked=1
{
global.exposed=1
my_id=instance_create(x,y,objMessage)
with my_id
{
my_text[0]="Wow, that stench is foul!#I've never felt anything like it."
my_text[1]="I'm starting to feel#a bit light headed..."
my_text[2]="Maybe I should've#put my suit on."
messages=2
}
}
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=3) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
sprite_index=sprPlayer
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if reload>0 exit
if armed=1 and (sprite_index=sprPlayer or sprite_index=sprPlayerNaked or sprite_index=sprPlayerNakedGun or sprite_index=sprPlayerGun)
{
reload=2
my_id=instance_create(x+image_xscale*8,y-armed*8,objBullet)
my_id.direction=90-image_xscale*90-5+random(10)
my_id.speed=24
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if instance_exists(objMessage) exit
if place_meeting(x,y,objLadder) {if place_free(x,y+8) {y+=8 image_index+=1} else move_contact_solid(270,8)}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if instance_exists(objMessage) exit
if place_free(x+8,y) and gravity=0 
{ 
x+=8
image_xscale=1
image_index+=1
if !place_meeting(x,y,objLadder) sprite_index=sprPlayer
}
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if instance_exists(objMessage) exit
if place_meeting(x,y,objLadder) {if place_free(x,y-8) and place_meeting(x,y-8,objLadder) {y-=8 image_index+=1}}
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if instance_exists(objMessage) exit
if place_free(x-8,y) and gravity=0 
{
x-=8
image_xscale=-1
image_index+=1
if !place_meeting(x,y,objLadder) sprite_index=sprPlayer
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
go_to_next()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if naked=1
{
if sprite_index=sprPlayer sprite_index=sprPlayerNaked
if sprite_index=sprPlayerClimb sprite_index=sprPlayerNakedClimb
if sprite_index=sprPlayerFall sprite_index=sprPlayerNakedFall
}
if armed=1
{
if sprite_index=sprPlayer  sprite_index=sprPlayerGun
if sprite_index=sprPlayerNaked sprite_index=sprPlayerNakedGun
}
draw_sprite_snap()
// --- end code ---
