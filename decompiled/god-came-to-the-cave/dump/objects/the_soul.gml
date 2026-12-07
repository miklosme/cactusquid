// object the_soul (index 7)
// sprite: sprite4
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0.1
my_dir=0
my_text[0]="Buhu! I'm so sad!"
my_text[1]="I was in prison when I died"
my_text[2]="Fifty years I spent there"
my_text[3]="I never got to say farewell"
my_text[4]="Not to anyone"
my_text[5]="I didn't even get to..."
my_text[6]="...see the sun one last time"
my_text[7]="Oh, the light!"
my_text[8]="Thank you, son!"
my_text[9]="I knew I could count on you!"
my_text[10]="You've been such a good boy"
my_text[11]="I think you deserve to..."
my_text[12]="finally go home"
my_text[13]="You need to get some pants first!"
my_text[14]="Good! Now go get some shoes!"
my_text[15]="Great! But you need a shirt!"
my_text[16]="A head might come in handy as well"
my_text[17]="You did it! Now it's time..."
my_text[18]="I'm sorry to have kept you here..."
my_text[19]="...for so very long"
my_text[20]="Goodbye, my son!"
message=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=lengthdir_x(10,my_dir)
my_dir+=2
if message>=20 {if image_alpha>0 image_alpha-=0.01 else image_alpha=0}
// --- end code ---

// ===== EVENT: collision with cursor (type=4, subtype=10) =====
// --- code action ---
if message<6.99 message+=0.01
else
{
if other.image_blend=c_yellow and message<13.99
{
message+=0.01
if message>13 {pants.visible=1 player.image_blend=c_white crystal.image_blend=c_white with button instance_destroy()}
}
if message<14.99 and pants.y=pants.start_y
{
message+=0.01
if message>14 shoes.visible=1
}
if message<15.99 and shoes.y=shoes.start_y
{
message+=0.01
if message>15 shirt.visible=1
}
if message<16.99 and shirt.y=shirt.start_y
{
message+=0.01
if message>16 head.visible=1
}
if message<20 and head.y=head.start_y
{
message+=0.01
}
}
interface.my_text=my_text[floor(message)]
interface.time=120
// --- end code ---
