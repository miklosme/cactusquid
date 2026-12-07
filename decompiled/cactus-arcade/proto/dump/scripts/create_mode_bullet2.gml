if editor.previous<2 or editor.previous>3 edit_enemy.current=edit_enemy.beams-1

my_id=instance_create(70,195,meter)
my_id.my_string="bgravity[edit_enemy.current]"
my_id.scale=0.01
my_id.title="Gravity"
my_id.help="Sets the gravitation of the bullets."
my_id=instance_create(184,195,meter)
my_id.my_string="bgravitydir[edit_enemy.current]"
my_id.scale=3.6
my_id.title="Gravity Direction"
my_id.help="Sets the direction of the bullets' gravitation."
my_id=instance_create(298,195,meter)
my_id.my_string="bmaxspeed[edit_enemy.current]"
my_id.scale=0.05
my_id.add=20
my_id.title="Max Speed"
my_id.help="Sets the max speed of the bullet, so that they won't go too fast."

my_id=instance_create(412,205,checkbutton)
my_id.my_string="bgrelative[edit_enemy.current]"
my_id.title="Relative"
my_id.value=1
my_id.select=0
my_id.deselectable=1
my_id.help="Check this to let the bullet's direction be added to#the gravitation direction of the bullet."
my_id=instance_create(482,205,checkbutton)
my_id.my_string="bgtarget[edit_enemy.current]"
my_id.title="Target"
my_id.value=1
my_id.select=0
my_id.deselectable=1
my_id.help="Check this to have the gravity direction directed at the player."


my_id=instance_create(70,225,meter)
my_id.my_string="bfriction[edit_enemy.current]"
my_id.scale=0.01
my_id.title="Friction"
my_id.help="Sets the friction of the bullets."
my_id=instance_create(184,225,meter)
my_id.my_string="bangle2[edit_enemy.current]"
my_id.scale=3.6
my_id.title="Restart Angle"
my_id.help="If the bullet's speed reaches zero,#it will start moving again in this direction."
my_id=instance_create(298,225,meter)
my_id.my_string="bspeed2[edit_enemy.current]"
my_id.scale=0.04
my_id.add=25
my_id.title="Restart Speed"
my_id.help="If the bullet's speed reaches zero,#it will start moving again at this speed."

my_id=instance_create(412,221,checkbutton)
my_id.my_string="bfrelative[edit_enemy.current]"
my_id.title="Relative"
my_id.value=1
my_id.select=0
my_id.deselectable=1
my_id.help="If this is checked the bullets direction will be added#to the restart angle specified."
my_id=instance_create(482,221,checkbutton)
my_id.my_string="bftarget[edit_enemy.current]"
my_id.title="Target"
my_id.value=1
my_id.select=0
my_id.deselectable=1
my_id.help="If this is checked, the bullet will#target the player when the movement restarts."

/*my_id=instance_create(298,185,checkbutton)
my_id.my_string="bvisible[edit_enemy.current]"
my_id.title="Visible"
my_id.value=1
my_id.select=1

my_id=instance_create(298,202,checkbutton)
my_id.my_string="bcontinue[edit_enemy.current]"
my_id.title="Continual"
my_id.value=1
my_id.select=0

my_id=instance_create(298,219,checkbutton)
my_id.my_string="breset[edit_enemy.current]"
my_id.title="Reset"
my_id.value=1
my_id.select=1*/


my_id=instance_create(70,255,meter)
my_id.my_string="bconnect[edit_enemy.current]"
my_id.scale=1
my_id.title="Connect to piece"
my_id.add=-1
my_id.help="You can connect an emitter to a piece of the enemy's model.#Select what piece you want to connect the current emitter to."


my_id=instance_create(70,285,meter)
my_id.my_string="benlimit1[edit_enemy.current]"
my_id.scale=10
my_id.title="Energy Limit 1"
my_id.add=0
my_id.help="If the enemy's energie goes below this level,#the current emitter will be activated"
my_id=instance_create(184,285,meter)
my_id.my_string="benlimit2[edit_enemy.current]"
my_id.scale=10
my_id.title="Energy Limit 2"
my_id.add=0
my_id.help="If the enemy's energie goes below this level,#the current emitter will be deactivated"


my_id=instance_create(184,237,checkbutton)
my_id.my_string="bconnection[edit_enemy.current]"
my_id.title="X-Connect"
my_id.value=0
my_id.select=1
my_id.deselectable=0
my_id.help="Makes the emitter connect to the specified piece's x-side."
my_id=instance_create(298,237,checkbutton)
my_id.my_string="bconnection[edit_enemy.current]"
my_id.title="Y-Connect"
my_id.value=1
my_id.select=0
my_id.deselectable=0
my_id.help="Makes the emitter connect to the specified piece's y-side."
my_id=instance_create(412,237,checkbutton)
my_id.my_string="bconnection[edit_enemy.current]"
my_id.title="Z-Connect"
my_id.value=2
my_id.select=0
my_id.deselectable=0
my_id.help="Makes the emitter connect to the specified piece's z-side."

