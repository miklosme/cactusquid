// object cutscene2 (index 87)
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

line[0]="Good evening Sgt.#Stone!"
face[0]=dog_talk
index[0]=0
bg[0]=1
line[1]="Don't be alarmed by#my appearance..."
face[1]=dog_talk
index[1]=0
bg[1]=1
line[2]="Things are not what#they seem. This is#merely a disguise."
face[2]=dog_talk
index[2]=0
bg[2]=1
line[3]="You can talk?"
face[3]=sgtstone_talk
index[3]=1
bg[3]=1
line[4]="You see, I'm John R#Grant, General of#the US military HQ."
face[4]=dog_talk
index[4]=0
bg[4]=1
line[5]="..."
face[5]=sgtstone_talk
index[5]=0
bg[5]=1
line[6]="The General of the#US military forces'#name ain't Grant."
face[6]=sgtstone_talk
index[6]=1
bg[6]=1
line[7]="That is correct,#sergeant..."
face[7]=dog_talk
index[7]=0
bg[7]=1
line[8]="But I'm not lying#to you."
face[8]=dog_talk
index[8]=0
bg[8]=1
line[9]="I was sent here#from the future..."
face[9]=dog_talk
index[9]=0
bg[9]=1
line[10]="To save mankind."
face[10]=dog_talk
index[10]=0
bg[10]=1
line[11]="But...#You're a dog?"
face[11]=sgtstone_talk
index[11]=1
bg[11]=1
line[12]="You're a#talking dog..."
face[12]=sgtstone_talk
index[12]=1
bg[12]=1
line[13]="Look, I've got#clearance from#your superiors."
face[13]=dog_talk
index[13]=2
bg[13]=1
line[14]="And I've got the#papers to prove it."
face[14]=dog_talk
index[14]=2
bg[14]=1
line[15]="They say you're#the best pilot#they have..."
face[15]=dog_talk
index[15]=0
bg[15]=1
line[16]="So I'm taking you#back to base."
face[16]=dog_talk
index[16]=0
bg[16]=1
line[17]="You got papers..?"
face[17]=sgtstone_talk
index[17]=1
bg[17]=1
line[18]="...from my#superiors?"
face[18]=sgtstone_talk
index[18]=1
bg[18]=1
line[19]="Yes, sergeant!#Here! Look!"
face[19]=dog_talk
index[19]=0
bg[19]=1
line[20]="Where did you get#these?"
face[20]=sgtstone_talk
index[20]=1
bg[20]=1
line[21]="This just can't be..."
face[21]=sgtstone_talk
index[21]=1
bg[21]=1
line[22]="I mean..."
face[22]=sgtstone_talk
index[22]=1
bg[22]=1
line[23]="A dog?#A damn dog?"
face[23]=sgtstone_talk
index[23]=1
bg[23]=1
line[24]="I don't have time#to explain, Stone!"
face[24]=dog_talk
index[24]=0
bg[24]=1
line[25]='And from here on#you'+"'"+'ll adress me as#"General" or "sir".'
face[25]=dog_talk
index[25]=0
bg[25]=1
line[26]="YOU GOT THAT?!"
face[26]=dog_talk
index[26]=2
bg[26]=1
line[27]="But..."
face[27]=sgtstone_talk
index[27]=1
bg[27]=1
line[28]="Just follow me, I've#got a driver waiting#around the corner."
face[28]=dog_talk
index[28]=0
bg[28]=1
length=28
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
if my_x>-1280 my_x-=1 else my_x=0
draw_sprite_ext(bgspr,bg[position],round(my_x*0.25)*4,0,8,8,0,c_white,1)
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
