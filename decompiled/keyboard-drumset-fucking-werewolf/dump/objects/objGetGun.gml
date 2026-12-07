// object objGetGun (index 73)
// sprite: sprGetGun
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=3
image_yscale=3
image_speed=0.1
scale=5
myx=0
factor1=0
factor2=0
global.gun=0
if global.points>40 global.gun=1
if global.points>55 global.gun=2
name[0]="RAPID GUN"
name[1]="SPREAD GUN"
name[2]="MISSILE LAUNCHER"
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(5))=2 {
repeat (12) {
my_id=instance_create(random(room_width),random(room_height),objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=random(3)
my_id.image_blend=merge_color(c_aqua,c_blue,random(1))
my_id.image_xscale=3+random(3)
my_id.image_yscale=3+random(3)
my_id.image_speed=0.2
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
i=0 
repeat (room_width/(scale*6)+2) 
{
draw_sprite_ext(sprStrip,0,myx+i*(6*scale),y,scale,scale*1.5*factor1,image_angle,image_blend,image_alpha)
i+=1
}
draw_sprite_ext(sprite_index,image_index,x,y*factor1,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if myx>-6*scale myx-=3 else myx=0
if factor1<1 factor1+=0.1 else {
if factor2<1 factor2+=0.1
}
draw_set_font(fntGunScreen)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_black)
draw_text_transformed(x-2,y+120,name[global.gun],4*factor2,4*factor2,4)
draw_text_transformed(x+2,y+120,name[global.gun],4*factor2,4*factor2,4)
draw_text_transformed(x,y+118,name[global.gun],4*factor2,4*factor2,4)
draw_text_transformed(x,y+122,name[global.gun],4*factor2,4*factor2,4)
draw_set_color(c_lime)
draw_text_transformed(x,y+120,name[global.gun],4*factor2,4*factor2,4)
draw_set_valign(fa_top)
// --- end code ---
