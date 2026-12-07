// object objGameEnd (index 31)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
with objSurfacer {
bgm_FadeVol(song[current],0,1000)
sleep(500)
bgm_Play(ending,1)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_left)
draw_set_valign(fa_top)
draw_set_font(font0)
draw_set_color(c_white)
draw_text(x,y+8,"GAME BY CACTUS & 9_6 // MUSIC BY ANDROID")
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
bgm_FadeVol(objSurfacer.ending,0,1000)
sleep(1000)
bgm_Stop()
bgm_Close()
draw_set_alpha(0.05)
draw_set_color(c_black)
repeat (50)
{
draw_rectangle(0,0,640,480,0)
screen_refresh()
sleep(20)
}
draw_set_alpha(1)
game_end()
// --- end code ---
