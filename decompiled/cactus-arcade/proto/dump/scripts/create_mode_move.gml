if editor.previous<4 or editor.previous>4 edit_enemy.current=edit_enemy.waypoints-1

my_id=instance_create(70,195,meter)
my_id.my_string="get_x[edit_enemy.current]"
my_id.scale=3.2
my_id.title="X-Position"
my_id.help="Sets the x-position of the current waypoint."
my_id=instance_create(184,195,meter)
my_id.my_string="get_y[edit_enemy.current]"
my_id.scale=2.4
my_id.title="Y-Position"
my_id.help="Sets the y-position of the current waypoint."
my_id=instance_create(298,195,meter)
my_id.my_string="energie"
my_id.scale=10
my_id.title="Enemy Energy"
my_id.help="Sets the number of hits the enemy can take."
my_id.check=1


my_id=instance_create(477,216,button)
my_id.my_string="edit_enemy.enemyangle=0 edit_enemy.x=160 edit_enemy.y=120 edit_enemy.speed=0"
my_id.title="Begin"
my_id.help="Resets the rotation to zero, and the enemy's position."

my_id=instance_create(70,255,checkbutton)
my_id.my_string="movement"
my_id.title="Use Waypoints"
my_id.value=0
my_id.select=1
my_id.deselectable=0
my_id.help="Check this to make the enemy move towards the waypoints."
my_id=instance_create(184,255,checkbutton)
my_id.my_string="movement"
my_id.title="Random Waypoints"
my_id.value=1
my_id.select=0
my_id.deselectable=0
my_id.help="Check this to make the enemy move towards random waypoints."
my_id=instance_create(298,255,checkbutton)
my_id.my_string="movement"
my_id.title="Keep Centered"
my_id.value=2
my_id.select=0
my_id.deselectable=0
my_id.help="Check this to make the enemy move towards random waypoints."



my_id=instance_create(70,225,meter)
my_id.my_string="maxspeed"
my_id.scale=0.02
my_id.title="Max Speed"
my_id.help="Sets the maximum speed of the enemy"
my_id=instance_create(184,225,meter)
my_id.my_string="speedadd"
my_id.scale=0.01
my_id.title="Turn Speed"
my_id.help="Sets the speed at which the enemy turns towards the next waypoint."
my_id=instance_create(298,225,meter)
my_id.my_string="enemyanglespeed"
my_id.scale=0.25
my_id.title="Rotate Speed"
my_id.help="Sets the whole enemy to rotate at the current speed."

my_id=instance_create(412,216,button)
my_id.my_string="with editor delete_waypoint()"
my_id.title="Delete"
my_id.help="Delete the current waypoint."

my_id=instance_create(412,186,button)
my_id.my_string="with editor create_piece()"
my_id.title="Add"
my_id.help="Adds a new waypoint."

my_id=instance_create(477,186,selectbutton)
my_id.help="Switch to the previous waypoint."
my_id=instance_create(493,186,numberdisplay)
my_id.title="Waypoint"
my_id.help="Current waypoint."
my_id=instance_create(521,186,selectbutton)
my_id.index=2
my_id.help="Switch to the next waypoint."


