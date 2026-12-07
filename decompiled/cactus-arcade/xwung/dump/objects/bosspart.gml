// object bosspart (index 14)
// sprite: sprite9
// mask: -1
// parent: bosspiece
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
on=0
energie=8
amount=0
restart=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if restart=0 
{
sound_play(sound0)
gameplay.combo+=1
gameplay.combotime=60
gameplay.my_score+=100
if gameplay.scoreshake<10 gameplay.scoreshake=10 
}
if restart=0 number=3+round(random(5)) else number=2+round(random(1))
dir=random(360)
repeat (number)
{
my_id=instance_create(x,y,expl)
my_id.direction=dir
my_id.speed=4+random(12)
dir+=360/number
}
if restart=0
{
my_id=instance_create(x,y,numberdraw)
my_id.number=gameplay.combo
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if turret=1
{
turret=0
my_id=instance_create(x,y,bossturret)
my_id.image_index=turretindex
my_id.image_angle=image_angle
my_id.draw=draw
my_id.reload=reload
if draw=1 my_id.twin=twin.my_id
my_id.turn=turn
on=1
}
vspeed=boss.vspeed
image_blend=merge_color(make_color_hsv(120,150,100+random(55)),c_white,amount)
if amount>0 amount-=0.05
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if draw=1 
{
draw_sprite_ext(sprite_index,image_index*2+1,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if instance_exists(twin)
{
with twin 
{
draw_sprite_ext(sprite_index,image_index*2+1,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
}

draw_sprite_ext(sprite_index,image_index*2,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if instance_exists(twin)
{
with twin 
{
draw_sprite_ext(sprite_index,image_index*2,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
}
}
else
{
if on=1 {if instance_exists(twin.my_id) {on=2 my_id.twin=twin.my_id}}
if !instance_exists(twin)
{
draw_sprite_ext(sprite_index,image_index*2+1,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(sprite_index,image_index*2,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
}
// --- end code ---
