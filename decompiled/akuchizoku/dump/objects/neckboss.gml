// object neckboss (index 92)
// sprite: neckboss_spr
// mask: -1
// parent: boss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
stretch=0
my_id1=id
i=0
repeat (4)
{
my_id=instance_create(x,y,neckpiece)
my_id.target=my_id1
my_id.angle=i
i+=10
my_id1=my_id
}
my_id=instance_create(x,y,neckeye)
my_id.target=my_id1
my_id.angle=i
image_xscale=8
image_yscale=8
image_speed=0.2
my_dir=0
amount=1.5
on=0
turret=0
instance_create(x,y,bossturret)
instance_create(x,y,manturret)
instance_create(x,y,necktail)
tail=0
phase=0
alarm[0]=500
energie=300
hurt_spr=nnspr
alpha=0
ready=0
name='"EYE UNIT"#11:25 PM'
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if energie<=0 exit
if phase<2 phase+=1 else phase=0
if phase=1
{
on=1
tail=0
alarm[0]=600
}
if phase=2
{
on=0
tail=1
alarm[0]=240+75
necktail.my_dir=0
}
if phase=0
{
on=0
phase=0
alarm[0]=100
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0
{
manturret.energie=-1
if x>-220 {x-=2} else {with neckpiece instance_destroy() with bossturret instance_destroy() with necktail instance_destroy() with manturret instance_destroy() instance_destroy() exit}
if stretch<1 stretch+=0.05 else stretch=1
if amount>-2.8 amount-=0.1
tail=1
turret=0
exit
}
amount=3+lengthdir_x(1,my_dir)
my_dir+=2
if on=1
{
if alarm[0]<60 turret=1
if stretch<1 stretch+=0.05 else stretch=1
}
else
{
turret=0
if stretch>0 stretch-=0.05 else stretch=0
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x>360 {x-=2 energie=300 alpha=0} else ready=1
draw_sprite_snap()
if alpha>0 and energie>0
{
sprite=sprite_index
alpha-=0.2
image_alpha=alpha
sprite_index=hurt_spr
draw_sprite_snap()
sprite_index=sprite
image_alpha=1
}
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
exit
energie=-1
// --- end code ---
