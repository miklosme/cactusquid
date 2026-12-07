// object cutscene3 (index 88)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_x=0
my_dir=90
position=0
change=0
pos=0

line[0]="Okay, listen up#gentlemen!"
face[0]=dog_talk
index[0]=0
bg[0]=0
line[1]="This is sgt Frank#Stone, our pilot for#the hurricane!"
face[1]=dog_talk
index[1]=0
bg[1]=0
line[2]="..."
face[2]=workers_talk
index[2]=0
bg[2]=0
line[3]="Ok, Frank! We don't#have much time here,#so I'll be brief."
face[3]=dog_talk
index[3]=0
bg[3]=0
line[4]="You've heard about#the religious#disturbances in"
face[4]=dog_talk
index[4]=0
bg[4]=0
line[5]="Japan lately...#Right?"
face[5]=dog_talk
index[5]=0
bg[5]=0
line[6]="Well, the people#behind it all are#the "+'"AKUCHIZOKU"'+""
face[6]=dog_talk
index[6]=0
bg[6]=0
line[7]="As the world soon#will know them."
face[7]=dog_talk
index[7]=0
bg[7]=0
line[8]="They are planning a#massive terrorist#attack tonight."
face[8]=dog_talk
index[8]=0
bg[8]=0
line[9]="..."
face[9]=sgtstone_talk
index[9]=1
bg[9]=0
line[10]="What's that got to#do with me?"
face[10]=sgtstone_talk
index[10]=1
bg[10]=0
line[11]="I'm sure the#japs can handle#it themselves."
face[11]=sgtstone_talk
index[11]=1
bg[11]=0
line[12]="No, you're wrong!"
face[12]=dog_talk
index[12]=2
bg[12]=0
line[13]="The attack was#dealt with by using#atomic bombs."
face[13]=dog_talk
index[13]=2
bg[13]=0
line[14]="This obliterated a#lot of evidence#that we"
face[14]=dog_talk
index[14]=0
bg[14]=0
line[15]="believe to be crucial#to stop their fifth#attack..."
face[15]=dog_talk
index[15]=0
bg[15]=0
line[16]="Fifth?!"
face[16]=sgtstone_talk
index[16]=3
bg[16]=0
line[17]="I don't like the#sound of that..."
face[17]=sgtstone_talk
index[17]=1
bg[17]=0
line[18]="Don't worry about#that now."
face[18]=dog_talk
index[18]=1
bg[18]=0
line[19]="The attack will#happen tonight."
face[19]=dog_talk
index[19]=0
bg[19]=0
line[20]="We hope that you'll#be able to handle it."
face[20]=dog_talk
index[20]=0
bg[20]=0
line[21]="We have prepared#a little something#for you."
face[21]=dog_talk
index[21]=0
bg[21]=0
line[22]='But...'
face[22]=sgtstone_talk
index[22]=1
bg[22]=0
line[23]="You see that#chopper#behind you?"
face[23]=dog_talk
index[23]=0
bg[23]=0
line[24]="That'll be your#new machine..."
face[24]=dog_talk
index[24]=0
bg[24]=0
line[25]="Now, we haven't got#much time left."
face[25]=dog_talk
index[25]=0
bg[25]=0
line[26]="It handles just#like the ones#you use to fly."
face[26]=dog_talk
index[26]=0
bg[26]=0
line[27]="Now take a seat,#Stone!"
face[27]=dog_talk
index[27]=1
bg[27]=0
line[28]="But Japan is on#the other side of#he world..."
face[28]=sgtstone_talk
index[28]=1
bg[28]=0
line[29]="Don't worry, Stone!"
face[29]=dog_talk
index[29]=0
bg[29]=0
line[30]="Japan is on the#other side of#that hatch!"
face[30]=dog_talk
index[30]=0
bg[30]=0
line[31]="Now get going!"
face[31]=dog_talk
index[31]=1
bg[31]=0
length=31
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
if my_x>-1920 my_x-=2 else my_x=0
draw_sprite_ext(bgspr2,bg[position],round(my_x*0.25)*4,0,8,8,0,c_white,1)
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
