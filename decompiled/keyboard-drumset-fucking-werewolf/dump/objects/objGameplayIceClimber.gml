// object objGameplayIceClimber (index 6)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
platform_size=1+floor(random(928/32))
bats=0
my_y=room_height/2-96
repeat(2) {
platform_size=1+floor(random(928/32))
my_x=random(room_width-platform_size*32)
i=0
repeat (platform_size) {
instance_create(my_x+i*32,my_y,objBlock)
i+=1
}
my_y-=96
}

alarm[0]=1

alarm[1]=600
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
my_id=instance_create(random(room_width),room_height,objBat) 
alarm[1]=200+random(300)
bats+=1
if bats=3 and round(random(10))=2 with my_id {
target=instance_create(x,y+15*image_yscale,objCDClimb)
}
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
platform_size=1+floor(random(928/32))
my_x=random(room_width-platform_size*32)
i=0
repeat (platform_size) {
//if floor(random(3))<2 instance_create(my_x+i*32,-64,objBlock) else 
instance_create(my_x+i*32,-64,objBreakBlock)
if round(random(20))=2 instance_create(my_x+i*32,-96,objPickup)
if current_time-objTimer.start>=30000 and round(random(10))=2 instance_create(my_x+i*32,-96,objPickup)
i+=1
}

alarm[0]=48+random(32)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
with objBlock {
if y>=objPlayer.y+95 solid=1 else solid=0
blocky+=3
y=blocky
}

with objBlock {
if solid=1 {
if !place_meeting(x,y,objPlayer) and place_meeting(x,y-4,objPlayer) {
if objPlayer.gravity=0 and objPlayer.vspeed=0 {if objPlayer.moved=0 objPlayer.y+=3 objPlayer.moved=1}
if object_index=objBreakBlock and objPlayer.gravity=0 {
if on=0 alarm[0]=30
on=1
}
}
}
}



with objPlayer {
i=0
if gravity=0 while i<10 and place_free(x,y+1) {move_contact_solid(270,3) i+=1}
}
// --- end code ---

// ===== EVENT: keypress R (type=9, subtype=82) =====
// --- code action ---
room_restart()
// --- end code ---
