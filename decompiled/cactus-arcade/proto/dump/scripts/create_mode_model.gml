if editor.previous>1 edit_enemy.current=edit_enemy.parts-1

my_id=instance_create(70,195,meter)
my_id.my_string="xpos[edit_enemy.current]"
my_id.scale=1
my_id.title="X-Position"
my_id.help="Adjust the x-position of the current piece"
my_id=instance_create(184,195,meter)
my_id.my_string="ypos[edit_enemy.current]"
my_id.scale=1
my_id.add=-50
my_id.title="Y-Position"
my_id.help="Adjust the y-position of the current piece"
my_id=instance_create(298,195,meter)
my_id.my_string="zpos[edit_enemy.current]"
my_id.scale=1
my_id.add=-70
my_id.title="Z-Position"
my_id.help="Adjust the z-position of the current piece"

my_id=instance_create(70,255,meter)
my_id.my_string="xangle[edit_enemy.current]"
my_id.scale=3.6
my_id.title="X-Angle"
my_id.help="Adjust the x-angle of the current piece"
my_id=instance_create(184,255,meter)
my_id.my_string="yangle[edit_enemy.current]"
my_id.scale=3.6
my_id.title="Y-Angle"
my_id.help="Adjust the y-angle of the current piece"
my_id=instance_create(298,255,meter)
my_id.my_string="angle[edit_enemy.current]"
my_id.scale=3.6
my_id.title="Z-Angle"
my_id.help="Adjust the z-angle of the current piece"

my_id=instance_create(70,225,meter)
my_id.my_string="xsize[edit_enemy.current]"
my_id.scale=0.64
my_id.title="X-Scale"
my_id.help="Adjust the x-scale of the current piece"
my_id=instance_create(184,225,meter)
my_id.my_string="ysize[edit_enemy.current]"
my_id.scale=0.64
my_id.title="Y-Scale"
my_id.help="Adjust the y-scale of the current piece"
my_id=instance_create(298,225,meter)
my_id.my_string="zsize[edit_enemy.current]"
my_id.scale=0.64
my_id.title="Z-Scale"
my_id.help="Adjust the z-scale of the current piece"

my_id=instance_create(70,285,meter)
my_id.my_string="xrotate[edit_enemy.current]"
my_id.scale=0.45
my_id.title="X-Rotation"
my_id.help="Adjust the x-rotation speed of the current piece.#Also acts as sway speed if sway is checked."
my_id.add=-50
my_id=instance_create(184,285,meter)
my_id.my_string="yrotate[edit_enemy.current]"
my_id.scale=0.45
my_id.title="Y-Rotation"
my_id.add=-50
my_id.help="Adjust the y-rotation speed of the current piece.#Also acts as sway speed if sway is checked."
my_id=instance_create(298,285,meter)
my_id.my_string="zrotate[edit_enemy.current]"
my_id.scale=0.45
my_id.title="Z-Rotation"
my_id.help="Adjust the z-rotation speed of the current piece.#Also acts as sway speed if sway is checked."
my_id.add=-50


my_id=instance_create(70,315,meter)
my_id.my_string="xsway[edit_enemy.current]"
my_id.scale=3.6
my_id.title="X-Sway"
my_id.help="Adjust the angle span of the swaying in x-axis."
my_id=instance_create(184,315,meter)
my_id.my_string="ysway[edit_enemy.current]"
my_id.scale=3.6
my_id.title="Y-Sway"
my_id.help="Adjust the angle span of the swaying in y-axis."
my_id=instance_create(298,315,meter)
my_id.my_string="zsway[edit_enemy.current]"
my_id.scale=3.6
my_id.title="Z-Sway"
my_id.help="Adjust the angle span of the swaying in z-axis."

my_id=instance_create(477,216,button)
my_id.my_string="if edit_enemy.current>-1 {edit_enemy.angle3[edit_enemy.current]=0 edit_enemy.xangle3[edit_enemy.current]=0 edit_enemy.yangle3[edit_enemy.current]=0}"
my_id.title="Begin"
my_id.help="Resets the rotations to their start angles."

my_id=instance_create(412,273,checkbutton)
my_id.my_string="rotype[edit_enemy.current]"
my_id.value=0
my_id.title="Always"
my_id.select=1
my_id.deselectable=0
my_id.help="Sets rotations to go continually."
my_id=instance_create(412,290,checkbutton)
my_id.my_string="rotype[edit_enemy.current]"
my_id.value=1
my_id.title="Firing"
my_id.deselectable=0
my_id.help="Rotations only occur while a connected emitter is firing."
my_id=instance_create(412,307,checkbutton)
my_id.my_string="sway[edit_enemy.current]"
my_id.title="Sway"
my_id.deselectable=1
my_id.help="Enables swaying instead of rotation."

my_id=instance_create(477,273,checkbutton)
my_id.my_string="rotype[edit_enemy.current]"
my_id.value=2
my_id.title="Per Shot"
my_id.deselectable=0
my_id.help="Rotations only occur when a connected emitter's bullets are fired."
my_id=instance_create(477,290,checkbutton)
my_id.my_string="rotype[edit_enemy.current]"
my_id.value=3
my_id.title="Not Firing"
my_id.deselectable=0
my_id.help="Rotations only occur while a connected emitter is on idle."
my_id=instance_create(477,307,checkbutton)
my_id.my_string="mlink[edit_enemy.current]"
my_id.title="Link Move"
my_id.deselectable=1
my_id.help="Rotations occur relative to the enemy's movement speed."

my_id=instance_create(412,216,button)
my_id.my_string="with editor delete_piece()"
my_id.title="Delete"
my_id.help="Deletes the current piece."

my_id=instance_create(412,186,button)
my_id.my_string="with editor create_piece()"
my_id.title="Add"
my_id.help="Adds a new piece."

my_id=instance_create(477,186,selectbutton)
my_id.help="Switch to previous piece."
my_id=instance_create(493,186,numberdisplay)
my_id.title="Piece"
my_id.help="Current piece."
my_id=instance_create(521,186,selectbutton)
my_id.help="Switch to next piece."
my_id.index=2


