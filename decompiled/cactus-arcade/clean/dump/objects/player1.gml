// object player1 (index 7)
// sprite: sprite18
// mask: sprite19
// parent: player
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if !instance_exists(sound_player) {nospawn=1 instance_destroy() exit}
reload=0
image_speed=1
attract=0
my_id=instance_create(x,y,pripple)
my_id.my_color=c_white
gun=0
start=100
ammo=0
weapon=""
limit=0
nospawn=0
points=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if nospawn=1 exit
instance_create(x,y,pripple)
instance_create(x,y,pblow)
my_id=instance_create(x,y,screen_shake)
my_id.shake_minus=0.2
if sound_player.tries=0 sound_player.alarm[0]=480 else sound_player.alarm[0]=320
sound_player.alarm[1]=60
sound_player.dead_show=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
speed=0
image_blend=c_white
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if gun>0 gun-=1
if reload>0 reload-=1
if speed>0 
{
my_id=instance_create(x,y,smoke)
my_id.image_speed=0.5
}
// --- end code ---

// ===== EVENT: collision with new_enemy (type=4, subtype=114) =====
// --- code action ---
if speed>0 
{
if other.object_index=squid or other.object_index=tentacle or other.object_index=armed_tentacle
{
my_id=instance_create(x,y,mini_explosion)
my_id.depth=1
if squid.stage=0 {if squid.shield>0 squid.shield-=5}
if squid.stage=1 {if !object_index=squid {if other.energie>0 other.energie-=5 else {with other instance_destroy()}}}
if squid.stage=2 {if other.energie>0 other.energie-=5 else other.imdead=1}
exit
}
with other instance_destroy() exit}
if start>0 exit
instance_destroy()
// --- end code ---

// ===== EVENT: collision with enemy_projectile (type=4, subtype=34) =====
// --- code action ---
if start>0 exit 
if speed=0 instance_destroy()
// --- end code ---

// ===== EVENT: collision with piece (type=4, subtype=5) =====
// --- code action ---
if speed>0 {with other instance_destroy()} else {if start>0 exit instance_destroy()}
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if gun>0 exit
if reload>0 or vspeed<0 exit
if keyboard_check(ord('X'))=0
{
sound_play(jump)
image_blend=c_yellow
if keyboard_check(vk_left) hspeed=-10
if keyboard_check(vk_up) vspeed=-10
if keyboard_check(vk_down) vspeed=10
if keyboard_check(vk_right) hspeed=10
if speed=0 vspeed=-10
alarm[0]=15
reload=30
}
else
{
my_id=instance_nearest(x,y,shot)
if my_id<=0 exit
if my_id.dangerous=1 exit
reload=5
sound_play(pshoot)
if point_distance(x,y,my_id.x,my_id.y)<96
{
my_id.dangerous=1
my_id.direction=90-5+random(10)
my_id.gravity=0
my_id.speed=10
}
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if speed>0 exit
if y+3<475 y+=3 else y=475
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if speed>0 exit
if x+3<635 x+=3 else x=635
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if speed>0 exit
if y-3>5 y-=3 else y=5
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if speed>0 exit
if x-3>5 x-=3 else x=5
// --- end code ---

// ===== EVENT: other intersect_boundary (type=7, subtype=1) =====
// --- code action ---
speed=0
image_blend=c_white
if x<5 x=5
if y<5 y=5
if x>635 x=635
if y>475 y=475
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if start>0 {if frac(start/2)=0 draw_my_sprite() start-=1} else draw_my_sprite()
if speed>0 
{
draw_sprite_ext(sprite96,alarm[0],x,y,0.5+alarm[0]*0.025,0.5+alarm[0]*0.025,direction+90,make_color_hsv(20+random(10),180+random(75),255),1-(1-alarm[0]*0.1))
}
if keyboard_check(ord('X'))
{
if (round(random(4)))=1
{
points=3+random(3)
i=0
repeat (points)
{
point_x[i]=-10+random(20)
point_y[i]=-10+random(20)
i+=1
}
repeat (points-1)
{
i-=1
draw_set_color(make_color_hsv(0,255-random(255),255-random(100)))
draw_line(x+point_x[i],y+point_y[i],x+point_x[i-1],y+point_y[i-1])
}
}
else
{
i=0
repeat points
{
point_x[i]-=2-random(4)
point_y[i]-=2-random(4)
i+=1
}
repeat (points-1)
{
i-=1
draw_set_color(make_color_hsv(0,255-random(255),255-random(100)))
draw_line(x+point_x[i],y+point_y[i],x+point_x[i-1],y+point_y[i-1])
}
}
}
// --- end code ---

// ===== EVENT: keyrelease Z (type=10, subtype=90) =====
// --- code action ---
if speed>0 {speed=0 image_blend=c_white}
// --- end code ---
