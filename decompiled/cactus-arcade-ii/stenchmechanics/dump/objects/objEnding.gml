// object objEnding (index 62)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---

// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_font(font1)
draw_set_color(c_white)
draw_text_transformed(512,96,"THE END",4,8,0)
draw_set_font(font0)
draw_set_color(c_ltgray)
draw_text_transformed(510,256,"GAME BY CACTUS  MUSIC BY LAMB",4,8,0)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
bgm_FadeVol(global.song2,0,1500)
fade_out()
sleep(1000)
bgm_Stop(global.song2)
bgm_Close()
game_end()
// --- end code ---
