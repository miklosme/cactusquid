// object outro_text (index 24)
// sprite: test_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
x=160 y=120
text[0]="You stole all of the money#and made everyone happy.##Good job!"
text[1]="The End##game and music by cactus"
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_lime)
draw_set_font(font0)
draw_text(160,120,text[image_index])
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if image_index<1 image_index+=1 else game_end()
// --- end code ---
