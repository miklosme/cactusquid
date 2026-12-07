// object objLoad (index 33)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
init_dialogue()
jbfmod_init(3,16)
jbfmod_load_song(1,"endless.mod")
jbfmod_set_master_volume(255)
jbfmod_set_looping(1)
jbfmod_play_song(1)
room_goto_next()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
with objNpc
{
if amount>0 draw_dialogue(x+8,y-8,amount,string_upper(global.line[line]))
}
with objMercenary
{
if taken=0
{
if amount>0 draw_dialogue(x+8,y-8,amount,string_upper("I'm $"+dollar(price)))
}
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
jbfmod_stop_song(1)
jbfmod_close()
draw_set_alpha(0.05)
draw_set_color(c_black)
repeat (50) {
draw_rectangle(-1,-1,641,481,0)
screen_refresh()
sleep(10)
}
draw_set_alpha(1)
sleep(1000)
game_end()
// --- end code ---
