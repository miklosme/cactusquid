// object outro_obj (index 26)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
x=320
y=240
alarm[0]=420
alarm[1]=480
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
game_restart()
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
visible=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_yellow)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
if global.flowers=1 and global.bug=0
{
draw_text(x,y,"CONGRATULATIONS!##YOU SAVED THE NINJA AND HIS FLOWERS##THE DOCTOR HAD TURNED YOUR GIRLFRIEND#INTO A GIANT BUG!##LUCKY YOU DIDN'T KILL IT!##YOU GOT THE DOCTOR TO TURN#HER BACK INTO A MONKEY!")
}
if global.flowers=0 and global.bug=0
{
draw_text(x,y,"CONGRATULATIONS!##YOU SAVED THE NINJA BUT NOT HIS FLOWERS##THE DOCTOR HAD TURNED YOUR GIRLFRIEND#INTO A GIANT BUG!##LUCKY YOU DIDN'T KILL IT!##YOU GOT THE DOCTOR TO TURN#HER BACK INTO A MONKEY!")
}
if global.flowers=1 and global.bug=1
{
draw_text(x,y,"CONGRATULATIONS!##YOU SAVED THE NINJA AND HIS FLOWERS##THE DOCTOR HAD TURNED YOUR GIRLFRIEND#INTO A GIANT BUG!##UNFORTUNATELY, YOU KILLED IT...")
}
if global.flowers=0 and global.bug=1
{
draw_text(x,y,"CONGRATULATIONS!##YOU SAVED THE NINJA BUT NOT HIS FLOWERS##THE DOCTOR HAD TURNED YOUR GIRLFRIEND#INTO A GIANT BUG!##UNFORTUNATELY, YOU KILLED IT...")
}
// --- end code ---
