// object scorer (index 7)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
/*draw_set_alpha(0.2)
draw_set_color(c_black)
draw_rectangle(0,0,641,480,0)
draw_set_alpha(1)*/
with gameplay
{
draw_score=""
repeat (9-string_length(string(my_score)))
{
draw_score+="0"
}
draw_score+=string(my_score)
draw_set_color(c_yellow)
draw_set_alpha(merge)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_text(320,320,draw_score)
draw_set_alpha(1)
if merge>0 {merge-=0.02 sdir=180}
if merge<=0 and !instance_exists(player)
{
sdir+=2
draw_set_font(font1)
draw_set_color(c_yellow)
draw_set_alpha(0.5-lengthdir_x(0.5,sdir))
draw_text(320,320,"PRESS ENTER")
}
}
// --- end code ---
