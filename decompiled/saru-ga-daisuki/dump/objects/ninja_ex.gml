// object ninja_ex (index 13)
// sprite: sprite20
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=100
alarm[1]=3
talk=1
on=0
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if talk=0 exit
instance_create(x+6,y-14,help_m)
alarm[0]=300
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite(sprite_index,image_index,x,y)
if place_meeting(x,y,player) 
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
if place_meeting(x,y,player)
{
with throwing_star instance_destroy()
with player {instance_create(x,y,monkey_ex) instance_destroy()}
instance_destroy()
keyboard_clear(vk_up)
instance_create(x,y,ninja_player)
}
// --- end code ---
