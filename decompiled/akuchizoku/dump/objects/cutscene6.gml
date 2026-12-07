// object cutscene6 (index 184)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
SS_LoopSound(global.song4)
my_x=0
my_dir=90
position=0
change=0
pos=0

line[0]="So you're awake#now, Stone?"
face[0]=dog_talk
index[0]=0
bg[0]=1
line[1]="..."
face[1]=stone_talk
index[1]=1
bg[1]=1
line[2]="Seems like we#were unable to#prevent the attack"
face[2]=dog_talk
index[2]=0
bg[2]=1
line[3]="despite your#efforts..."
face[3]=dog_talk
index[3]=0
bg[3]=1
line[4]="..."
face[4]=stone_talk
index[4]=1
bg[4]=1
line[5]="What?"
face[5]=stone_talk
index[5]=1
bg[5]=1
line[6]="Just like it#was in the#history books..."
face[6]=dog_talk
index[6]=0
bg[6]=1
line[7]="Everyone you know,#they're all..."
face[7]=dog_talk
index[7]=0
bg[7]=1
line[8]="But...#How?"
face[8]=stone_talk
index[8]=1
bg[8]=1
line[9]="And that's not#even the worst#news I have."
face[9]=dog_talk
index[9]=0
bg[9]=1
line[10]="..."
face[10]=stone_talk
index[10]=1
bg[10]=1
line[11]="You'v got cancer,#Stone..."
face[11]=dog_talk
index[11]=0
bg[11]=1
line[12]="The bad kind."
face[12]=dog_talk
index[12]=0
bg[12]=1
line[13]="What?"
face[13]=stone_talk
index[13]=1
bg[13]=1
line[14]="Since when.."
face[14]=stone_talk
index[14]=1
bg[14]=1
line[15]="We've known about#it since we found#you in the desert."
face[15]=dog_talk
index[15]=0
bg[15]=1
line[16]="I'm sorry, Stone"
face[16]=dog_talk
index[16]=0
bg[16]=1
line[17]="You'll die shortly#after your next#mission."
face[17]=dog_talk
index[17]=0
bg[17]=1
line[18]="..."
face[18]=stone_talk
index[18]=1
bg[18]=1
line[19]="The cancer won't#have much effect#on you yet."
face[19]=dog_talk
index[19]=0
bg[19]=1
line[20]="Not until it#reaches it's#final stage."
face[20]=dog_talk
index[20]=0
bg[20]=1
line[21]="You'll be escorted#to the base when#you're ready."
face[21]=dog_talk
index[21]=0
bg[21]=1
line[22]="Don't feel too#down..."
face[22]=dog_talk
index[22]=0
bg[22]=1
line[23]="At least you'll#die like a hero."
face[23]=dog_talk
index[23]=0
bg[23]=1
line[24]="We'll be waiting#for you, stone."
face[24]=dog_talk
index[24]=0
bg[24]=1
line[25]="..."
face[25]=stone_talk
index[25]=1
bg[25]=1
length=25
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if change=0
{
if my_dir<180 and !instance_exists(fade_in) my_dir+=5
}
else
{
if my_dir>90 my_dir-=5 else {change=0 position+=1}
}
if my_x>-2558 my_x-=2 else my_x=0
draw_sprite_ext(bgspr2,bg[position],round(my_x*0.25)*4,0,8,8,0,c_white,1)
draw_sprite_ext(bgspr2,bg[position],round((my_x+2560)*0.25)*4,0,8,8,0,c_white,1)
draw_sprite_ext(face[position],index[position],round((640+lengthdir_x(640,my_dir))*0.25)*4,0,8,8,0,c_white,1)
draw_sprite_ext(bubble_spr,(my_dir-90)*0.1,0,0,8,8,0,c_white,1)
if my_dir=180 and !instance_exists(fade_out)
{
if pos<string_length(line[position]) pos+=1
draw_set_color(c_yellow)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text_transformed(205,372,string_upper(string_copy(line[position],1,pos)),4,4,0)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
}
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
if !instance_exists(fade_out) instance_create(x,y,fade_out)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if position=length 
{
if !instance_exists(fade_out)
{
instance_create(0,0,fade_out)
}
exit
}
if my_dir<180 or pos<string_length(line[position]) exit
previous=face[position]
if face[position+1]=face[position] position+=1 else change=1
pos=0
// --- end code ---
