// object walker (index 32)
// sprite: sprite17
// mask: sprite18
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
action_move_contact(270, -1, 0);
// --- code action ---
active=0
image_speed=0
my_speed=0
room_set_persistent(room13,1)
if global.colors=0 image_blend=global.color else image_blend=c_lime
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
room_set_persistent(room13,0)
with board {if start=2 instance_destroy()}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_meeting(x,y,wall)
{
if !place_meeting(x,y+10,wall) y+=1
if !place_meeting(x,y-10,wall) y-=1
}
image_alpha=0.5+random(0.5)
if active=1 
{
if instance_exists(player) {player.x=x player.y=y}
if place_free(x,y+1)
{
gravity=0.15
gravity_direction=270
image_speed=0
if display_mouse_get_x()<300 display_mouse_set(300,display_mouse_get_y())
if display_mouse_get_x()>340 display_mouse_set(340,display_mouse_get_y())
my_speed+=(display_mouse_get_x()-320)/80
display_mouse_set(320,240)
if my_speed>6 my_speed=6
if my_speed<-6 my_speed=-6
}
else 
{
gravity=0
if display_mouse_get_x()<300 display_mouse_set(300,display_mouse_get_y())
if display_mouse_get_x()>340 display_mouse_set(340,display_mouse_get_y())
my_speed+=(display_mouse_get_x()-320)/40
if my_speed>8 my_speed=8
if my_speed<-8 my_speed=-8
display_mouse_set(320,240)
if mouse_check_button(mb_left) {if my_speed<0 vspeed=-5+(my_speed/2) else vspeed=-3-(my_speed/2)}
image_speed=my_speed/10
if my_speed>0.1 my_speed-=0.075 else {if my_speed<-0.1 my_speed+=0.075 else my_speed=0}
}
if place_free(x+my_speed,y) x+=my_speed else {if my_speed>0 move_contact_solid(0,-1) else move_contact_solid(180,-1) my_speed=0}

}
if vspeed>5 vspeed=5
// --- end code ---

// ===== EVENT: collision with quarantine (type=4, subtype=51) =====
// --- code action ---
with player active=1
with board 
{
instance_destroy()
sound_play(die)
sound_play(die2)
dir=0 
repeat (12)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=30
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=5 
repeat (18)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=6
my_bullet.direction=dir
dir+=20
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
}

instance_destroy()
sound_play(die)
sound_play(die2)
dir=0 
repeat (12)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=30
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=5 
repeat (18)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=6
my_bullet.direction=dir
dir+=20
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
// --- end code ---

// ===== EVENT: collision with board (type=4, subtype=36) =====
// --- code action ---
if mask_index=sprite18 
{
move_contact_solid(direction,speed)
vspeed=0
}
// --- end code ---

// ===== EVENT: collision with object35 (type=4, subtype=35) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
// --- end code ---

// ===== EVENT: collision with enemy_bullet (type=4, subtype=23) =====
// --- code action ---
with player instance_destroy()
with board 
{
if start=0 exit
instance_destroy()
sound_play(die)
sound_play(die2)
dir=0 
repeat (12)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=30
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=5 
repeat (18)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=6
my_bullet.direction=dir
dir+=20
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
}

instance_destroy()
sound_play(die)
sound_play(die2)
dir=0 
repeat (12)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=30
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=5 
repeat (18)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=6
my_bullet.direction=dir
dir+=20
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
// --- end code ---

// ===== EVENT: collision with wall (type=4, subtype=1) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
other.active=0 other.speed=0
if active=0
{
if other.x>=x-1 and other.x<=x+1
{
other.x=x
}
else 
{
if other.x<x other.x+=1
if other.x>x other.x-=1
}

if other.y>=y-1 and other.y<=y+1
{
other.y=y
}
else 
{
if other.y<y other.y+=1
if other.y>y other.y-=1
}

if other.x=x and other.y=y {active=1 with walk_wall on=0 persistent=1 display_mouse_set(320,240) sound_play(open)}
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
x-=my_speed
y-=vspeed
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if room=room_last and x>room_width game_end() else
{
y-=1
if x>room_width {x-=room_width room_goto_next()}
if y>room_height {y-=room_height room_goto_next()}
if x<0 {if room=room16 x=0 else {room_goto_previous() x+=room_width}}
if y<0 {y+=room_height room_goto_previous()}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x<0 {if room=room16 x=0}
if active=1 and !instance_exists(player) {instance_destroy() exit}
if active=1 draw_sprite_ext(sprite_index,image_index,player.x,player.y,image_xscale,image_yscale,image_angle,image_blend,image_alpha) else draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
