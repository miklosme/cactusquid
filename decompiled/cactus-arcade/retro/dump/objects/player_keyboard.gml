// object player_keyboard (index 0)
// sprite: sprite0
// mask: -1
// parent: player
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
powerup=0
bullet_dir=0
bullet_change=0.2
bullets=200
mag=200
image_xscale=0
image_yscale=0
target=0
display_mouse_set(400,mouse_y)
fire=0
friction=0.05
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
with gameplay
{
if gamescore>highscore
{
file_delete('retro2.bh')
highscore=gamescore
my_file=file_text_open_write('retro2.bh')
file_text_write_string(my_file,string(gamescore*768))
repeat (30)
{
file_text_writeln(my_file)
file_text_write_string(my_file,string(gamescore*random(999)))
}
file_text_close(my_file)
}
}
dir=0
repeat(36)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=10
}
dir=5
repeat(36)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=2
my_bullet.direction=dir
dir+=10
}
sound_play(die)
sound_play(expload)
gameplay.homing=0
gameplay.time_slow=0
gameplay.bounce=0
gameplay.explosion=10
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale<1
{
image_xscale+=0.05
image_yscale+=0.05
}
if !keyboard_check(ord('Z')) {if mag<bullets mag+=powerup+2}
if mag>bullets mag=bullets
if speed>10 speed=10
// --- end code ---

// ===== EVENT: collision with enemy3 (type=4, subtype=6) =====
action_kill_object();
with (other) action_kill_object();

// ===== EVENT: collision with enemy2 (type=4, subtype=4) =====
action_kill_object();
with (other) action_kill_object();

// ===== EVENT: collision with enemy1 (type=4, subtype=3) =====
action_kill_object();
with (other) action_kill_object();

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if reload=0 and powerup=0 and mag>0
{
my_bullet=instance_create(x,y,bullet)
my_bullet.direction=90
my_bullet.speed=12
alarm[0]=3
reload=1
mag-=1
sound_play(gunsound)
}
if reload=0 and powerup=1 and mag>0
{
my_bullet=instance_create(x-12,y,bullet)
my_bullet.direction=90-2+random(4)
my_bullet.speed=12
my_bullet=instance_create(x+12,y,bullet)
my_bullet.direction=90+2-random(4)
my_bullet.speed=12
alarm[0]=3
reload=1
mag-=2
sound_play(gunsound)
}
if reload=0 and powerup=2 and mag>0
{
if bullet_dir<-8 bullet_change=0.2
if bullet_dir>8 bullet_change=-0.2
my_bullet=instance_create(x,y,bullet)
my_bullet.direction=90
my_bullet.speed=12
my_bullet=instance_create(x-12,y,bullet)
my_bullet.direction=90+bullet_dir
my_bullet.speed=12
my_bullet=instance_create(x+12,y,bullet)
my_bullet.direction=90-bullet_dir
my_bullet.speed=12
alarm[0]=3
reload=1
bullet_dir+=bullet_change
mag-=3
sound_play(gunsound)
}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
motion_add(0,0.2)
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
motion_add(180,0.2)
// --- end code ---

// ===== EVENT: other intersect_boundary (type=7, subtype=1) =====
// --- code action ---
x=xprevious
direction-=180
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if target>0
{
target-=1
my_target=instance_nearest(x,y,enemies)
if distance_to_object(my_target)<200
{
sound_play(laser)
if my_target.energie>0 my_target.energie-=1 else {with my_target instance_destroy() sound_play(expload) exit}
if floor(random(2))=1 draw_set_color(c_white) else draw_set_color(c_ltgray)
draw_line(my_target.x,my_target.y,x,y)
draw_line(my_target.x,my_target.y,x-1,y)
draw_line(my_target.x,my_target.y,x+1,y)
}
}
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,c_white,1)
if keyboard_check(ord('Z')) {if mag>0 draw_sprite(sprite3,image_index,x-4+random(8),y-4+random(8))} else
if mag<bullets draw_sprite_ext(sprite3,0,x,y,1+random(0.3),1+random(0.3),random(360),c_white,0.4+random(0.2))
if round(random(4))=1 and keyboard_check(ord('Z')) and mag>0
{
times=6+random(6)
number=0
    repeat (times)
    {
    light_x[number]=x-20+random(40)
    light_y[number]=y-20+random(40)
    number+=1
    }
number=0
    repeat (times-1)
    {
    chance=floor(random(3))
    if chance=0 draw_set_color(c_white)
    if chance=1 draw_set_color(c_ltgray)
    if chance=2 draw_set_color(c_gray)
    draw_line(light_x[number],light_y[number],light_x[number+1],light_y[number+1])
    number+=1
    }
}
if mag<bullets
{
pie_draw=360*(mag/bullets)
draw_set_color(c_white)
draw_line(x,y,x,y-16)
draw_line(x,y,x+lengthdir_x(16,90+pie_draw),y+lengthdir_y(16,90+pie_draw))
}
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if powerup=0 and mag>50 and instance_number(missile)<4
{
sound_play(missile_snd)
instance_create(x,y,missile)
mag-=50
}
if powerup=1 and mag>100 and instance_number(missile)<9
{
sound_play(missile_snd)
instance_create(x,y,missile)
instance_create(x,y,missile)
mag-=100
}
if powerup=2 and mag>250 and instance_number(missile)<21
{
sound_play(missile_snd)
instance_create(x,y,missile)
instance_create(x,y,missile)
instance_create(x,y,missile)
instance_create(x,y,missile)
mag-=250
}
// --- end code ---
