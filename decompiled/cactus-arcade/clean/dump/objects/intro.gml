// object intro (index 35)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_text="'You will all regret#what you've done to me#the day that your eyes#turn against their masters'"
alpha=0
start=0
alarm[0]=40

jbfmod_init(3,16)
jbfmod_load_song(1,"unmental_loop.xm")
jbfmod_play_song(1)
global.level=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
start=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if start=1
{
if alpha<1 alpha+=0.01 else alpha=1
}
if start=2
{
if alpha>0 alpha-=0.01 else {instance_destroy() with title visible=1 with intro_eye visible=1 with face visible=1}
}
draw_set_alpha(alpha)
draw_set_valign(fa_center)
draw_set_halign(fa_center)
draw_set_font(font1)
draw_set_color(c_yellow)
draw_text(320,240,my_text)
draw_set_valign(fa_top)
draw_set_halign(fa_left)
draw_set_alpha(1)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if instance_exists(quit_game) exit
start=2
// --- end code ---
