// object objEnd (index 29)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
init_lines()
image_blend=make_color_hsv(random(255),random(255),255)
my_line=floor(random(16))
background_color=make_color_hsv(random(255),random(255),random(255))
global.bgcolor=background_color
global.bgcolor2=make_color_hsv(random(255),random(255),255)
background_blend[1]=make_color_hsv(random(255),random(50)*round(random(3)),255)
background_blend[0]=merge_color(background_blend[1],c_black,0.1)
bgm_FadeVol(global.current,0,2500)
alarm[0]=160
alpha=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
bgm_Stop(global.current)
bgm_FadeVol(global.current,100,1)
bgm_Play(global.endsong,1)
global.current=global.endsong
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(image_blend)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_text_transformed(view_xview[0]+320,view_yview[0]+20,line[my_line],2,4,0)
draw_text_transformed(view_xview[0]+320,view_yview[0]+192,"game by cactus#music by algar",2,4,0)
draw_set_color(global.bgcolor2)
draw_text_transformed(view_xview[0]+320,view_yview[0]+112,"THE END",4,8,0)
if alpha>0
{
alpha-=0.01
draw_set_alpha(alpha)
draw_set_color(c_black)
draw_rectangle(view_xview[0]-1,view_yview[0]-1,view_xview[0]+641,view_yview[0]+321,0)
draw_set_alpha(1)
}
// --- end code ---
