// object tedfuzz (index 0)
// sprite: sprite0
// mask: sprite1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
active=1
message="Ted: Where's the my#bananas?"
sound_play(ted_speak)
message_time=180
draw_set_color(c_white)
draw_set_font(font0)
rooms=0
progress=0
onfire=0
nuts=0
bananad=0
dead=0
coconuted=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if dead>1 dead-=1
if dead=1 
{
sprite_index=sprite21
speed=0
message=""
message_time=0
active=0
if !instance_exists(end_text) instance_create(320,480,end_text)
exit
}
if message="ZZZZZZZ!!!" and message_time>0 sprite_index=sprite22 else sprite_index=sprite0
if message_time>0 {message_time-=1 active=0} else active=1
if !keyboard_check(vk_up) and !keyboard_check(vk_left) or active=0 {image_speed=0}
image_angle=direction
if keyboard_check(vk_up) speed=3
if keyboard_check(vk_down) speed=-3

if speed>0 or speed<0
{ 
if active=0 {speed=0 image_speed=0 exit}
image_speed=0.1
}
if onfire>0
{
if onfire=1 
{
repeat 20
instance_create(x-40+random(80),y-40+random(80),fire)
repeat 10
instance_create(x-60+random(120),y-60+random(120),blood)
instance_destroy()
sound_play(explode)
}
else onfire-=1
}
// --- end code ---

// ===== EVENT: collision with ghost_banana (type=4, subtype=21) =====
// --- code action ---
if bananad=0
{
message="Ted: It's a ghost banana!#Waaaah!"
message_time=140
bananad=1
}
// --- end code ---

// ===== EVENT: collision with coconut (type=4, subtype=19) =====
// --- code action ---
if coconuted=0
{
message="Ted: I find the my#coconuts! I can throw them#with Z!!"
message_time=200
coconuted=1
}
if other.speed=0 {with other instance_destroy() nuts+=1 sound_play(click)}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if active=0 exit
direction-=4
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if active=0 exit
direction+=4
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
with temp instance_destroy()
repeat 5+random(10)//grass
{
instance_create(random(room_width),random(room_height),grass)
}
if round(random(3))=1//flowers
{
repeat 10+random(20) instance_create(random(room_width),random(room_height),flower)
}
if round(random(10))=1//coconuts
{
repeat 1+random(10) instance_create(random(room_width),random(room_height),coconut)
}
background_color=make_color_hsv(0,180,random(100))

if progress=0 and rooms>0//find tarry
{
if round(random(4))=1 instance_create(320-40+random(80),240-40+random(80),Tarry)
}
if progress=1 and rooms>10//find bootdisk
{
if round(random(4))=1 instance_create(320-40+random(80),240-40+random(80),bootdisk)
}
if progress=2 and rooms>15//find tarry
{
if round(random(4))=1 instance_create(320-40+random(80),240-40+random(80),Tarry)
}
if progress=3 and rooms>20//find note
{
if round(random(4))=1 instance_create(320-40+random(80),240-40+random(80),note)
}
if progress=4 and rooms>25//find Ped
{
if round(random(4))=1 instance_create(320-40+random(80),240-40+random(80),Ped)
}
if progress=5 and rooms>25//find Zed
{
if round(random(4))=1 instance_create(320-40+random(80),240-40+random(80),Zed)
}
if progress=6 and rooms>35//find lake
{
if round(random(4))=1 instance_create(320,240,lake)
}
if progress=7 and rooms>40//find Giant Jed
{
if round(random(4))=1 instance_create(320,240,Giant_Jed)
}
if progress=8 and rooms>50//die
{
if round(random(4))=1 tedfuzz.dead=30
}

if !instance_exists(important) and progress>1 and progress<8
{
if round(random(4))=1 instance_create(320-40+random(80),240-40+random(80),hostile)
if round(random(6))=1 {repeat ceil(random(10)) instance_create(random(room_width),random(room_height),ghost_banana)}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x>room_width x-=room_width
if x<0 x+=room_width
if y<0 y+=room_height
if y>room_height y-=room_height
rooms+=1
room_restart()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if message_time>0 draw_text_ext_transformed(10,10,message,-1,-1,2.3,2.3,-2)
if onfire>0
{
repeat (round(random(4))) draw_sprite_ext(sprite7,floor(random(3)),x-30+random(60),y-30+random(60),0.5+random(0.5),0.5+random(0.5),random(4),c_white,1)
}
if dead=0 draw_text_ext_transformed(10,420,'coconuts:'+string(nuts),-1,-1,2.3,2.3,-2)
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if nuts>0 and active=1
{
my_bullet=instance_create(x,y,coconut)
my_bullet.direction=direction
my_bullet.speed=8
nuts-=1
sound_play(throw)
}
// --- end code ---

// ===== EVENT: keyrelease down (type=10, subtype=40) =====
// --- code action ---
speed=0
// --- end code ---

// ===== EVENT: keyrelease up (type=10, subtype=38) =====
// --- code action ---
speed=0
// --- end code ---
