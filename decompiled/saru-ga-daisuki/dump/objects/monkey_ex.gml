// object monkey_ex (index 16)
// sprite: stand_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=3
on=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite(sprite_index,image_index,x,y)
if place_meeting(x,y,ninja_player) 
{
draw_set_color(c_yellow)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text(320,240,"PRESS C TO SWITCH CHARACTER")
}
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if on=0 exit
if place_meeting(x,y,ninja_player)
{
with throwing_star instance_destroy()
with ninja_player {my_id=instance_create(x,y,ninja_ex) my_id.talk=0 instance_destroy()}
instance_destroy()
instance_create(x,y,player)
}
// --- end code ---
