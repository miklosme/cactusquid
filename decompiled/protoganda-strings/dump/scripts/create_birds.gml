repeat (1+round(random(4)))
{
z=90-random(100)
xpos=-random(120)+random(240)
wing_length1=3+random(8)
wing_width1=1+random(1+wing_length1*0.5)
neck_length=wing_width1+random(3)
neck_width=0.5+random(0.5)
head_width=neck_width+0.25+random(0.25)
head_length=head_width+random(1)
color=make_color_hsv(0,0,180+random(75))
wingdir2=random(35)

my_id=instance_create(160+xpos,360,birds)
my_id.wingdir2=wingdir2
my_id.z=z
my_id.color=color
my_id.wing_length1=wing_length1
my_id.wing_width1=wing_width1
my_id.neck_length=neck_length
my_id.neck_width=neck_width
my_id.head_width=head_width
my_id.head_length=head_length
xpos=abs(xpos)
}
