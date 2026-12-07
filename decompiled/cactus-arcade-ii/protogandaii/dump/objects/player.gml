// object player (index 2)
// sprite: sprPlayer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=4
color=1
reload=0
charge=0
mypower=100
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if keyboard_check(ord('X'))=1 mypower-=0.2 else {if mypower<100 mypower+=0.2-keyboard_check(ord('Z'))*0.1}
if mypower<0 {mypower=0 charge=0}
// --- end code ---

// ===== EVENT: collision with ebullet (type=4, subtype=5) =====
// --- code action ---
instance_destroy()
instance_create(x,y,hit)
sound_play(explode1)
// --- end code ---

// ===== EVENT: collision with part (type=4, subtype=0) =====
// --- code action ---
instance_destroy()
instance_create(x,y,hit)
sound_play(explode1)
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if keyboard_check(ord('X')) exit
if reload>0 exit
my_id=instance_create(x,y-16,bullet)
my_id.image_blend=c64_red
my_id.vspeed=-16
reload=3
sound_play(shoot2)
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if keyboard_check(ord('Z')) and mypower>0
{
mypower-=0.5
with ebullet {if point_distance(x,y,player.x,player.y)<100 motion_add(point_direction(player.x,player.y,x,y),0.25)}
with part {if gravity>0 {if point_distance(x,y,player.x,player.y)<100 motion_add(point_direction(player.x,player.y,x,y),1)}}
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if y<410 y+=6
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if x<608 x+=6
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if y>32 y-=6
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if x>32 x-=6
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_index=0
image_blend=c64_aqua
draw_snap()
image_index=1
image_blend=c64_red
draw_snap()
start_x=60
repeat (mypower*0.1)
{
draw_set_color(c64_brown)
draw_rectangle(start_x,445,start_x+44,435,0)
start_x+=52
}
// --- end code ---

// ===== EVENT: keyrelease X (type=10, subtype=88) =====
// --- code action ---
if charge<60 or mypower=0 {charge=0 exit}
my_id=instance_create(x,y,big_bullet)
if charge>240 charge=240
my_id.scale=2+round((charge-60)/60)*2
charge=0
// --- end code ---
