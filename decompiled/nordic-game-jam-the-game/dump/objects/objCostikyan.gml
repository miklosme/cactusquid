// object objCostikyan (index 12)
// sprite: sprCostikyan
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
slide[0]="WHY JAM?"
slide[1]="BUTTER"
slide[2]="BUTTER"
slide[3]="ZYNGA SUCKS"
slide[4]="ZYNGA SUCKS"
slide[5]="ZYNGA SUCKS"
slide[6]="ZYNGA SUCKS"
slide[7]="BRANDING SUCKS"
slide[8]="BRANDING SUCKS"
slide[9]="BRANDING SUCKS"
slide[10]="MAKE A GAME!"
text[0]="SO... WHY JAM?"
text[1]="BECAUSE IT'S HEALTHIER#THAN BUTTER!"
text[2]="..."
text[3]="SPEAKING OF GAME JAMS,#HOW ABOUT THAT FARMVILLE?"
text[4]="MORE LIKE SPAMVILLE,#AM I RIGHT?"
text[5]="..."
text[6]="OK, THEN..."
text[7]="HAVE YOU GUYS EVER#THOUGHT ABOUT SEQUELS?"
text[8]="THERE'S SO MANY OF THEM,#WHAT'S UP WITH THAT?"
text[9]="..."
text[10]="SO... LET'S MAKE SOME#GOOD GAMES NOW GUYS!"
wait=60
alarm[0]=200
current=0
myvol=1
vol=1
index=0
base=0
background_color=make_color_hsv(random(255),150,100)
color=make_color_hsv(random(255),150,200)



sound_loop(sndGreg)
with objSurfacer {
color1=make_color_hsv(random(255),150,150)
color2=make_color_hsv(random(255),150,200)
repeat(180) {
surface_set_target(surf)
draw_set_color(color1)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_dkgray)
draw_text_transformed(room_width/4+2,room_height/4+2,"NORDIC GAME JAM#KEYNOTE SPEAKER:##GREG COSTIKYAN",2.5,4,0)
draw_set_color(color2)
draw_text_transformed(room_width/4,room_height/4,"NORDIC GAME JAM#KEYNOTE SPEAKER:##GREG COSTIKYAN",2.5,4,0)
draw_set_valign(fa_top)
surface_reset_target()
my_x1+=-0.2+random(0.4)
my_x2+=-0.2+random(0.4)
if round(random(60))=2 my_x1=3-random(6)
if round(random(60))=2 my_x2=3-random(6)
draw_surface_ext(surf,0,0,2,2,0,c_white,0.25)
draw_surface_ext(surf,my_x1,0,2,2,0,c_lime,0.08)
draw_surface_ext(surf,my_x2,0,2,2,0,c_red,0.08)
screen_refresh()
sleep(3000/180)
}
}
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if current<10 current+=1 else {sound_stop(sndGreg) room=rmKeita}
alarm[0]=150
//if text[current]="..." myvol=0.5 else myvol=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
/*if vol<myvol vol+=0.05
if vol>myvol vol-=0.05
sound_volume(sndGreg,vol)*/
draw_sprite_ext(sprite_index,base+index,room_width*0.5,room_height,5,5,0,color,1)
draw_set_font(font0)
if wait>0 {
image_speed=0
wait-=1
exit
}
draw_set_color(color)
draw_set_halign(fa_center)
draw_set_valign(fa_top)
if text[current]="..." {base=2 index=0} else {
if index<1.4 index+=0.1 else index=0
if current=1 or current=4 or current=8 base=2 else base=0
}
draw_text_transformed(room_width*0.5,room_height*0.4,text[current],4,4,0)
///draw_text_transformed(room_width*0.5,room_height*0.1,slide[current],7,7,0)
// --- end code ---
