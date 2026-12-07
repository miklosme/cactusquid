// object objSkeleton (index 50)
// sprite: sprSkeletongun
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.25
index=0
current=0
i=0
repeat (6) {
button[i]=choose(vk_up,vk_down,vk_left,vk_right)
i+=1
my_x[i]=0
my_y[i]=0
}
image_xscale=3
image_yscale=3

myx=0
myy=0
shake=0

on=1
alarm[0]=20
blinks=4
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=!on
if blinks>0 {blinks-=1 alarm[0]=20}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if current<6 {
if keyboard_lastkey=button[current] {
keyboard_lastkey=""
current+=1
shake=10
sound_play(choose(sndAssemble1,sndAssemble2,sndAssemble3))
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if current>0 draw_sprite_ext(sprite_index,current-1,x+myx+shake-random(shake*2),y+myy+shake-random(shake*2),5,5,image_angle,image_blend,image_alpha)
if shake>0 shake-=1
i=0
repeat (6) {
if current>i add=1 else add=0
draw_sprite_ext(sprSkeletonparts,i*2+add,x+my_x[i],y+240+my_y[i],image_xscale,image_yscale,0,c_white,1)
my_x[i]+=1-random(2)
my_y[i]+=1-random(2)

if round(random(30))=2 my_x[i]=0
if round(random(30))=2 my_y[i]=0
i+=1
}


i=current
repeat (6-current) {
if button[i]=vk_left angle=180
if button[i]=vk_right angle=0
if button[i]=vk_up angle=90
if button[i]=vk_down angle=270
draw_sprite_ext(sprArrow,image_index,x-73*image_xscale+i*(30*image_xscale)+my_x[i],y+120+my_y[i],2.5,2.5,angle,c_white,1)
i+=1
}

draw_set_font(fntTitleScreen)
draw_set_halign(fa_center)
draw_set_color(c_black)
if on draw_text_transformed(room_width/2-2,y+114,"ASSEMBLE YOUR WEAPON",2.5,2.5,0)
if on draw_text_transformed(room_width/2+2,y+114,"ASSEMBLE YOUR WEAPON",2.5,2.5,0)
if on draw_text_transformed(room_width/2,y+114-2,"ASSEMBLE YOUR WEAPON",2.5,2.5,0)
if on draw_text_transformed(room_width/2,y+114+2,"ASSEMBLE YOUR WEAPON",2.5,2.5,0)
draw_set_color(merge_color(c_lime,c_yellow,random(1)))
if on draw_text_transformed(room_width/2,y+114,"ASSEMBLE YOUR WEAPON",2.5,2.5,0)
// --- end code ---
