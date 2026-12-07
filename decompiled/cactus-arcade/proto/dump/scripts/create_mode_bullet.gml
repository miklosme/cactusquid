if editor.previous<2 or editor.previous>3 edit_enemy.current=edit_enemy.beams-1

my_id=instance_create(70,195,meter)
my_id.my_string="bxpos[edit_enemy.current]"
my_id.scale=1
my_id.title="X-Position"
my_id.help="Sets the x-position of the emitter."
my_id=instance_create(184,195,meter)
my_id.my_string="bypos[edit_enemy.current]"
my_id.scale=1
my_id.add=-50
my_id.title="Y-Position"
my_id.help="Sets the y-position of the emitter."


my_id=instance_create(70,225,meter)
my_id.my_string="bstartangle[edit_enemy.current]"
my_id.scale=3.6
my_id.title="Start Angle"
my_id.my_string2="bangle[edit_enemy.current]"
my_id.help="Sets the start angle of the emitter.#0 means straight down."
my_id=instance_create(184,225,meter)
my_id.my_string="bdiradd[edit_enemy.current]"
my_id.scale=3.6
my_id.add=-50
my_id.title="Angle Add"
my_id.help="Sets the degrees added between each shot."

my_id=instance_create(298,185,checkbutton)
my_id.my_string="bvisible[edit_enemy.current]"
my_id.title="Visible"
my_id.value=1
my_id.select=1
my_id.help="Toggles visibillity of the emitter"

my_id=instance_create(298,202,checkbutton)
my_id.my_string="bcontinue[edit_enemy.current]"
my_id.title="Continual"
my_id.value=1
my_id.select=0
my_id.help="Angle gets added even while emitter isn't firing."

my_id=instance_create(298,219,checkbutton)
my_id.my_string="breset[edit_enemy.current]"
my_id.title="Reset"
my_id.value=1
my_id.select=1
my_id.help="Resets the shot angle to the start angle once sequence is over."


my_id=instance_create(70,255,meter)
my_id.my_string="bsequence[edit_enemy.current]"
my_id.scale=10
my_id.title="Sequence Size"
my_id.help="Sets the length of a shot sequence.#This works like a countdown that resets when it reaches zero."
my_id=instance_create(184,255,meter)
my_id.my_string="bthreshold[edit_enemy.current]"
my_id.scale=10
my_id.title="Threshold"
my_id.help="When the countdown reaches below this value#the shot(s) will be fired."
my_id=instance_create(298,255,meter)
my_id.my_string="bpause[edit_enemy.current]"
my_id.scale=1
my_id.title="Shot Pause"
my_id.help="Sets the pause between each shot."
my_id=instance_create(412,255,meter)
my_id.my_string="bhue[edit_enemy.current]"
my_id.scale=2.55
my_id.title="Bullet Color"
my_id.help="Sets the colour of the bullets."


my_id=instance_create(70,285,meter)
my_id.my_string="bstartspeed[edit_enemy.current]"
my_id.scale=0.04
my_id.title="Bullet Speed"
my_id.secondary=1
my_id.add=15
my_id.my_string2="bspeed[edit_enemy.current]"
my_id.help="Sets the speed of the bullet."
my_id=instance_create(184,285,meter)
my_id.my_string="bspeedadd[edit_enemy.current]"
my_id.scale=0.005
my_id.title="Speed Add"
my_id.help="Makes each subsequent faster than the last by specified amount."
my_id=instance_create(298,285,meter)
my_id.my_string="bsize[edit_enemy.current]"
my_id.scale=0.01
my_id.title="Bullet Size"
my_id.help="Sets the target size for target shots."

my_id=instance_create(70,315,meter)
my_id.my_string="bprecision[edit_enemy.current]"
my_id.scale=0.5
my_id.title="Precision"
my_id.help="Sets the precision when a shot is fired. The higher the value,#the less precise the shot will be."
my_id=instance_create(184,315,meter)
my_id.my_string="bbullets[edit_enemy.current]"
my_id.scale=0.1
my_id.title="Bullets"
my_id.help="Sets the number of bullets fired each shot."
my_id.add=10
my_id=instance_create(298,315,meter)
my_id.my_string="bspread[edit_enemy.current]"
my_id.scale=1.8
my_id.title="Spread"
my_id.help="Sets angle span between the bullets if you have more than one."

my_id=instance_create(412,273,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Normal"
my_id.value=0
my_id.select=1
my_id.deselectable=0
my_id.help="A normal normal round bullet will be fired."

my_id=instance_create(412,290,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Target"
my_id.value=1
my_id.select=0
my_id.deselectable=0
my_id.help="A bullet that charges up and shoots towards the player will be fired."

my_id=instance_create(412,307,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Laser"
my_id.value=2
my_id.select=0
my_id.deselectable=0
my_id.help="A laser will be fired."

my_id=instance_create(482,273,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Missile"
my_id.value=3
my_id.select=0
my_id.deselectable=0
my_id.help="A homing missile will be fired."

my_id=instance_create(482,290,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Flame"
my_id.value=4
my_id.select=0
my_id.deselectable=0
my_id.help="A flamethrower will be fired."

my_id=instance_create(482,307,checkbutton)
my_id.my_string="btype[edit_enemy.current]"
my_id.title="Bomb"
my_id.value=5
my_id.select=0
my_id.deselectable=0
my_id.help="A bomb will be fired."

my_id=instance_create(412,186,button)
my_id.my_string="with editor create_piece()"
my_id.title="Add"
my_id.help="Adds a new emitter."

my_id=instance_create(412,216,button)
my_id.my_string="with editor delete_beam()"
my_id.title="Delete"
my_id.help="Deletes the current emitter."

my_id=instance_create(477,186,selectbutton)
my_id.help="Switch to previous emitter."
my_id=instance_create(493,186,numberdisplay)
my_id.title="Emitter"
my_id.help="Current emitter."
my_id=instance_create(521,186,selectbutton)
my_id.index=2
my_id.help="Switch to next emitter."

my_id=instance_create(477,216,button)
my_id.my_string="if edit_enemy.current>-1 {i=0 repeat edit_enemy.beams {edit_enemy.bangle[i]=edit_enemy.bstartangle[i] edit_enemy.bposition[i]=edit_enemy.bsequence[i] edit_enemy.bspeed[i]=edit_enemy.bstartspeed[i]}}"
my_id.title="Begin"
my_id.help="Resets sequences and angles to start values."
