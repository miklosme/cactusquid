// object object25 (index 25)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
select=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_white)
draw_set_font(font2)
if select=0 draw_text(237,379,"X  S T A R T   G A M E#   Q U I T     G A M E") else draw_text(237,379,"   S T A R T   G A M E#X  Q U I T     G A M E")
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
select=!select
sound_play(sndSelect)
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
select=!select
sound_play(sndSelect)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if select=0 {
draw_set_alpha(0.05)
draw_set_color(c_black)
repeat (50)
{
draw_rectangle(0,0,640,480,0)
screen_refresh()
sleep(20)
}
draw_set_alpha(1)
if room=room_last game_end() else room_goto_next()
} else {
bgm_FadeVol(objSurfacer.song[objSurfacer.current],0,1000)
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
}
// --- end code ---
