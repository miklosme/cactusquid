// object combodraw_obj (index 11)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=1
time=25
sound_play(sound2)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if time>0 time-=1 else {if alpha>0 alpha-=0.025 else instance_destroy()}
draw_set_alpha(alpha)
draw_set_font(font3)
draw_set_halign(fa_center)
draw_text(320,180,string(value)+" points combo bonus!")
draw_set_alpha(1)
// --- end code ---
