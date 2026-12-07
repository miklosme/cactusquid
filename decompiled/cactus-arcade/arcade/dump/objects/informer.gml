// object informer (index 3)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
target=-120
alpha=0
text=""
title=""
restart=0
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(target)
{
if place_meeting(x,y,target) {if alpha<1 alpha+=0.05} else {if alpha>0 alpha-=0.05 else {target=-120 title=""}}  
}
else 
{
if alpha=0 
{
title="WELCOME TO CACTUS GAME ARCADE!" 
text="This is a collection of freeware games made by cactus. Hold the cursor over a thumbnail to see information about#the corresponding game. Click the thumbnail to give the game a go. You can also move the mouse toward the edges#of the screen to scroll through the other games.##Most of the games were made as small experiments to try out gameplay mechanics or graphical styles, and created#with a very short development time. Hopefully you will still find them enjoyable!###PRESS ALT + F4 TO QUIT THIS APPLICATION!"
}
if string_length(title)>0 and !place_meeting(x,y,game)
{
if alpha<1 alpha+=0.05
}
else {if alpha>0 alpha-=0.05 else alpha=0}
}
x=mouse_x
y=mouse_y
if restart=1 
{
display_set_size(1024,768)
window_set_fullscreen(0)
window_set_fullscreen(1)
restart=0
sleep(1500)
}
if reload>0 reload-=1
// --- end code ---

// ===== EVENT: collision with game (type=4, subtype=1) =====
// --- code action ---
if alpha=0 and target=-120 {target=other.id text=other.text title=other.title}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_alpha(alpha)
draw_set_font(font0)
draw_set_color(c_white)
draw_text(70,505,title)

draw_set_font(font1)
draw_text(70,565,text)
draw_set_alpha(1)
if atmosphere.alpha>0
{
atmosphere.alpha-=0.01
draw_set_color(c_black)
draw_set_alpha(atmosphere.alpha)
draw_rectangle(0,0,1024,768,0)
draw_set_alpha(1)
}
// --- end code ---
