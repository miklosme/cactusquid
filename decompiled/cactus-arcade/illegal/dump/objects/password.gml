// object password (index 29)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
direction=90
alarm[0]=60
my_dir=0
reload=0
number=0
c_number=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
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

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
reload=0
direction=90
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=60
if reload=1 exit
sound_play(clock)
direction-=360/12
if direction<0 direction+=360
if direction=90 c_number=0
if direction=120 c_number=11
if direction=150 c_number=10
if direction=180 c_number=9
if direction=210 c_number=8
if direction=240 c_number=7
if direction=270 c_number=6
if direction=300 c_number=5
if direction=330 c_number=4
if direction=360 or direction=0 c_number=3
if direction=30 c_number=2
if direction=60 c_number=1
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=2) =====
// --- code action ---
if reload=0
{
direction=90
reload=1
alarm[1]=60
if !c_number=first_n and !c_number=second_n and !c_number=third_n and !c_number=fourth_n {number=0 sound_play(failure) exit}
if number=0 and c_number=first_n {number+=1 sound_play(accepted) exit}
if number=1 and c_number=second_n {number+=1 sound_play(accepted) exit}
if number=2 and c_number=third_n {number+=1 sound_play(accepted) exit}
if number=3 and c_number=fourth_n {instance_destroy()}
}
with other instance_destroy()
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
first_n=string_copy(string(object6.number),1,1)
first_n=real(first_n)
second_n=string_copy(string(object6.number),2,1)
second_n=real(second_n)
third_n=string_copy(string(object6.number),3,1)
third_n=real(third_n)
fourth_n=string_copy(string(object6.number),4,1)
fourth_n=real(fourth_n)
number=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
my_dir+=2
draw_set_color(c_black)
draw_set_alpha(1)
draw_circle(x,y+lengthdir_y(2,my_dir),16,0)
if reload=0 draw_set_alpha(0.5+random(0.5)) else draw_set_alpha(0.25+random(0.25))
if global.colors=1 draw_set_color(c_red) else draw_set_color(global.color)
draw_circle(x,y+lengthdir_y(2,my_dir),16,1)
draw_line(x+lengthdir_x(24,direction),y+lengthdir_y(24,direction),x+lengthdir_x(40,direction),y+lengthdir_y(40,direction))
dir=0
repeat (12)
{
draw_line(x+lengthdir_x(34,dir),y+lengthdir_y(34,dir),x+lengthdir_x(40,dir),y+lengthdir_y(40,dir))
dir+=360/12
}
// --- end code ---
