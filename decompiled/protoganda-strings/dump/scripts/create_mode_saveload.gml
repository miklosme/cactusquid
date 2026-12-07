if editor.previous<4 or editor.previous>4 edit_enemy.current=edit_enemy.waypoints-1

my_id=instance_create(70,186,textfield)
my_id.my_string="name"
my_id.title="Enemy Name:"
my_id.help="Enter the enemy's name here.#Will also be used for filename when enemy is saved/loaded"
my_id=instance_create(70,216,textfield)
my_id.my_string="author"
my_id.title="Author Name:"
my_id.help="Enter your own name here."

my_id=instance_create(472,246,button)
my_id.my_string="if file_exists(edit_enemy.name) file_delete(edit_enemy.name)"
my_id.title="Delete"
my_id.help="Delete the file with the currently entered filename."

my_id=instance_create(472,186,button)
my_id.my_string="with edit_enemy save_enemy()"
my_id.title="Save"
my_id.help="Saves the enemy in a file with same name as the enemy."

my_id=instance_create(472,216,button)
my_id.my_string="with edit_enemy load_enemy()"
my_id.title="Load"
my_id.help="Loads an enemy file with currently entered name if it exists."




