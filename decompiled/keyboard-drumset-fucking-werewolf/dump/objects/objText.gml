// object objText (index 57)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
factor=0
on=1
alarm[0]=120
if room=level1intro alarm[0]=60
if room=level2intro alarm[0]=75
if room=rmIntro1 sound_loop(sndIntroMusic)
draw_set_valign(fa_top)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if on=1 {
if factor<1 factor+=0.05 
}

if on=0 {
room_goto_next()
}

draw_set_font(fntTitleScreen)
draw_set_halign(fa_center)
draw_set_color(c_ltgray)
draw_text_transformed(-100+(room_width/2+100)*factor,y,text1,2,2,0)
draw_set_color(c_white)
draw_text_transformed(room_width-(room_width/2)*factor,y+32,text2,2,2,0)
// --- end code ---
