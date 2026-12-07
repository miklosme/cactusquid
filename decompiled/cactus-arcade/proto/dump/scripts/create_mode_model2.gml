if editor.previous>1 edit_enemy.current=edit_enemy.parts-1

my_id=instance_create(70,195,meter)
my_id.my_string="hue[edit_enemy.current]"
my_id.scale=2.55
my_id.title="Color Hue"
my_id.help="Sets the hue of the current piece."
my_id=instance_create(184,195,meter)
my_id.my_string="sat[edit_enemy.current]"
my_id.scale=2.55
my_id.add=0
my_id.title="Color Saturation"
my_id.help="Sets the saturation of the current piece."
my_id=instance_create(298,195,meter)
my_id.my_string="val[edit_enemy.current]"
my_id.scale=2.55
my_id.add=0
my_id.title="Color Value"
my_id.help="Sets the value of the current piece."

my_id=instance_create(70,225,meter)
my_id.my_string="alpha[edit_enemy.current]"
my_id.scale=0.01
my_id.title="Alpha"
my_id.help="Sets the transparency of the current piece."
my_id=instance_create(184,225,meter)
my_id.my_string="connect[edit_enemy.current]"
my_id.scale=1
my_id.roundval=1
my_id.add=-1
my_id.title="Connect to piece"
my_id.help="You can connect pieces to each other like joints.#Select the piece you want to connect to."
my_id=instance_create(298,225,meter)
my_id.my_string="elimit1[edit_enemy.current]"
my_id.scale=10
my_id.title="Energy Limit 1"
my_id.help="If the energy of this enemy goes below this level,#the current piece will dissappear."
my_id=instance_create(412,225,meter)
my_id.my_string="elimit2[edit_enemy.current]"
my_id.scale=10
my_id.title="Energy Limit 2"
my_id.help="If the energy of this enemy goes below this level,#the current piece will appear."


my_id=instance_create(70,240,checkbutton)
my_id.my_string="connection[edit_enemy.current]"
my_id.title="X-Connect"
my_id.value=0
my_id.select=1
my_id.deselectable=0
my_id.help="Selects if you want to connect to another piece's x-side."
my_id=instance_create(184,240,checkbutton)
my_id.my_string="connection[edit_enemy.current]"
my_id.title="Y-Connect"
my_id.value=1
my_id.deselectable=0
my_id.help="Selects if you want to connect to another piece's y-side."
my_id=instance_create(298,240,checkbutton)
my_id.my_string="connection[edit_enemy.current]"
my_id.title="Z-Connect"
my_id.value=2
my_id.deselectable=0
my_id.help="Selects if you want to connect to another piece's z-side."

my_id=instance_create(412,240,checkbutton)
my_id.my_string="rotorder[edit_enemy.current]"
my_id.title="X-First"
my_id.value=0
my_id.select=1
my_id.deselectable=0
my_id.help="Check this if you have another piece connected to the#x-side of this piece."
my_id=instance_create(468,240,checkbutton)
my_id.my_string="rotorder[edit_enemy.current]"
my_id.title="Y-First"
my_id.value=1
my_id.deselectable=0
my_id.help="Check this if you have another piece connected to the#y-side of this piece."
my_id=instance_create(524,240,checkbutton)
my_id.my_string="rotorder[edit_enemy.current]"
my_id.title="Z-First"
my_id.value=2
my_id.deselectable=0
my_id.help="Check this if you have another piece connected to the#z-side of this piece."

my_id=instance_create(70,260,checkbutton)
my_id.my_string="type[edit_enemy.current]"
my_id.title="Block"
my_id.value=0
my_id.select=1
my_id.deselectable=0
my_id.help="Sets the current piece to be a block."
my_id=instance_create(184,260,checkbutton)
my_id.my_string="type[edit_enemy.current]"
my_id.title="Ellipsoid"
my_id.value=1
my_id.deselectable=0
my_id.help="Sets the current piece to be an ellipsoid."
my_id=instance_create(298,260,checkbutton)
my_id.my_string="type[edit_enemy.current]"
my_id.title="Cone"
my_id.value=2
my_id.deselectable=0
my_id.help="Sets the current piece to be a cone."
my_id=instance_create(412,260,checkbutton)
my_id.my_string="type[edit_enemy.current]"
my_id.title="Cylinder"
my_id.value=3
my_id.deselectable=0
my_id.help="Sets the current piece to be a cylinder."

