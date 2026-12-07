// object objSpaceMan (index 1)
// sprite: sprSpaceMan
// mask: sprMask
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0
reload=4
//view_object[0]=object_index
with objVehicle solid=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if place_free(x,y+1) {image_index=0 gravity=0.5} else gravity=0
// --- end code ---

// ===== EVENT: collision with objWoman (type=4, subtype=9) =====
// --- code action ---
room=Title
global.start+=1
// --- end code ---

// ===== EVENT: collision with objHouse (type=4, subtype=6) =====
// --- code action ---
if other.solid=1
{
move_contact_solid(direction,speed)
vspeed=0
}
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=2) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
// --- end code ---

// ===== EVENT: collision with objVehicle (type=4, subtype=0) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if place_free(x+abs(image_xscale)*(2),y) x+=abs(image_xscale)*(2)
image_index+=0.5
image_xscale=abs(image_xscale)
if x>room_width x=room_width
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
vspeed-=0.75
if vspeed<-16 vspeed=-16
if image_xscale>0 my_id=instance_create(x-image_xscale-4,y+image_yscale*4,objSmoke)
if image_xscale<0 my_id=instance_create(x-image_xscale,y+image_yscale*4,objSmoke)
my_id.vspeed=4
my_id.gravity_direction=90
my_id.gravity=0.2
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if place_free(x-abs(image_xscale)*(2),y) x-=abs(image_xscale)*(2)
image_index+=0.5
image_xscale=-abs(image_xscale)
if x<0 x=0
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
my_id=instance_create(x+16,y+12,objShot1)
my_id.hspeed=image_xscale*4
my_id.image_xscale=image_xscale
sound_play(shoot2)
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if reload>0 exit
if place_meeting(x,y+1,objVehicle)
{
objVehicle.solid=0
objVehicle.active=1
instance_destroy()
//view_object[0]=objVehicle
}
// --- end code ---
