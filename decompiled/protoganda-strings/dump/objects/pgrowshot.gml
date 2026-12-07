// object pgrowshot (index 42)
// sprite: sprite12
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.01
image_yscale=0.01
color=c_red
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=speed
if image_xscale<scale {image_xscale+=0.05 image_yscale=image_xscale} else {if speed=0 {sound_play(sound6) if instance_exists(enemy) direction=point_direction(x,y,enemy.x,enemy.y) else direction=point_direction(x,y,160,-400)} speed=5}
// --- end code ---

// ===== EVENT: collision with rocket (type=4, subtype=19) =====
// --- code action ---
global.my_x=x
global.my_y=y
global.dist=25+50*scale
with rocket
{
if point_distance(x,y,global.my_x,global.my_y)<global.dist
{
instance_destroy()
instance_create(x,y,explosion)
}
}
instance_destroy()
sound_play(sound0)
sound_play(sound1)
repeat (round(1+random(5)))
{
my_id=instance_create(x,y,fragment)
my_id.direction=random(360)
my_id.speed=1+random(2)
}
repeat (64)
{
my_id=instance_create(other.x,other.y,spark)
my_id.direction=random(360)
my_id.speed=random(3)
}
dir=-45+random(90)
repeat (32)
{
my_id=instance_create(x,y,explosion)
my_id.direction=dir
my_id.speed=2+random(1)
my_id.image_angle=dir
my_id.gravity=0
my_id.friction=0
dir+=22.5
}
dir=-45+random(90)
repeat (16)
{
my_id=instance_create(x,y,explosion)
my_id.direction=dir
my_id.speed=random(0.5)
my_id.image_angle=dir
my_id.gravity=0
my_id.friction=0
dir+=45
}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=9) =====
// --- code action ---
instance_destroy()
other.energie-=scale*750
global.my_score+=scale*750
gameplay.shake=1
if other.energie<=0 exit
sound_play(sound0)
sound_play(sound1)
repeat (round(1+random(5)))
{
my_id=instance_create(x,y,fragment)
my_id.direction=random(360)
my_id.speed=1+random(2)
}
repeat (64)
{
my_id=instance_create(other.x,other.y,spark)
my_id.direction=random(360)
my_id.speed=random(3)
}
dir=-45+random(90)
repeat (32)
{
my_id=instance_create(x,y,explosion)
my_id.direction=dir
my_id.speed=2+random(1)
my_id.image_angle=dir
my_id.gravity=0
my_id.friction=0
dir+=22.5
}
dir=-45+random(90)
repeat (16)
{
my_id=instance_create(x,y,explosion)
my_id.direction=dir
my_id.speed=random(0.5)
my_id.image_angle=dir
my_id.gravity=0
my_id.friction=0
dir+=45
}
// --- end code ---

// ===== EVENT: other user0 (type=7, subtype=10) =====
// --- code action ---
instance_destroy()
other.energie-=scale*100
gameplay.shake=1
atmosphere.flash=80
sound_play(sound0)
sound_play(sound1)
repeat (round(1+random(5)))
{
my_id=instance_create(x,y,fragment)
my_id.direction=random(360)
my_id.speed=1+random(2)
}
repeat (64)
{
my_id=instance_create(other.x,other.y,spark)
my_id.direction=random(360)
my_id.speed=random(3)
}
dir=-45+random(90)
repeat (32)
{
my_id=instance_create(x,y,explosion)
my_id.direction=dir
my_id.speed=2+random(1)
my_id.image_angle=dir
my_id.gravity=0
my_id.friction=0
dir+=22.5
}
dir=-45+random(90)
repeat (16)
{
my_id=instance_create(x,y,explosion)
my_id.direction=dir
my_id.speed=random(0.5)
my_id.image_angle=dir
my_id.gravity=0
my_id.friction=0
dir+=45
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_shading(1)
d3d_set_hidden(0)
d3d_set_lighting(0)
if speed>0 {image_xscale=scale-0.02+random(0.04) image_yscale=image_xscale} else {if instance_exists(master) {x=master.x y=master.y} else event_perform(ev_user0,0)}
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,0.5+random(0.25))
draw_set_blend_mode(bm_add)
draw_circle_color(x,y,1+29*image_xscale,color,c_black,0)
draw_circle_color(x-0.25,y-0.25,9*image_xscale,c_white,c_black,0)
draw_set_blend_mode(bm_normal)
d3d_set_hidden(1)
// --- end code ---
