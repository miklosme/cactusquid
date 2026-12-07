// object sprDanishFlag (index 9)
// sprite: sprDenmark
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
background_color=make_color_hsv(0,150,200)
image_xscale=30
image_yscale=30
on=1
sound_loop(sndTitle)
sound_loop(sndVHS)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=0 {
if image_xscale>0.05 image_xscale*=0.98 else {sound_stop(sndTitle) room_goto_next()}
image_yscale=image_xscale
if image_xscale<=8 image_angle-=3
}
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
on=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,c_white,image_alpha)
draw_set_color(background_color)
draw_set_halign(fa_center)
draw_set_font(font0)
if image_xscale=30 draw_text_transformed(x,y,"NORDIC GAME JAM: THE GAME",3,3,image_angle)
// --- end code ---
