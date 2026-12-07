// object title (index 12)
// sprite: appear_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
y=64
global.time=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
with clock instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<-100 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_font(font0)
draw_set_color(merge_color(c_black,global.mixcolor,0.25))
draw_text(view_xview[0]+200-1,y,"PRECISION")
draw_text(view_xview[0]+200,y+1,"PRECISION")
draw_text(view_xview[0]+200,y-1,"PRECISION")
draw_text(view_xview[0]+200+1,y,"PRECISION")
draw_text_color(view_xview[0]+200,y,"PRECISION",c_ltgray,c_ltgray,c_gray,c_gray,1)
draw_set_font(font1)
draw_text(view_xview[0]+200-1,y+30,"b y   c a c t u s")
draw_text(view_xview[0]+200,y+31,"b y   c a c t u s")
draw_text(view_xview[0]+200,y+29,"b y   c a c t u s")
draw_text(view_xview[0]+200+1,y+30,"b y   c a c t u s")
draw_text_color(view_xview[0]+200,y+30,"b y   c a c t u s",merge_color(c_white,global.mixcolor,0.75),merge_color(c_white,global.mixcolor,0.75),merge_color(c_yellow,global.mixcolor,0.75),merge_color(c_yellow,global.mixcolor,0.75),1)
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
draw_set_alpha(1/300)
v=255
draw_set_color(c_black)
repeat (300)
{
v-=255/300
//draw_rectangle(view_xview[0],0,view_xview[0]+400,200,0)
draw_rectangle(0,0,400,200,0)
jbfmod_set_master_volume(v)
screen_refresh()
sleep(3)
}
jbfmod_stop_song()
jbfmod_close()
sleep(400)
game_end()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
gravity_direction=90
gravity=0.15
// --- end code ---
