// object enemy (index 10)
// sprite: -1
// mask: -1
// parent: hitable
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if instance_exists(player) {court.kills+=1 court.combotime=150 court.combo+=1 court.realscore+=100 my_id=instance_create(x,y,combothing) my_id.number=court.combo}
if instance_exists(powerup) exit
if round(random(10+(court.level*0.1)))=2 and global.preload=0 {global.preload=8 if round(random(3))=2 instance_create(x,y,weaponup) else instance_create(x,y,powerup)}
if global.preload>0 global.preload-=1
// --- end code ---
