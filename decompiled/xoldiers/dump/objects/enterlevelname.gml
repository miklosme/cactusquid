// object enterlevelname (index 36)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.leveltitle=""
keyboard_string=""
last=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_color(c_orange)
if string_length(keyboard_string)>15 keyboard_string=string_copy(keyboard_string,1,15)
keyboard_string=string_replace_all(keyboard_string,"#","")
draw_text_transformed(320,120,"ENTER LEVEL NAME:#"+string_upper(keyboard_string),1,1,0)
draw_set_halign(fa_left)
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
fade_screen()
room=rmMenu
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if string_length(keyboard_string)<2 exit
global.leveltitle=string_upper(keyboard_string)
fade_screen()
instance_create(320,112,editbriefing)
instance_destroy()
// --- end code ---
