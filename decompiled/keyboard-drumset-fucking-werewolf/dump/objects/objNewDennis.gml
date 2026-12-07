// object objNewDennis (index 66)
// sprite: sprBalloon
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1000 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.4
image_xscale=2
image_yscale=2
current=0
dir=0
sprite_index=sprSinging

text[0]="I got to, got to, got to go"
text[1]="To some place"
text[2]="far away"
text[3]="USA"
text[4]="There I'll stay"
text[5]="til the end of days"
text[6]="I got to, got to, got to go"
text[7]="To some place"
text[8]="far away"
text[9]="USA"
text[10]="There I'll stay"
text[11]="til the end of days"
text[12]="I got to, got to, got to go"
text[13]="To some place"
text[14]="far away"
text[15]="USA"
text[16]="There I'll stay"
text[17]="til the end of days"
text[18]="I'll always"
text[19]="be around"
text[20]="sounds so gay"
text[21]="I'll always"
text[22]="be around"
text[23]="just sounds so gay"
text[24]="I"
text[25]="Will always"
text[26]="Be around"
text[27]="Just sounds"
text[28]="So gay"
text[29]="I"
text[30]="Will always"
text[31]="Be around"
text[32]="Just sounds"
text[33]="So gay"
text[34]="I will"
text[35]="Always be the"
text[36]="Same one"
text[37]="Always try to"
text[38]="Blame one"
text[39]="Time for me to go"
text[40]="I will"
text[41]="Always be the"
text[42]="Same one"
text[43]="Always try to"
text[44]="Blame one"
text[45]="Time for me to go"
text[46]="I will"
text[47]="Always be the"
text[48]="Same one"
text[49]="Always try to"
text[50]="Blame one"
text[51]="Time for me to go"

limit=51

start[0]=910
stop[0]=2750
start[1]=2750
stop[1]=3970
start[2]=3970
stop[2]=5590
start[3]=5590
stop[3]=7190
start[4]=7190
stop[4]=8400
start[5]=8400
stop[5]=10700
start[6]=13920
stop[6]=15750
start[7]=15750
stop[7]=16930
start[8]=16930
stop[8]=18510
start[9]=18510
stop[9]=20160
start[10]=20160
stop[10]=21400
start[11]=21400
stop[11]=23000
start[12]=26770
stop[12]=28690
start[13]=28690
stop[13]=29920
start[14]=29920
stop[14]=31500
start[15]=31500
stop[15]=33070
start[16]=33070
stop[16]=34350
start[17]=34350
stop[17]=36570
start[18]=41270
stop[18]=42830
start[19]=42830
stop[19]=44500
start[20]=44500
stop[20]=47770
start[21]=47770
stop[21]=49360
start[22]=49360
stop[22]=50510
start[23]=50510
stop[23]=54430
start[24]=55000
stop[24]=57980
start[25]=57980
stop[25]=59960
start[26]=59960
stop[26]=64350
start[27]=64350
stop[27]=65900
start[28]=65900
stop[28]=68040
start[29]=68040
stop[29]=70850
start[30]=70850
stop[30]=72940
start[31]=72940
stop[31]=77370
start[32]=77370
stop[32]=78870
start[33]=78870
stop[33]=80960
start[34]=93970
stop[34]=95570
start[35]=95570
stop[35]=97290
start[36]=97290
stop[36]=98830
start[37]=98830
stop[37]=100500
start[38]=100500
stop[38]=102090
start[39]=102090
stop[39]=106950
start[40]=106950
stop[40]=108730
start[41]=108730
stop[41]=110160
start[42]=110160
stop[42]=111760
start[43]=111760
stop[43]=113500
start[44]=113500
stop[44]=115170
start[45]=115170
stop[45]=119930
start[46]=119930
stop[46]=121510
start[47]=121510
stop[47]=123210
start[48]=123210
stop[48]=124730
start[49]=124730
stop[49]=126500
start[50]=126500
stop[50]=127950
start[51]=127950
stop[51]=133030
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if room=level2intro or room=level3intro or room=level3D or room=level6 or room=level5intro or room=level5cutscene or room=level5 or room=rmGameOver or room=rmEnd exit

sprite_index=sprScreaming 
image_speed=0.25
if room=level3 {
if current_time-objTimer.start>stop[current] current+=1
if current_time-objTimer.start>start[current] and current_time-objTimer.start<stop[current]  {
text[current]=string_lower(text[current])
draw_set_halign(fa_left)
/*draw_set_color(c_black)
draw_rectangle(x+64,y-7,x+72+string_width(text[current])*2,y+27,0)*/
/*draw_set_color(c_black)
draw_text_transformed(x+lengthdir_x(68,image_angle)-1,y+lengthdir_y(68,image_angle),text[current],1.25,1.25,image_angle)
draw_text_transformed(x+lengthdir_x(68,image_angle)+1,y+lengthdir_y(68,image_angle),text[current],1.25,1.25,image_angle)
draw_text_transformed(x+lengthdir_x(68,image_angle),y+lengthdir_y(68,image_angle)+1,text[current],1.25,1.25,image_angle)
draw_text_transformed(x+lengthdir_x(68,image_angle),y+lengthdir_y(68,image_angle)-1,text[current],1.25,1.25,image_angle)*/
with objGhost {
draw_set_font(fntSinging)
draw_set_color(c_white)
draw_set_alpha(0.8+lengthdir_x(0.1,dir))
dir+=5
draw_text_transformed(x+48,y-20+lengthdir_x(6,dir),objNewDennis.text[objNewDennis.current],1,1,0)
draw_set_alpha(1)
}
}
exit
}

if current<=limit{
if current_time-objTimer.start>stop[current] current+=1
if current>limit exit
draw_set_color(c_black)
draw_rectangle(0,y-1,room_width,y+21,0)
if current_time-objTimer.start>start[current] and current_time-objTimer.start<stop[current]  {
if room=level2 text[current]=string_upper(text[current]) else text[current]=string_lower(text[current])
draw_set_font(fntSinging)
draw_set_halign(fa_left)
/*draw_set_color(c_black)
draw_rectangle(x+64,y-7,x+72+string_width(text[current])*2,y+27,0)*/
/*draw_set_color(c_black)
draw_text_transformed(x+lengthdir_x(68,image_angle)-1,y+lengthdir_y(68,image_angle),text[current],1.25,1.25,image_angle)
draw_text_transformed(x+lengthdir_x(68,image_angle)+1,y+lengthdir_y(68,image_angle),text[current],1.25,1.25,image_angle)
draw_text_transformed(x+lengthdir_x(68,image_angle),y+lengthdir_y(68,image_angle)+1,text[current],1.25,1.25,image_angle)
draw_text_transformed(x+lengthdir_x(68,image_angle),y+lengthdir_y(68,image_angle)-1,text[current],1.25,1.25,image_angle)*/
draw_set_color(c_white)
draw_text_transformed(x+60,y-1,text[current],1,1,0)
/*draw_set_color(c_green)
draw_text_transformed(x+62,y+70,text[current],1.5,1.5,image_angle)*/
} else {image_speed=0 image_speed=0 image_index=6}
}
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
