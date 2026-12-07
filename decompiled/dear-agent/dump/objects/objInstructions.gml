// object objInstructions (index 29)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---

draw_set_color(c_black)
draw_set_font(font0)
draw_set_halign(fa_right)
draw_text(x,y,"[Z]#[X]#[C]#[R]#[ARROW KEYS]")
draw_set_halign(fa_left)
draw_text(x+4,y-14,"INSTRUCTIONS#-----------------#")
draw_text(x+4,y,"TO SHOOT LASER#TO THROW BOMBS#TO ADVANCE MESSAGES#TO RESTART LEVEL#TO MOVE AND JUMP")
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
room_goto_next()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
room_goto_next()
// --- end code ---
