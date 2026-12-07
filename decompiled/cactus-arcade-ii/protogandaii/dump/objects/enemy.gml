// object enemy (index 1)
// sprite: sprCore
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.level+=1
fill=0
random_set_seed(global.level)
step=0
parts=10+round(random(32+global.level*2))
maxenergie=parts*3
energie=maxenergie
x=320
y=-160
image_xscale=2
image_yscale=4
myx=320
i=0
image_blend=choose(c64_green,c64_aqua,c64_purple,c64_brown,c64_navy,c64_orange)
repeat parts
{
ispeed[i]=0.2-round(random(1))*0.2
yscale[i]=3+random(7)
xscale[i]=3+random(7)
amountx[i]=1
amounty[i]=1
ax[i]=1
ay[i]=1
scale=2*round(1+random(2))
my_x[i]=random(parts/(i+2))*xscale
my_y[i]=random(parts/(i+2))*yscale
amount[i]=random(1)
index=random(16)
sprite=choose(p1,p2,p3,p4,p5)
color=choose(c64_green,c64_aqua,c64_purple,c64_brown,c64_navy,c64_orange)
my_id1[i]=instance_create(x-my_x[i],y-my_y[i]/2+my_y[i],part)
my_id2[i]=instance_create(x+my_x[i],y-my_y[i]/2+my_y[i],part)
my_id1[i].sprite_index=sprite
my_id2[i].sprite_index=sprite
my_id1[i].image_index=index
my_id2[i].image_index=index
my_id1[i].image_blend=color
my_id2[i].image_blend=color
my_id1[i].image_xscale=scale
my_id1[i].image_yscale=scale*2
my_id2[i].image_xscale=-scale
my_id2[i].image_yscale=scale*2
my_id1[i].image_speed=ispeed[i]
my_id2[i].image_speed=ispeed[i]
my_id1[i].master=id
my_id2[i].master=id
frequency[i]=100+random(300-global.level*10)
reload[i]=frequency[i]
on=0
i+=1
}
rreload=200+random(100)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
i=0
sshoot=0
if !instance_exists(part) {sound_play(sound4) global.my_x=x/4 global.my_y=y/8 instance_destroy() if instance_exists(player) instance_create(320,-160,enemy) gameplay.dist=1}
if !instance_exists(player) {if y>-200 vspeed-=0.2 else {with part instance_destroy() instance_destroy()}}
if round(random(60))=2 on=1
if round(random(30))=2 on=0
if round(random(400))=2 myx=200+round(random(240))
if on=1 
{
if x>round(myx*0.25)*4 x-=4
if x<round(myx*0.25)*4 x+=4
}
step+=1 random_set_seed(global.level+step)
repeat parts
{
if round(random(100))=2 ispeed[i]=0.2-round(random(1))*0.2
if round(random(50))=2 ispeed[i]=0
if round(random(100))=2 amountx[i]=random(2)
if round(random(100))=2 amounty[i]=random(2)
if instance_exists(player)
{
if y<150 {on=0 vspeed=5} else {if vspeed>0 vspeed-=0.5}
}
if on=1
{
if ax[i]>amountx[i] ax[i]-=0.025 
if ax[i]<amountx[i] ax[i]+=0.025 
if ay[i]>amounty[i] ay[i]-=0.025 
if ay[i]<amounty[i] ay[i]+=0.025
}
else
{
if instance_exists(player)
{
if reload[i]>0 reload[i]-=1 else 
{
reload[i]=frequency[i] 
if instance_exists(my_id1[i]) { if  my_id1[i].energie>0 
{
sshoot=1
my_id=instance_create(x-my_x[i]*ax[i],y-(my_y[i]/2+my_y[i])*ay[i],ebullet)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=4
if player.y>y my_id.vspeed=abs(my_id.vspeed) else my_id.vspeed=-abs(my_id.vspeed)
}
}
if instance_exists(my_id2[i]) { if  my_id2[i].energie>0 
{
my_id=instance_create(x+my_x[i]*ax[i],y-(my_y[i]/2+my_y[i])*ay[i],ebullet)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=4
if player.y>y my_id.vspeed=abs(my_id.vspeed) else my_id.vspeed=-abs(my_id.vspeed)
}
}
}
}
}
if instance_exists(my_id1[i]) { if  my_id1[i].energie>0 my_id1[i].x=x-my_x[i]*ax[i]}
if instance_exists(my_id2[i]) { if  my_id2[i].energie>0 my_id2[i].x=x+my_x[i]*ax[i]}
if instance_exists(my_id1[i]) { if  my_id1[i].energie>0 my_id1[i].y=y-(my_y[i]/2+my_y[i])*ay[i]}
if instance_exists(my_id2[i]) { if  my_id2[i].energie>0 my_id2[i].y=y-(my_y[i]/2+my_y[i])*ay[i]}
if instance_exists(my_id1[i]) { if  my_id1[i].energie>0 my_id1[i].image_speed=ispeed[i]*on}
if instance_exists(my_id2[i]) { if  my_id2[i].energie>0 my_id2[i].image_speed=ispeed[i]*on}
i+=1
}
if sshoot=1 {sshoot=0 sound_play(shoot1)}
if instance_exists(player) and keyboard_check(ord('X')) 
{
if rreload>0 rreload-=1 else 
{
rreload=200
dir=random(180)
my_dir=-dir*0.5
sound_play(launch)
repeat (5)
{
my_id=instance_create(x,y,rocket)
my_id.direction=270+my_dir
my_id.speed=4
my_id.image_angle=my_id.direction*(1/45)
my_dir+=dir/4
}
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
energie=0
with part enemy.energie+=energie
if energie<=0 exit
start_x=60
if fill<1 fill+=0.025
repeat (energie/maxenergie*5*fill)
{
if instance_exists(player) draw_set_color(c64_red) else draw_set_color(c64_navy)
draw_rectangle(start_x,450,start_x+44,460,0)
start_x+=52
}
// --- end code ---
