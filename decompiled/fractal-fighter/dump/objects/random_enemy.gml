// object random_enemy (index 27)
// sprite: sprite4
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
seg1=floor(random(6))
seg2=floor(random(6-seg1*0.8))
while (1+seg2*2)*(1+seg1*2)>27
{
if seg2>0 seg2-=1 else seg1-=1
}
seg3=floor(random(6-seg2*0.25))
while (1+seg3*2)*(1+seg2*2)*(1+seg1*2)>65
{
if seg3>0 seg3-=1 else seg2-=1
}
seg4=floor(random(6-seg3*0.25))
while (1+seg4*2)*(1+seg3*2)*(1+seg2*2)*(1+seg1*2)>160
{
if seg4>0 seg4-=1 else seg3-=1
}
create_enemy(100+random(260),100+random(260),100+random(260),100+random(260),1+seg1*2,1+seg2*2,1+seg3*2,1+seg4*2)
my_dir=0
factor=1
get_factor1=round(random(1))
get_factor2=round(random(1))
get_factor3=round(random(1))
get_factor4=round(random(1))
image_alpha=-0.5
x=320
global.split1=0
global.split2=0
global.split3=0
global.alpha=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(segment) {if image_alpha>0 image_alpha-=0.05 else  {instance_destroy() instance_create(x,y,random_enemy)} exit}
my_dir+=4
//background_color=merge_color(c_black,c_red,0.9+lengthdir_x(0.1,my_dir))
if round(random(320))=1
{
get_factor1=random(1)
}
if round(random(320))=1
{
get_factor2=random(1)
}
if round(random(320))=1
{
get_factor3=random(1)
}
if round(random(320))=1
{
get_factor4=random(1)
}

if factor>get_factor1 factor-=0.0025
if factor<get_factor1 factor+=0.0025

global.split1=0
global.split2=0
global.split3=0

with segment
{
if split=1
{
if factor>enemy.get_factor2 factor-=0.0025
if factor<enemy.get_factor2 factor+=0.0025
if gravity=0 global.split1+=1
}

if split=2
{
if factor>enemy.get_factor3 factor-=0.0025
if factor<enemy.get_factor3 factor+=0.0025
if gravity=0 global.split2+=1
}

if split=3
{
if factor>enemy.get_factor4 factor-=0.0025
if factor<enemy.get_factor4 factor+=0.0025
if gravity=0 global.split3+=1
}


}
if instance_exists(player) {if image_alpha<1 image_alpha+=0.05 if image_alpha>0 and image_alpha-0.05<0 bg_obj.app=1} else {if image_alpha>0 image_alpha-=0.05 else instance_destroy()}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
with gun 
{
draw_sprite_ext(sprite_index,1,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
with segment
{
draw_sprite_ext(sprite_index,1,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
with gun
{
draw_sprite_ext(sprite_index,0,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
with segment
{
draw_sprite_ext(sprite_index,0,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}

draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)

draw_set_font(font0)
draw_set_color(c_white)
draw_set_alpha(image_alpha)
draw_text(x-16,y-16,"LASER:"+string(global.split1)+"#HEAT:"+string(global.split2)+"#TRI:"+string(global.split3)+"#SOL:"+string(instance_number(gun)))
draw_set_alpha(1)
// --- end code ---
