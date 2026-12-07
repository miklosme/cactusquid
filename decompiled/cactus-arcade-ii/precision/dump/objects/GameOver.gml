// object GameOver (index 15)
// sprite: appear_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
y=64
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<-100 room=level1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_font(font0)
draw_set_color(merge_color(c_black,global.mixcolor,0.25))
draw_text(view_xview[0]+200-1,y,"GAME OVER")
draw_text(view_xview[0]+200,y+1,"GAME OVER")
draw_text(view_xview[0]+200,y-1,"GAME OVER")
draw_text(view_xview[0]+200+1,y,"GAME OVER")
draw_text_color(view_xview[0]+200,y,"GAME OVER",c_ltgray,c_ltgray,c_gray,c_gray,1)
draw_set_font(font1)
draw_text(view_xview[0]+200-1,y+30,"m u s i c   b y   T r a m p a x")
draw_text(view_xview[0]+200,y+31,"m u s i c   b y   T r a m p a x")
draw_text(view_xview[0]+200,y+29,"m u s i c   b y   T r a m p a x")
draw_text(view_xview[0]+200+1,y+30,"m u s i c   b y   T r a m p a x")
draw_text_color(view_xview[0]+200,y+30,"m u s i c   b y   T r a m p a x",merge_color(c_white,global.mixcolor,0.75),merge_color(c_white,global.mixcolor,0.75),merge_color(c_yellow,global.mixcolor,0.75),merge_color(c_yellow,global.mixcolor,0.75),1)
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if global.time<global.besttime
{
url="http://h1.ripway.com/cactussoft/precision/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(round(global.time/45))
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
global.besttime=global.time
my_file=file_text_open_write("ptimes")
file_text_write_string(my_file,string(global.besttime))
file_text_close(my_file)
}
gravity_direction=90
gravity=0.15
draw_set_alpha(1/300)
draw_set_color(c_black)
repeat (300)
{
draw_rectangle(view_xview[0],0,view_xview[0]+400,200,0)
screen_refresh()
sleep(3)
}
global.time=0
draw_set_alpha(1)
room=level1
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if global.time<global.besttime
{
url="http://h1.ripway.com/cactussoft/precision/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(round(global.time/45))
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
global.besttime=global.time
my_file=file_text_open_write("ptimes")
file_text_write_string(my_file,string(global.besttime))
file_text_close(my_file)
}
gravity_direction=90
gravity=0.15
// --- end code ---
