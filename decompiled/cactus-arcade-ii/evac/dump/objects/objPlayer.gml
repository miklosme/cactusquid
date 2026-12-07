// object objPlayer (index 0)
// sprite: sprPlayer
// mask: sprPlayerMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
draw_set_blend_mode(bm_add)
my_id=instance_create(x,y-32,objMessage)
my_id.my_text="I THINK THERE'S SOMETHING#WRONG WITH MY COMPUTER"
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x,y+1) {gravity=0.5} else gravity=0
if vspeed>8 vspeed=8

if place_meeting(x,y,objLadder) {
gravity=0
vspeed=0
sprite_index=sprClimb
}
else sprite_index=sprPlayer

if gravity>0 image_index=1 

if x>room_width {if room=room_last x=room_width else {x-=room_width room_goto_next()}}
if y>room_height instance_destroy()
// --- end code ---

// ===== EVENT: collision with objFire (type=4, subtype=4) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=1) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if place_meeting(x,y,objLadder) {
if place_free(x,y+2){
image_index+=0.15
y+=2
}
}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if place_free(x+4,y) x+=4
image_index+=0.25
image_xscale=1
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if place_meeting(x,y,objLadder) {if place_free(x,y-4) y-=2 image_index+=0.15 exit}
if !place_free(x,y+1) vspeed=-7
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if place_free(x-4,y) and x-4>0 x-=4
image_index+=0.25
image_xscale=-1
// --- end code ---
