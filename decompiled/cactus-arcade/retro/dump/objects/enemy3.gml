// object enemy3 (index 6)
// sprite: sprite6
// mask: -1
// parent: enemies
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=1+random(2+(10-gameplay.level/5))
if floor(random(2))=1 change=-1 else change=1
image_speed=vspeed/10
energie=8+(90/gameplay.level)
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if y<room_height
{
gameplay.gamescore+=35
gameplay.explosion=10
start_x=4
start_y=4
repeat 16
{
my_particle=instance_create(x-16+start_x,y-16+start_y,particle2)
my_particle.direction=point_direction(x,y,my_particle.x,my_particle.y)
my_particle.speed=5+random(3)
my_particle.image_angle=image_angle
if start_x<36 start_x+=8 else {start_x=0 start_y+=8}
}
repeat 22
{
my_particle=instance_create(x,y,bullet)
my_particle.direction=random(360)
my_particle.speed=3+random(8)
}
if gameplay.level>10 gameplay.level-=0.25
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=vspeed*change
if y>room_height+32 instance_destroy()
if y<-32 instance_destroy()
if x>room_width+32 instance_destroy()
if x<-32 instance_destroy()
// --- end code ---

// ===== EVENT: collision with missile (type=4, subtype=11) =====
// --- code action ---
sound_play(expload) instance_destroy()
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
if (!action_if_sound(hit))
action_sound(hit, false);
with (other) action_bounce(1, 1);
// --- code action ---
if energie>0 energie-=1 else {sound_play(expload) instance_destroy()}
// --- end code ---
