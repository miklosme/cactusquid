// object intro (index 27)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
text[0]="There is a cave somewhere#between the world of the living#and the world of the dead"
text[1]="Inside there lives the soul#of a man who refused to die"
text[2]="From time to time, another#soul that won't accept death#comes along"
text[3]="Knowing that it will do them#no good, the man who refused to die#tries to help them move on"
alpha=0
change=0.02
message=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if alpha>2.75 and change>0
change=-0.01
if alpha<=0 {change=0.02 if message<3 message+=1 else room_goto_next()}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
alpha+=change
draw_set_alpha(alpha)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_white)
draw_text(160,120,text[message])
draw_set_alpha(1)
draw_set_valign(fa_top)
// --- end code ---
