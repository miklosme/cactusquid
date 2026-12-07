// object player2 (index 22)
// sprite: sprite14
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
my_dir=0
amount=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !keyboard_check(vk_left) and !keyboard_check(vk_right)
{
if hspeed>0.25 hspeed-=0.25 else {if hspeed<0 hspeed+=0.25 else hspeed=0}
}
if !keyboard_check(vk_up) and !keyboard_check(vk_down)
{
if vspeed>0.25 vspeed-=0.25 else {if vspeed<0 vspeed+=0.25 else vspeed=0}
}
image_angle=-hspeed*10
if reload>0 reload-=1
if my_dir<360 my_dir+=10 else my_dir=0
image_blend=merge_color(c_white,make_color_hsv(random(255),255,255),amount)
if amount>0 amount-=0.005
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
if keyboard_check(ord('X'))
{
if reload>0 exit
reload=3
my_id=instance_create(x,y,missile)
my_id.direction=180+random(180)
my_id.speed=random(6)
exit
}
if reload>0 exit
reload=1
my_id=instance_create(x+lengthdir_x(29,image_angle+80),y+lengthdir_y(29,image_angle+80),shot2)
my_id.speed=13
my_id.direction=image_angle+80+lengthdir_x(10,my_dir)
my_id=instance_create(x+lengthdir_x(29,image_angle+100),y+lengthdir_y(29,image_angle+100),shot2)
my_id.speed=13
my_id.direction=image_angle+100-lengthdir_x(10,my_dir)
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if keyboard_check(ord('Z')) exit
if amount<1 amount+=0.015 else {instance_destroy() explode()}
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
if keyboard_check(ord('X')) and !keyboard_check(ord('Z'))
{
if reload=0
{
with instance_nearest(x,y,enemybullet)
{
draw_sprite_ext(sprite17,random(16),x,y,point_distance(x,y,player.x,player.y)/8,0.2+random(1.6),point_direction(x,y,player.x,player.y),make_color_hsv(random(255),random(255),255),0.5+random(0.5))
if round(random(6))=1 {instance_create(x,y,smoke2) instance_destroy()}
}
}
if amount>0.65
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
my_id=instance_create(x,y,player1)
my_id.reload=20
// --- end code ---
