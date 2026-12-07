// object objWolfJump (index 37)
// sprite: sprWolfJump
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=48
image_xscale=4
image_yscale=4
x=-256
reload=2
y=room_height+64
image_speed=0
alarm[0]=75
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
room_goto_next()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1 else {
my_id=instance_create(x,y,objWolfFade)
my_id.image_xscale=image_xscale
my_id.image_yscale=image_yscale
my_id.image_angle=image_angle
my_id.image_index=image_index
reload=2
}

if image_index<2 image_index+=0.1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_set_font(fntTitleScreen)
draw_set_halign(fa_center)
draw_set_color(merge_color(c_lime,c_green,random(1)))
draw_text_transformed(room_width/2+12,room_height/4+12,"WEREWOLF ATTACK!",7,6,0)
draw_set_color(merge_color(c_red,c_orange,random(1)))
draw_text_transformed(room_width/2,room_height/4,"WEREWOLF ATTACK!",7,6,0)
// --- end code ---
