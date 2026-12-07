// object pause_obj (index 43)
// sprite: sprite2
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
draw_x=0
draw_y=0
d3d_end()
start=0
scale=0
v=0
highlight=0
reload=40
my_x=0
index=0
my_angle=-2+random(2)
if round(random(1))=1 my_angle=-my_angle
on=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
texture_set_interpolation(1)
d3d_set_shading(1)
draw_set_blend_mode(bm_subtract)
draw_circle_color(view_wport[0]/2,view_hport[0]/2,view_hport[0]*1.5+random(8),c_black,make_color_hsv(0,0,80+random(8)),0)
draw_set_blend_mode(bm_normal)
if start=0
{
if scale<0.1 scale+=0.01 else
{
if reload>0 reload-=1 else
{
if my_x>-view_wport[0] my_x-=view_wport[0]/32 else {if on=1 index+=0.005}
}
}
}
if start=1
{
if global.quit=1 
{
bgm_FadeVol(global.song,0,900)
draw_sprite_ext(global.sprite,0,view_wport[0]/2+draw_x+my_x,view_hport[0]/2+draw_y,1-scale,1-scale,0.5+scale*8,c_white,0.95+random(0.05))
if global.bwoff=1 draw_sprite_ext(instructions_cspr,floor(index),view_wport[0]/2+view_wport[0]+draw_x+my_x,view_hport[0]/2+draw_y,view_wport[0]/800-scale,view_hport[0]/425-scale,my_angle,c_white,0.95+random(0.05)) else draw_sprite_ext(instructions_bwspr,floor(index),view_wport[0]/2+view_wport[0]+draw_x+my_x,view_hport[0]/2+draw_y,view_wport[0]/800-scale,view_hport[0]/425-scale,my_angle,c_white,0.95+random(0.05))
repeat (100)
{
draw_set_color(c_black)
draw_set_alpha(0.01)
draw_rectangle(0,0,view_wport[0],view_hport[0],0)
screen_refresh()
sleep(10)
}
game_end()
}
if v>10 v-=10
if my_x<0 my_x+=view_wport[0]/32 else
{
my_x=0
if scale>0 scale-=0.02 else 
{
d3d_start()
room=room0
}
}
}
if global.quit=1 index=3
draw_set_color(c_white)
draw_sprite_ext(global.sprite,0,view_wport[0]/2+draw_x+my_x,view_hport[0]/2+draw_y,1-scale,1-scale,0.5+scale*8,c_white,0.95+random(0.05))
if global.bwoff=1 draw_sprite_ext(instructions_cspr,floor(index),view_wport[0]/2+view_wport[0]+draw_x+my_x,view_hport[0]/2+draw_y,view_wport[0]/800-scale,view_hport[0]/425-scale,my_angle,c_white,0.95+random(0.05)) else draw_sprite_ext(instructions_bwspr,floor(index),view_wport[0]/2+view_wport[0]+draw_x+my_x,view_hport[0]/2+draw_y,view_wport[0]/800-scale,view_hport[0]/425-scale,my_angle,c_white,0.95+random(0.05))
draw_set_blend_mode(bm_add)
draw_set_color(make_color_hsv(0,0,v))
draw_rectangle(0,0,view_wport[0],view_hport[0],0)
if highlight=1 {if v<50 v+=random(12) else {highlight=0} if round(random(20))=1 highlight=0} else {if v>10 v-=5 else v=0}
draw_set_blend_mode(bm_subtract)
d3d_set_shading(1)
repeat (floor(random(32))) draw_sprite_ext(sprite_index,random(13),random(640),random(340),0.25+random(0.5),0.25+random(0.5),random(360),make_color_hsv(0,0,random(100)),1)
draw_circle_color(view_wport[0]/2,view_hport[0]/2,view_hport[0]*1.5+random(8),c_black,make_color_hsv(0,0,10+random(5)),0)
flash=0
draw_set_blend_mode(bm_normal)
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(30))=1 draw_x=0
if round(random(30))=1 draw_y=0
if global.bwoff=1 background_color=make_color_hsv(0,30,90-random(5)) else background_color=make_color_hsv(0,0,90-random(5))
if round(random(200))=1 {highlight=1}
// --- end code ---

// ===== EVENT: keypress P (type=9, subtype=80) =====
// --- code action ---
start=1
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
on=0
index+=1
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
on=0
if index>0 index-=1 else index=2
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
start=1
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
start=1
// --- end code ---
