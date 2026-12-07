// object shmup_splash (index 72)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=100
i=0
start_y=82
alpha=0
end_fade=0
my_alpha=0
on=0
size=0
alarm[2]=50
circle_draw=0
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
circle_draw=1
size=1
sound_play(explode)
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
end_fade=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if i<10
{
my_id=instance_create(-154,start_y,sponsors)
my_id.image_index=i
i+=1
alarm[0]=20
start_y+=40
on=1
background_color=c_white
sound_play(cshoot)
}
else alarm[1]=300
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if circle_draw=1 and on=0
{
size+=size/4
draw_circle_color(320,240,size,c_white,c_white,0)
}
if on=0 exit
if alpha<1 alpha+=0.02
draw_set_font(font6)
draw_set_halign(fa_center)
/*
draw_text_color(320,-18+32*alpha-my_alpha*64,"SPONSORED BY SHMUP-DEV.COM AND:",c_black,c_black,c_black,c_black,alpha)
draw_text_color(320,-14+32*alpha-my_alpha*64,"SPONSORED BY SHMUP-DEV.COM AND:",c_black,c_black,c_black,c_black,alpha)
draw_text_color(322,-16+32*alpha-my_alpha*64,"SPONSORED BY SHMUP-DEV.COM AND:",c_black,c_black,c_black,c_black,alpha)
draw_text_color(318,-16+32*alpha-my_alpha*64,"SPONSORED BY SHMUP-DEV.COM AND:",c_black,c_black,c_black,c_black,alpha)*/
draw_text_color(320,-16+32*alpha-my_alpha*64,"SPONSORED BY SHMUP-DEV.COM AND:",c_blue,c_blue,c_aqua,c_aqua,alpha)
draw_set_halign(fa_left)
if end_fade=1
{
if my_alpha<1 my_alpha+=0.01 else room_goto_next()
draw_set_alpha(my_alpha)
draw_rectangle(0,0,640,480,0)
draw_set_alpha(1)
}
// --- end code ---
