// object combo_text (index 55)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=2
sound_play(combopear)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha>0 alpha-=0.025 else instance_destroy()

if draw_combo>32 and alpha>0.75
{
my_i=instance_create(random(640),175+random(120),sparks)
my_i=instance_create(random(640),175+random(120),blow)
}

draw_set_font(font5)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
if draw_combo>32 draw_set_color(c_red) else draw_set_color(c_yellow)
draw_set_alpha(alpha)
if draw_combo>32 draw_text_transformed(320-4+random(8),240-4+random(8),string(draw_combo)+" x 50,000 COMBO BONUS!",1,1,0) else draw_text_transformed(320,240,string(draw_combo)+" x 10,000 COMBO BONUS!",1,1,0)
draw_set_alpha(1)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
// --- end code ---
