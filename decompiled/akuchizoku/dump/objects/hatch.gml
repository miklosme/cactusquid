// object hatch (index 116)
// sprite: hatch_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0
reload=60
my_sprite=chopper_spr
height=0
on=1
my_index=0
my_ispeed=0
ready=0
name='"1ST ATTACK"#10:00 PM'
on=1
dreload=100
my_dir=0
if global.choice>0 {instance_destroy() level1.bg_speed=2 level1.started=1}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
hspeed=-level1.bg_speed*2
if x<-100 instance_destroy()
if reload>0 reload-=1 else
{
if image_index=0 sound_play(latch)
if image_index<4 image_index+=0.1 else ready=1
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
if image_index<4 exit
sprite=sprite_index
sprite_index=my_sprite
if height<sprite_height*0.25 or my_ispeed<1
{
if height<sprite_height*0.25 height+=0.15 else my_ispeed+=0.01
my_index+=my_ispeed
draw_sprite_part_ext(my_sprite,my_index,0,0,sprite_width,ceil(height)-1,x-40,y-floor(height)*4,4,4,c_white,1)
}
else {if on=1 {with level started=1 on=0 my_id=instance_create(x+4,y-round(height)*2,player) my_id.vspeed=-2 my_id.hspeed=1 my_id.invincible=0 my_id.friction=0.02}}
sprite_index=sprite
if ready=1 and on=1
{
if my_dir<180 or dreload=0
{
if my_dir<335 my_dir+=5 else on=0
}
else dreload-=1
draw_set_font(bosstitle)
draw_set_color(c_black)
draw_set_halign(fa_center)
draw_text_transformed(320,316,name,4,4,0)
draw_text_transformed(320,324,name,4,4,0)
draw_text_transformed(316,320,name,4,4,0)
draw_text_transformed(324,320,name,4,4,0)
if round(2-lengthdir_x(2,my_dir))=0 draw_set_color(c_black)
if round(2-lengthdir_x(2,my_dir))=1 draw_set_color(c_dkgray)
if round(2-lengthdir_x(2,my_dir))=2 draw_set_color(c_gray)
if round(2-lengthdir_x(2,my_dir))=3 draw_set_color(c_ltgray)
if round(2-lengthdir_x(2,my_dir))=4 draw_set_color(c_white)
draw_text_transformed(320,320,name,4,4,0)
}
// --- end code ---