my_id=instance_create(412,280,checkbutton)
my_id.my_string="mirroring[edit_enemy.current]"
my_id.title="Mirror"
my_id.value=0
my_id.deselectable=0
my_id.select=1
my_id.help="Select if you want the current piece to be drawn#on both left and right side of the center."
my_id=instance_create(468,280,checkbutton)
my_id.my_string="mirroring[edit_enemy.current]"
my_id.title="Right"
my_id.value=1
my_id.deselectable=0
my_id.help="Select if you want the current piece to be drawn#only on the right side of the center."
my_id=instance_create(524,280,checkbutton)
my_id.my_string="mirroring[edit_enemy.current]"
my_id.title="Left"
my_id.value=2
my_id.help="Select if you want the current piece to be drawn#only on the left side of the center."
my_id.deselectable=0


my_id=instance_create(70,280,checkbutton)
my_id.my_string="xcentered[edit_enemy.current]"
my_id.title="X-Centered"
my_id.value=1
my_id.select=1
my_id.help="Selects if you want the current piece to grow#from the center."
my_id=instance_create(184,280,checkbutton)
my_id.my_string="ycentered[edit_enemy.current]"
my_id.title="Y-Centered"
my_id.value=1
my_id.select=1
my_id.help="Selects if you want the current piece to grow#from the center."
my_id=instance_create(298,280,checkbutton)
my_id.my_string="zcentered[edit_enemy.current]"
my_id.title="Z-Centered"
my_id.value=1
my_id.select=1
my_id.help="Selects if you want the current piece to grow#from the center."

my_id=instance_create(70,300,checkbutton)
my_id.my_string="xinherit[edit_enemy.current]"
my_id.title="X-Inherit"
my_id.value=1
my_id.select=1
my_id.help="Add the x-angle of the connected piece to current piece."
my_id=instance_create(184,300,checkbutton)
my_id.my_string="yinherit[edit_enemy.current]"
my_id.title="Y-Inherit"
my_id.value=1
my_id.select=1
my_id.help="Add the y-angle of the connected piece to current piece."
my_id=instance_create(298,300,checkbutton)
my_id.my_string="zinherit[edit_enemy.current]"
my_id.title="Z-Inherit"
my_id.value=1
my_id.select=1
my_id.help="Add the z-angle of the connected piece to current piece."

my_id=instance_create(412,300,checkbutton)
my_id.my_string="hidden[edit_enemy.current]"
my_id.title="Hidden"
my_id.value=1
my_id.select=1
my_id.help="Selects if you want the current piece to be#visible through other pieces."
my_id=instance_create(468,300,checkbutton)
my_id.my_string="smooth[edit_enemy.current]"
my_id.title="Smooth"
my_id.value=1
my_id.select=1
my_id.help="Enables or disables shading."






/*
my_id=instance_create(70,315,meter)
my_id.my_string="xsway[edit_enemy.current]"
my_id.scale=3.6
my_id.title="X-Sway"
my_id=instance_create(184,315,meter)
my_id.my_string="ysway[edit_enemy.current]"
my_id.scale=3.6
my_id.title="Y-Sway"
my_id=instance_create(298,315,meter)
my_id.my_string="zsway[edit_enemy.current]"
my_id.scale=3.6
my_id.title="Z-Sway"

my_id=instance_create(412,273,checkbutton)
my_id.my_string="rotype[edit_enemy.current]"
my_id.value=0
my_id.title="Always"
my_id.select=1
my_id.deselectable=0
my_id=instance_create(412,290,checkbutton)
my_id.my_string="rotype[edit_enemy.current]"
my_id.value=1
my_id.title="Firing"
my_id.deselectable=0
my_id=instance_create(412,307,checkbutton)
my_id.my_string="sway[edit_enemy.current]"
my_id.title="Sway"
my_id.deselectable=1

my_id=instance_create(477,273,checkbutton)
my_id.my_string="rotype[edit_enemy.current]"
my_id.value=2
my_id.title="Per Shot"
my_id.deselectable=0
my_id=instance_create(477,290,checkbutton)
my_id.my_string="rotype[edit_enemy.current]"
my_id.value=3
my_id.title="Not Firing"
my_id.deselectable=0
my_id=instance_create(477,307,checkbutton)
my_id.my_string="mlink[edit_enemy.current]"
my_id.title="Link Move"
my_id.deselectable=1

my_id=instance_create(412,216,button)
my_id.my_string="with editor delete_piece()"
my_id.title="Delete"
my_id.help="Deletes the current piece."

my_id=instance_create(412,186,button)
my_id.my_string="with editor create_piece()"
my_id.title="Add"
my_id.help="Adds a new piece."
*/
my_id=instance_create(477,186,selectbutton)
my_id.help="Switches to the previous piece."
my_id=instance_create(493,186,numberdisplay)
my_id.title="Piece"
my_id.help="Current piece."
my_id=instance_create(521,186,selectbutton)
my_id.index=2
my_id.help="Switches to the next piece."

my_id=instance_create(412,186,button)
my_id.my_string="with editor create_piece()"
my_id.title="Add"
my_id.help="Adds a new piece."

