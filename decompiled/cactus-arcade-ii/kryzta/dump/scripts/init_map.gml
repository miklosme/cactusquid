alpha=random(1)
i=0
chance=floor(random(4))
if chance=0
{
map_x[i]=-1
map_y[i]=random(480)
dir=-45+random(90)
}
if chance=1
{
map_x[i]=800
map_y[i]=random(480)
dir=180-45+random(90)
}
if chance=2
{
map_y[i]=-1
map_x[i]=random(800)
dir=270-45+random(90)
}
if chance=3
{
map_y[i]=480
map_x[i]=random(800)
dir=90-45+random(90)
}
i+=1
while i<199
{
map_x[i]=map_x[i-1]+lengthdir_x(40+random(16),dir)
map_y[i]=map_y[i-1]+lengthdir_y(40+random(16),dir)
dir+=-45+random(90)
if map_x[i]<0 or map_y[i]<0 or map_x[i]>800 or map_y[i]>480 
{
i+=1
chance=floor(random(4))
if chance=0
{
map_x[i]=-1
map_y[i]=random(480)
dir=-45+random(90)
}
if chance=1
{
map_x[i]=800
map_y[i]=random(480)
dir=180-45+random(90)
}
if chance=2
{
map_y[i]=-1
map_x[i]=random(800)
dir=270-45+random(90)
}
if chance=3
{
map_y[i]=480
map_x[i]=random(800)
dir=90-45+random(90)
}
}
else i+=1
}
