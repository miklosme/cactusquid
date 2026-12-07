// object manturret (index 96)
// sprite: manturret_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
reload=0
my_dir=0
image_speed=0
energie=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0
{
if sprite_index=manturret_spr
{
sprite_index=emptyturret
if round(image_index)<=3 instance_create(x-16,y,falling_man) else instance_create(x+16,y,falling_man)
}
x=neckboss.x
y=neckboss.y+32
exit
}
image_index=(120+lengthdir_x(100,my_dir))*(1/30)
x=neckboss.x
y=neckboss.y+32
if neckboss.phase>1 or neckboss.phase<1 exit
my_dir+=1
if reload>0 reload-=1 else
{
reload=60
dir=(120+lengthdir_x(100,my_dir))
sound_play(expell2)
repeat (5)
{
my_id=instance_create(x+lengthdir_x(36,(120+lengthdir_x(100,my_dir))),y+lengthdir_y(36,(120+lengthdir_x(100,my_dir))),small_blood)
my_id.speed=4
my_id.direction=dir
dir+=5
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
