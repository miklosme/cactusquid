// object computer_interface (index 14)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_text=">type 'help' for a list of commands#"
keyboard_string=""
robot_on=0
robot_arm=0
robot_calibrate=0
calibration_file=0
global.robot_arm=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font1)
draw_set_halign(fa_left)
draw_set_color(c_lime)
draw_text(x,y,string_upper(my_text)+string_upper(keyboard_string))
if keyboard_lastchar="#" keyboard_string=string_copy(keyboard_string,1,string_length(keyboard_string)-1)
if string_length(keyboard_string)>32 keyboard_string=string_copy(keyboard_string,1,32)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
my_text+=keyboard_string+"#"


test=0
if keyboard_string="help" {test=1 my_text+=">available commands:#>help#>robot instructions#>arm robot#>use robot#>turn robot on#>calibrate robot#>load calibration file#>exit#"}
if keyboard_string="robot instructions" {my_text+=">controls:#>move up - up arrow key#>move down - down arrow key#>move left - left arrow key#>move right - right arrow key#>shoot - z#>deactivate robot - enter#" test=1}
if keyboard_string="arm robot"
{
if robot_on=1 and robot_calibrate=1 {my_text+=">robot armed#" robot_arm=1} else {my_text+=">unable to arm robot#"}
test=1
}
if keyboard_string="use robot"
{
if robot_arm=1 global.robot_arm=1
if robot_calibrate=1 {my_text+=">robot acess granted#" room=robot_room} else my_text+=">robot not responding#"
test=1
}
if keyboard_string="turn robot on"
{
if robot_on=0 {my_text+=">robot turned on#" robot_on=1} else my_text+=">robot is already turned on#"
test=1
}
if keyboard_string="load calibration file"
{
if calibration_file=0 {calibration_file=1 my_text+=">calibration file loaded#"} else my_text+=">calibration file already loaded"
test=1
}
if keyboard_string="exit"
{
my_text+=">session terminated#"
room=start_room
test=1
}
if keyboard_string="calibrate robot"
{
if robot_calibrate=0 {if calibration_file=1 and robot_on=1 {my_text+=">robot calibrated#" robot_calibrate=1} else my_text+=">calibration failed#"} else my_text+=">robot already calibrated#"
test=1
}
if test=0 my_text+=">unknown command#"
index=1
lines=0

repeat (string_length(my_text)-1)
{
if string_copy(my_text,index,1)="#" lines+=1
index+=1
}
if lines>17
{
repeat (lines-17)
{
del_length=0
index=0
repeat (string_length(my_text)-1)
{
index+=1
if string_copy(my_text,index,1)="#" and del_length=0 del_length=index+1
}
my_text=string_copy(my_text,del_length,string_length(my_text))
}
}
keyboard_string=""
// --- end code ---
