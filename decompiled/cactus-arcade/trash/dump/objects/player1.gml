// object player1 (index 1)
// sprite: sprite0
// mask: sprite7
// parent: player
// solid=0 visible=1 depth=-5 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
repeat (35)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2+random(2)
}
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if keyboard_check(ord('X')) image_blend=merge_color(c_white,c_aqua,image_speed)
if keyboard_check(ord('Z')) image_blend=merge_color(c_white,c_orange,image_speed)
if image_speed=0 image_blend=c_white
if !keyboard_check(vk_left) and !keyboard_check(vk_right)
{
if hspeed>0.25 hspeed-=0.25 else {if hspeed<0 hspeed+=0.25 else hspeed=0}
}
if !keyboard_check(vk_up) and !keyboard_check(vk_down)
{
if vspeed>0.25 vspeed-=0.25 else {if vspeed<0 vspeed+=0.25 else vspeed=0}
}
image_angle=-hspeed*10
// --- end code ---

// ===== EVENT: collision with enemybullet (type=4, subtype=4) =====
// --- code action ---
instance_destroy()
repeat (25)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=3
}
gameplay.level=0
gameplay.god=0
gameplay.alpha=0
explode()
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if reload>0 exit
if keyboard_check(ord('X')) exit
if image_speed<1 image_speed+=0.0025 else
{
instance_destroy()
repeat (35)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=4
}
}
my_id=instance_create(x+lengthdir_x(24,image_angle+90),y+lengthdir_y(24,image_angle+90),shot)
my_id.speed=8+image_speed*8
my_id.image_yscale=1+image_speed
my_id.direction=image_angle+90
my_id.image_angle=image_angle
my_id.target=image_speed*25+random(image_speed*25)
my_id.type=0
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if reload>0 exit
if keyboard_check(ord('Z')) 
{
if image_speed<1 image_speed+=0.0075 else
{
instance_destroy()
repeat (35)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=4
}
}
add=15
gameplay.time-=1
repeat (2)
{
my_id=instance_create(x+lengthdir_x(24,image_angle+90),y+lengthdir_y(24,image_angle+90),shot)
my_id.speed=8+image_speed*8
my_id.image_yscale=1+image_speed
my_id.direction=image_angle+90+add
my_id.image_angle=image_angle+add
my_id.target=(image_speed+0.2)*25+random(image_speed*25)
my_id.type=0
add-=30
}
}
else
{
if image_speed<1 image_speed+=0.0025 else
{
instance_destroy()
repeat (35)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=4
}
}
my_id=instance_create(x+lengthdir_x(24,image_angle+90),y+lengthdir_y(24,image_angle+90),shot)
my_id.speed=8+image_speed*8
my_id.image_yscale=1+image_speed
my_id.direction=image_angle+90
my_id.image_angle=image_angle
my_id.target=(image_speed+0.2)*25+random(image_speed*25)
my_id.type=1
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if vspeed<3 vspeed+=0.25
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if hspeed<3 hspeed+=0.25
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if vspeed>-3 vspeed-=0.25
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if hspeed>-3 hspeed-=0.25
// --- end code ---

// ===== EVENT: other intersect_boundary (type=7, subtype=1) =====
// --- code action ---
if x<0 {x=0 hspeed=abs(hspeed)}
if y<0 {y=0 vspeed=abs(vspeed)}
if x>640 {x=640 hspeed=-abs(hspeed)}
if y>480 {y=480 vspeed=-abs(vspeed)}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite6,random(16),x,y,1+random(2),1+random(2),random(360),c_white,1)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if image_speed>0.75
{
execute_string("draw_set_font(font"+string(floor(random(8)))+")")
draw_set_valign(fa_center)
draw_set_halign(fa_center)
draw_set_color(c_red)
draw_text_transformed(320-3+random(6),240-3+random(6),"WARNING!#OVERHEAT!",1+random(0.01),1+random(0.01),-6+random(12))
draw_set_valign(fa_top)
draw_set_halign(fa_left)
sound_play(larm)
}
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if reload>0 exit
repeat (25)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=3
}
explode()
instance_destroy()
my_id=instance_create(x,y,player2)
my_id.reload=20
// --- end code ---

// ===== EVENT: keyrelease Z (type=10, subtype=90) =====
// --- code action ---
image_speed=0
my_id=instance_create(x,y,trace)
my_id.image_angle=image_angle
my_id.image_blend=image_blend
// --- end code ---

// ===== EVENT: keyrelease X (type=10, subtype=88) =====
// --- code action ---
image_speed=0
my_id=instance_create(x,y,trace)
my_id.image_angle=image_angle
my_id.image_blend=image_blend
// --- end code ---
