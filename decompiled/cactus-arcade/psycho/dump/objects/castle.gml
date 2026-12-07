// object castle (index 25)
// sprite: sprite30
// mask: -1
// parent: player
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
visible=0
image_xscale=2
image_yscale=2
on=1
reload=20
played=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if visible=1 and background_color>c_black {if reload>0 reload-=1 else {reload=15 v=color_get_value(background_color) if v-50>0 v-=50 else v=0 background_color=make_color_hsv(color_get_hue(background_color),color_get_saturation(background_color),v)}}
if instance_exists(P5) and on=1
{
if P5.x>=142 {my_id=instance_create(x,y,messager) my_id.message[0]="GUNMAN: What? The magician isn't here? That can't be!" my_id.messages=0 on=0}
exit
}
if instance_exists(messager) {exit} else
{
with P5 {sound_play(die) instance_create(x,y,death) instance_destroy()}
}
if instance_exists(death) exit
if visible=1 
{
if reload>0 reload-=1 else
{
if image_blend>c_black
{
reload=15
v=color_get_value(image_blend)
if v-51>1 v-=51 else v=0
with all
{
image_blend=make_color_hsv(color_get_hue(background_color),color_get_saturation(background_color),castle.v)
}
}
else
{
global.endsong=bgm_LoadMod("little_nintendofairy.xm") bgm_Play(global.endsong,1) room_goto_next()
}
}
exit
}
if played=0 {played=1 sound_play(magicsnd)}
my_id=instance_create(x,y,messager) my_id.message[0]="CASTLE: I AM THE MAGICIAN!!" my_id.messages=0 my_id.font=1
visible=1
image_speed=0.2
with block instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap2()
// --- end code ---
