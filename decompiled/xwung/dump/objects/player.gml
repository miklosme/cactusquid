// object player (index 0)
// sprite: sprite7
// mask: sprite1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
friction=0.1
invincible=100
instance_create(x,y,rings)
sound_play(sound1)
display_mouse_set(320,240)
gameplay.my_score=0
gameplay.level=0.02
check=0
instance_create(x,y,hitbox2)
bonustime=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
instance_create(x,y,rings)
sound_play(sound1)
gameplay.draw=5.99
gameplay.combotime=0
with sledge instance_destroy()
with duplicate instance_destroy()
with hitbox2 instance_destroy()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(x)=mouse_x nothing=1 else
{
x=mouse_x-0.5+random(1)
}
if round(y)=mouse_y nothing=1 else
{
y=mouse_y-0.5+random(1)
}
if frac(gameplay.level)>0.0075
{
random_set_seed(check)
check+=1
if round(random(35-gameplay.level*0.1))=1 
{
gameplay.level+=0.02
dir=random(360)
instance_create(320+lengthdir_x(420,dir),240+lengthdir_y(420,dir),enemy)
}
randomize()
}

if frac(gameplay.level)<0.0075
{
if !instance_exists(boss) 
{
if !instance_exists(enemy)
{ 
instance_create(320,-180,boss)
}
}
}

if invincible>0 invincible-=1
hitbox2.x=x
hitbox2.y=y

if bonustime>0 bonustime-=1 else {if instance_exists(duplicate) {with duplicate instance_destroy()}}
// --- end code ---

// ===== EVENT: collision with bonus (type=4, subtype=21) =====
// --- code action ---
with other
{
instance_destroy()
instance_create(x,y,blip)
}
if !instance_exists(duplicate)
{
instance_create(x,y,duplicate)
}
bonustime=1000
// --- end code ---

// ===== EVENT: collision with lethal (type=4, subtype=19) =====
// --- code action ---
if invincible>0 exit
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if frac(invincible*0.5)=0 
{
draw_set_color(make_color_hsv(0,180+random(75),180+random(75)))
if instance_exists(sledge) draw_chain()
draw_set_color(make_color_hsv(45,180+random(75),255))
if instance_exists(duplicate) draw_chain2()
draw_sprite_ext(sprite_index,image_index,mouse_x,mouse_y,image_xscale,image_yscale,image_angle,make_color_hsv(50,10,255-random(15)),image_alpha)
/*draw_set_color(c_black)
draw_circle(x,y,12,0)
draw_set_color(c_white)
draw_circle(x,y,12,1)*/
}
// --- end code ---
