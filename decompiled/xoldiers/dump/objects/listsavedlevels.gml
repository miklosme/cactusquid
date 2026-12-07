// object listsavedlevels (index 38)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
get_editable_levels()
first=0
select=0
index=0
if number=0 room=rmMenu
reload=0
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if reload>0 exit
reload=10
if select<number-1 select+=1 else select=0
if select>10 first=select-10 else first=0
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if reload>0 exit
reload=10
if select>0 select-=1 else select=number-1
if select>10 first=select-10 else first=0
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if room=rmLevelLoad exit
if room=rmLevelEditor {load_saved_level(saved[select]) instance_create(x,y,leveleditor) with enterlevelname instance_destroy()}
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
start_y=64
no=number+1
if no>11 no=11
draw_set_font(font0)
draw_set_halign(fa_left)
i=first
index+=0.1
if index>=2 index=0 
repeat (no)
{
if select=i draw_set_color(c_orange) else draw_set_color(c_maroon)
if select=i draw_sprite_ext(sprPlayer,floor(index),214,start_y+8,2,2,0,c_olive,1)
draw_text(230,start_y,string_upper(saved[i]))
i+=1
start_y+=16
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
fade_screen()
room=rmMenu
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
fade_screen()
room=rmLevelEditor
// --- end code ---

// ===== EVENT: keyrelease down (type=10, subtype=40) =====
// --- code action ---
reload=0
// --- end code ---

// ===== EVENT: keyrelease up (type=10, subtype=38) =====
// --- code action ---
reload=0
// --- end code ---
