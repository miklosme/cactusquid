//global.ikaruga=1
//global.bwoff=0
if global.enemies=1 randomize() else random_set_seed(gameplay.level)
parts=10+round(random(30))
i=0
arm=0
my_hue=random(255)
if gameplay.level<1 my_hue=33
max_xpos=10+random(100)
max_ypos=10+random(100)
repeat parts
{
xsize[i]=1+random(24)
ysize[i]=1+random(24)
zsize[i]=1+random(12)
xpos[i]=random(max_xpos)
ypos[i]=-max_ypos*0.5+random(max_ypos)
zpos[i]=-5-i*0.125+random(10+i*0.25)
yangle[i]=random(360)
xangle[i]=random(360)
angle[i]=random(360)
hidden[i]=1
xcentered[i]=round(random(1))
ycentered[i]=round(random(1))
zcentered[i]=round(random(1))
smooth[i]=round(0.4+random(0.6))
hue[i]=my_hue
if global.bwoff=1 sat[i]=random(80) else sat[i]=0
if global.bwoff=1 val[i]=255 else val[i]=255-random(100)
alpha[i]=1
if random(1)>0.8 {if arm=1 arm=0 else arm=1}
if arm=1 {connect[i]=i-1} else connect[i]=-1
connection[i]=floor(random(3))
rotorder[i]=2 //fix
elimit[i]=0
mirroring[i]=0
yangle2[i]=0
xangle2[i]=0
angle2[i]=0
yangle3[i]=0
xangle3[i]=0
angle3[i]=0
if connect[i]>=0 elimit1[i]=elimit1[connect[i]] else {if random(1)>0.6 elimit1[i]=1001 else elimit1[i]=500+random(500)}
if connect[i]>=0 elimit2[i]=elimit2[connect[i]] else elimit2[i]=random(elimit1[i]-120)
limitsize[i]=0
exists[i]=1
turn[i]=0
if random(1)>0.8 type[i]=floor(random(4)) else type[i]=0
if type[i]=0 smooth[i]=1 else smooth[i]=0
if random(1)>0.8 xrotate[i]=random(3) else xrotate[i]=0
if random(1)>0.8 yrotate[i]=random(3) else yrotate[i]=0
if random(1)>0.8 zrotate[i]=random(3) else zrotate[i]=0
rotype[i]=round(random(1))
xsway[i]=random(45)
zsway[i]=random(45)
ysway[i]=random(45)
sway[i]=round(random(1))
mlink[i]=round(random(1))
xinherit[i]=1
yinherit[i]=1
zinherit[i]=1
i+=1
}


i=0
beams=8+gameplay.level*0.1+random(8+gameplay.level*0.5)
if beams>35 beams=35
repeat beams
{
bxpos[i]=random(10+(parts*0.25))
bypos[i]=random(10+(parts*0.25))
bangle[i]=random(360)
bvisible[i]=1
bstartangle[i]=random(360)
bdiradd[i]=random(90)
breset[i]=round(0.3+random(0.7))
bcontinue[i]=round(random(1))
bsequence[i]=300+random(300)
bposition[i]=floor(random(600))
bthreshold[i]=40+random(60)
if random(1)>0.95 bgravity[i]=random(0.2) else bgravity[i]=0
bgravitydir[i]=random(360)
bmaxspeed[i]=2+random(1)
if random(1)>0.87 bfriction[i]=random(0.3) else bfriction[i]=0
bangle2[i]=random(360)
bspeed2[i]=1+random(1)
if random(1)>0.7 bsway[i]=round(random(1)) else bsway[i]=0
bswayadd[i]=random(45)
bconnect[i]=floor(random(parts))
bconnection[i]=2
binherit[i]=0
if random(1)>0.95 bcenter[i]=1 else bcenter[i]=0
btarget[i]=round(random(0.8))
bhue[i]=0
bgrelative[i]=0
bgtarget[i]=round(random(1))
bfrelative[beams]=round(random(1))
bftarget[i]=round(random(1))
bmirror[i]=0
if random(1)>0.5 bpause[i]=random(10) else bpause[i]=4+random(40)
bshot[i]=0
btype[i]=0
bsize[i]=0.3
blink[i]=-1
bspeed[i]=1+random(1.5)
if speed>1.5 bspeedadd[i]=0 else bspeedadd[i]=random(0.2)
bstartspeed[i]=bspeed[i]
breload[i]=0
if random(1)>0.9 bprecision[i]=random(12) else bprecision[i]=0
if random(1)>0.9 bbullets[i]=1+round(random(8)) else bbullets[i]=1
bspread[i]=random(45)
benlimit1[i]=elimit1[bconnect[i]]
benlimit2[i]=elimit2[bconnect[i]]
beinherit[i]=1
i+=1
}
missiles=2
missile_dir=random(360)
if gameplay.level<1 bg_color=make_color_hsv(235,10*global.bwoff,236) else bg_color=make_color_hsv(random(255),random(56)*global.bwoff,75+random(86+75)) //(150-(75-global.bwoff*75))+random(86+(75-global.bwoff*75))
if global.enemies=1 bg_color=make_color_hsv(random(255),random(56)*global.bwoff,75+random(86+75))
prev_color=background_color
fgamount=0
if gameplay.level<1 {global.fg_color=make_color_hsv(35,22*global.bwoff,170) fg_color=make_color_hsv(35,22*global.bwoff,170-random(75-global.bwoff*75))} else fg_color=make_color_hsv(random(255),random(70)*global.bwoff,170-random(75-global.bwoff*75))
prev_fgcolor=global.fg_color
if gameplay.level<1 {global.birdcolor=make_color_hsv(240,22*global.bwoff,220) birdcolor=make_color_hsv(35,22*global.bwoff,170-random(75-global.bwoff*75))} else birdcolor=make_color_hsv(random(255),random(100)*global.bwoff,255-random(75-global.bwoff*75))
prev_birdcolor=global.birdcolor
bgamount=0
missilereload=100+round(random(100))
i=0
repeat beams
{
bori[i]=round(random(1))
i+=1
}
/*if mode=4
{
if waypoints>=99 exit
with my_enemy
{
get_x[waypoints]=160
get_y[waypoints]=70
current=waypoints
waypoints+=1
}
select=waypoints
waypoints+=1
}*/