my_id=instance_create(184,253,checkbutton)
my_id.my_string="binherit[edit_enemy.current]"
my_id.title="X-Inherit"
my_id.value=1
my_id.select=0
my_id.deselectable=1
my_id.help="Check this to make the bullets fired be fired in the#x-angle of the piece the emitter is connected to."
my_id=instance_create(298,253,checkbutton)
my_id.my_string="binherit[edit_enemy.current]"
my_id.title="Y-Inherit"
my_id.value=2
my_id.select=0
my_id.deselectable=1
my_id.help="Check this to make the bullets fired be fired in the#y-angle of the piece the emitter is connected to."
my_id=instance_create(412,253,checkbutton)
my_id.my_string="binherit[edit_enemy.current]"
my_id.title="Z-Inherit"
my_id.value=3
my_id.select=0
my_id.deselectable=1
my_id.help="Check this to make the bullets fired be fired in the#z-angle of the piece the emitter is connected to."
my_id=instance_create(412,278,checkbutton)
my_id.my_string="btarget[edit_enemy.current]"
my_id.title="Target"
my_id.value=1
my_id.select=0
my_id.deselectable=1
my_id.help="Check this to make the bullets shot be fired towards the player."
my_id=instance_create(482,278,checkbutton)
my_id.my_string="bcenter[edit_enemy.current]"
my_id.title="From Center"
my_id.value=1
my_id.select=0
my_id.deselectable=1
my_id.help="Check this to make the bullets be fired in the direction#from the center of the enemy to the emitter."

my_id=instance_create(412,186,button)
my_id.my_string="with editor create_piece()"
my_id.title="Add"
my_id.help="Adds a new emitter."


my_id=instance_create(298,278,checkbutton)
my_id.my_string="beinherit[edit_enemy.current]"
my_id.title="Inherit Full Angle"
my_id.value=1
my_id.select=1
my_id.help="Check this to orient emitter's fire to enemy's angle."

my_id=instance_create(70,315,meter)
my_id.my_string="bswayadd[edit_enemy.current]"
my_id.scale=10
my_id.title="Sway Amount"
my_id.help="Sets the angle span of the swaying."

my_id=instance_create(184,309,checkbutton)
my_id.my_string="bsway[edit_enemy.current]"
my_id.title="Sway"
my_id.value=1
my_id.select=0
my_id.deselectable=1
my_id.help="Check this to make the emitter's shoot direction sway instead of rotate."

my_id=instance_create(298,309,checkbutton)
my_id.my_string="bmirror[edit_enemy.current]"
my_id.title="Mirror"
my_id.value=0
my_id.select=1
my_id.deselectable=0
my_id.help="Check this to make the emitter appear mirrored on both sides of the enemy."
my_id=instance_create(412,309,checkbutton)
my_id.my_string="bmirror[edit_enemy.current]"
my_id.title="Right"
my_id.value=1
my_id.select=0
my_id.deselectable=0
my_id.help="Check this to make the emitter appear only on the right side of the enemy."
my_id=instance_create(482,309,checkbutton)
my_id.my_string="bmirror[edit_enemy.current]"
my_id.title="Left"
my_id.value=2
my_id.select=0
my_id.deselectable=0
my_id.help="Check this to make the emitter appear only on the left side of the enemy."

my_id=instance_create(477,186,selectbutton)
my_id.help="Switches to the previous emitter."
my_id=instance_create(493,186,numberdisplay)
my_id.title="Emitter"
my_id.help="Current emitter."
my_id=instance_create(521,186,selectbutton)
my_id.index=2
my_id.help="Switches to the next emitter."



/*my_id=instance_create(70,315,meter)
my_id.my_string="bprecision[edit_enemy.current]"
my_id.scale=0.5
my_id.title="Precision"
my_id=instance_create(184,315,meter)
my_id.my_string="bbullets[edit_enemy.current]"
my_id.scale=0.1
my_id.title="Bullets"
my_id.add=10
my_id=instance_create(298,315,meter)
my_id.my_string="bspread[edit_enemy.current]"
my_id.scale=1.8
my_id.title="Spread"

my_id=instance_create(412,273,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Normal"
my_id.value=0
my_id.select=1
my_id.deselectable=0

my_id=instance_create(412,290,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Target"
my_id.value=1
my_id.select=0
my_id.deselectable=0

my_id=instance_create(412,307,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Laser"
my_id.value=2
my_id.select=0
my_id.deselectable=0

my_id=instance_create(482,273,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Missile"
my_id.value=3
my_id.select=0
my_id.deselectable=0

my_id=instance_create(482,290,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Flame"
my_id.value=4
my_id.select=0
my_id.deselectable=0

my_id=instance_create(482,307,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Bomb"
my_id.value=5
my_id.select=0
my_id.deselectable=0*/

/*
my_id=instance_create(412,186,button)
my_id.my_string="with editor create_piece()"
my_id.title="Add"

my_id=instance_create(412,216,button)
my_id.my_string="with editor delete_beam()"
my_id.title="Delete"

my_id=instance_create(477,186,selectbutton)
my_id=instance_create(493,186,numberdisplay)
my_id.title="Emitter"
my_id=instance_create(521,186,selectbutton)
my_id.index=2

my_id=instance_create(412,247,button)
my_id.my_string="if edit_enemy.current>-1 {i=0 repeat edit_enemy.beams {edit_enemy.bangle[i]=edit_enemy.bstartangle[i] edit_enemy.bposition[i]=edit_enemy.bsequence[i] edit_enemy.bspeed[i]=edit_enemy.bstartspeed[i]}}"
my_id.title="Begin"*/
