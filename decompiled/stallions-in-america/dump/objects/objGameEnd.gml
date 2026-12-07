// object objGameEnd (index 31)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=1

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
bgm_FadeVol(global.current,0,2000)
draw_set_alpha(1/50)
draw_set_color(c_black)
repeat (120)
{
draw_rectangle(0,0,640,480,0)
screen_refresh()
sleep(2000/120)
}
bgm_Stop(global.current)
bgm_FadeVol(global.current,100,1)
if room=menu {bgm_Close() sleep(100) game_end()} else {room=menu bgm_Play(global.titlesong,1) global.current=global.titlesong}
// --- end code ---
