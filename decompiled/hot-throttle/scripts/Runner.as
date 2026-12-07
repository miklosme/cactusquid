package
{
   import org.flixel.*;
   
   public class Runner extends BEObj
   {
      
      private var SndOuch4:Class = Runner_SndOuch4;
      
      private var SndOuch2:Class = Runner_SndOuch2;
      
      private var ImgRunning3_1:Class = Runner_ImgRunning3_1;
      
      private var ImgRunning1:Class = Runner_ImgRunning1;
      
      private var imgWin:Class = Runner_imgWin;
      
      public var id:int = 0;
      
      public var lastSound:FlxSound = null;
      
      public var soundWait:Number = 0;
      
      private var ImgArrow:Class = Runner_ImgArrow;
      
      public var position:int;
      
      public var engineSounds:Array;
      
      public var nextSmokeEmit:Number = 0;
      
      public var totalTime:Number = 0;
      
      public var human:Boolean = true;
      
      private var ImgRunning2_1:Class = Runner_ImgRunning2_1;
      
      public var target_y:Number;
      
      public var target_x:Number;
      
      public var currentLapTime:Number = 0;
      
      public var move_speed:Number = 0;
      
      public var inventory:Inventory;
      
      public var currentLap:Number = 1;
      
      public var finishedRace:Boolean = false;
      
      public var target_waypoint_id:Number = 0;
      
      public var start:Boolean = false;
      
      public var racerCenter:FlxPoint;
      
      public var bestLapTime:Number = 9999;
      
      public var currentAnimationIndex:uint = 0;
      
      public var last_waypoint:WayPoint;
      
      public var raceCompletion:Number = 0;
      
      public var waypoints:Array;
      
      public var lastLapTime:Number = 0;
      
      public var didLap:Boolean = false;
      
      private var SndEn1:Class = Runner_SndEn1;
      
      private var SndEn2:Class = Runner_SndEn2;
      
      private var SndEn3:Class = Runner_SndEn3;
      
      private var SndEn4:Class = Runner_SndEn4;
      
      private var SndEn5:Class = Runner_SndEn5;
      
      private var SndEn6:Class = Runner_SndEn6;
      
      private var SndEn7:Class = Runner_SndEn7;
      
      private var SndEn8:Class = Runner_SndEn8;
      
      private var SndEn9:Class = Runner_SndEn9;
      
      public var playerArrow:FlxSprite = null;
      
      public var raceLaps:int = 4;
      
      public var waypoint_distance_threshold:Number = 59;
      
      public var playState:PlayState = null;
      
      public var maxHits:int = 10;
      
      private var ImgRunning4_1:Class = Runner_ImgRunning4_1;
      
      public var run_level:Number = 1;
      
      private var ImgHitWall:Class = Runner_ImgHitWall;
      
      public var time_until_next_level:Number = 500;
      
      public var move_angle:Number = 0;
      
      public var particleGenerator:ParticleGenerator;
      
      public var ouchSounds:Array;
      
      public var target_waypoint:WayPoint;
      
      public var hit_time:Number = 0;
      
      private var SndOuch1:Class = Runner_SndOuch1;
      
      private var SndOuch3:Class = Runner_SndOuch3;
      
      public function Runner(param1:int, param2:int, param3:Array, param4:ParticleGenerator, param5:FlxGroup = null, param6:PlayState = null)
      {
         super(param1,param2);
         loadGraphic(this.ImgRunning1,true,true,33,38);
         _restart = 0;
         solid = true;
         this.racerCenter = new FlxPoint();
         this.racerCenter.x = width / 2;
         this.racerCenter.y = 3 * height / 4;
         this.waypoints = param3;
         this.target_waypoint = param3[this.target_waypoint_id];
         this.last_waypoint = param3[param3.length - 1];
         this.target_x = this.target_waypoint.x;
         this.target_y = this.target_waypoint.y;
         this.particleGenerator = param4;
         this.position = 1;
         beType = 1;
         if(param5 != null)
         {
            this.playerArrow = new FlxSprite(x,y,this.ImgArrow);
            this.playerArrow.color = 16711680;
            this.playerArrow.origin.x = 16;
            this.playerArrow.alpha = 0;
            this.inventory = param5.add(new Inventory(this,param5));
            param5.add(this.playerArrow);
            this.playState = param6;
         }
         addAnimation("hitwall",[0,1,2,3],4);
         addAnimation("run2",[0,1,2,3,4,5,6,7],15);
         addAnimation("finished",[0,1,2,3],15);
         addAnimation("run3",[0,1,2,3,4,5],15);
         addAnimation("run4",[0,1,2,3,4,5,6,7,8],15);
         this.currentAnimationIndex = addAnimation("run",[0,1,2,3,4,5,6,7],15);
         this.waypoint_distance_threshold = 250;
         this.engineSounds = new Array();
         this.engineSounds.push(this.SndEn1);
         this.engineSounds.push(this.SndEn2);
         this.engineSounds.push(this.SndEn3);
         this.engineSounds.push(this.SndEn4);
         this.engineSounds.push(this.SndEn5);
         this.engineSounds.push(this.SndEn6);
         this.engineSounds.push(this.SndEn7);
         this.engineSounds.push(this.SndEn9);
         this.engineSounds.push(this.SndEn9);
         this.ouchSounds = new Array();
         this.ouchSounds.push(this.SndOuch1);
         this.ouchSounds.push(this.SndOuch2);
         this.ouchSounds.push(this.SndOuch3);
         this.ouchSounds.push(this.SndOuch4);
         this.move_speed = 0;
         this.currentLapTime = this.totalTime = 0;
      }
      
      public function playOuchSound() : void
      {
         if(this.lastSound != null)
         {
            if(this.lastSound.playing)
            {
               this.lastSound.destroy();
            }
            this.lastSound = FlxG.play(this.ouchSounds[FlxU.randomInt(this.ouchSounds.length - 1)]);
         }
      }
      
      public function racerCollide(param1:Runner) : void
      {
         if(FlxU.point_distance(x + this.racerCenter.x,y + this.racerCenter.y,param1.x + param1.racerCenter.x,param1.y + param1.racerCenter.y) < 23)
         {
            if(this.human)
            {
               if(this.soundWait <= 0)
               {
                  this.soundWait = 0.2;
                  FlxG.play(this.ouchSounds[FlxU.randomInt(this.ouchSounds.length - 1)]);
               }
            }
            this.motion_add(Math.atan2(y - param1.y,x - param1.x),20);
            this.hit_time = 0.1 + FlxU.random() * 0.15;
         }
      }
      
      public function updateEngineSoudn() : void
      {
         if(this.move_speed > 0)
         {
            if(this.lastSound != null)
            {
               if(this.lastSound.playing == false)
               {
                  this.lastSound = FlxG.play(this.engineSounds[FlxU.randomInt(this.engineSounds.length - 1)]);
               }
            }
            else
            {
               this.lastSound = FlxG.play(this.SndEn1);
            }
         }
         else if(this.lastSound != null && this.lastSound.playing)
         {
            this.lastSound.destroy();
         }
      }
      
      public function useItem() : void
      {
         var _loc1_:int = this.inventory.pop();
         (this.playState.tempObstacles.getFirstAvail() as TempObstacle).createItem(x + this.racerCenter.x,y + this.racerCenter.y,this.inventory.pop());
      }
      
      public function updateScore() : void
      {
         if(this.move_speed > 0 && this.position <= 8 && this.hit_time <= 0 && GameData.finishedRacers < 3)
         {
            if(this.run_level == 2)
            {
               GameData.score += 500 / this.position * FlxG.elapsed * (1 + 0.2 * GameData.headState);
            }
            if(this.run_level == 3)
            {
               GameData.score += 1500 / this.position * FlxG.elapsed * (1 + 0.2 * GameData.headState);
            }
            if(this.run_level == 4)
            {
               GameData.score += 2000 / this.position * FlxG.elapsed * (1 + 0.2 * GameData.headState);
            }
            if(this.run_level == 5)
            {
               GameData.score += 2500 / this.position * FlxG.elapsed * (1 + 0.2 * GameData.headState);
            }
         }
      }
      
      override public function hitRight(param1:FlxObject, param2:Number) : void
      {
         this.hitObject(param1);
      }
      
      override public function hitLeft(param1:FlxObject, param2:Number) : void
      {
         this.hitObject(param1);
      }
      
      public function updateInput() : void
      {
         this.updateEngineSoudn();
         if(FlxG.keys.justPressed("X"))
         {
            if(this.inventory != null)
            {
               this.inventory.useItem();
            }
         }
         if(FlxG.keys.justPressed("C"))
         {
            if(this.inventory != null)
            {
               this.inventory.swap();
            }
         }
         if(FlxG.keys.LEFT)
         {
            facing = LEFT;
            this.motion_add(Math.PI,(5 + this.run_level) * 110 * FlxG.elapsed);
         }
         if(FlxG.keys.RIGHT)
         {
            facing = RIGHT;
            this.motion_add(0,(5 + this.run_level) * 110 * FlxG.elapsed);
         }
         if(FlxG.keys.UP)
         {
            this.motion_add(3 * Math.PI / 2,(5 + this.run_level) * 110 * FlxG.elapsed);
         }
         if(FlxG.keys.DOWN)
         {
            this.motion_add(Math.PI / 2,(5 + this.run_level) * 110 * FlxG.elapsed);
         }
      }
      
      public function capSpeed() : void
      {
         if(this.move_speed > (4 + this.run_level) * 40)
         {
            this.move_speed = (4 + this.run_level) * 40;
         }
      }
      
      public function updateMovement() : void
      {
         if(this.move_speed > 0 && !FlxG.keys.UP && !FlxG.keys.DOWN && !FlxG.keys.LEFT && !FlxG.keys.RIGHT && this.human == true && this.currentLap <= this.raceLaps)
         {
            this.move_speed -= 380 * FlxG.elapsed;
         }
         else if(this.currentLap > this.raceLaps)
         {
            if(this.human)
            {
               this.move_speed -= 200 * FlxG.elapsed;
            }
            else
            {
               this.move_speed -= 600 * FlxG.elapsed;
            }
         }
         if(this.move_speed < 0)
         {
            this.move_speed = 0;
         }
         this.capSpeed();
         velocity.x = Math.cos(this.move_angle) * this.move_speed;
         velocity.y = Math.sin(this.move_angle) * this.move_speed;
      }
      
      override public function hitBottom(param1:FlxObject, param2:Number) : void
      {
         this.hitObject(param1);
      }
      
      public function motion_add(param1:Number, param2:Number) : void
      {
         velocity.x = Math.cos(this.move_angle) * this.move_speed;
         velocity.y = Math.sin(this.move_angle) * this.move_speed;
         velocity.x += Math.cos(param1) * 1.1 * param2;
         velocity.y += Math.sin(param1) * 1.1 * param2;
         this.move_angle = Math.atan2(velocity.y,velocity.x);
         this.move_speed = Math.sqrt(Math.pow(velocity.x,2) + Math.pow(velocity.y,2));
      }
      
      public function updateRunLevel() : void
      {
         this.time_until_next_level -= this.move_speed * FlxG.elapsed;
         if(this.time_until_next_level <= 0 && this.run_level < 4)
         {
            ++this.run_level;
            if(this.human)
            {
               if(FlxU.randomInt(10) > 4)
               {
                  FlxG.play(Assets.SndLevelUp);
               }
               else
               {
                  FlxG.play(Assets.SndLevelUp2);
               }
            }
            this.time_until_next_level = 500;
            this.updateRunAnimation();
            this.particleGenerator.generate(5,ParticlePattern.SPLAT,x + this.racerCenter.x,y + this.racerCenter.y,0,0,0,0,4286078551);
         }
         else if(this.time_until_next_level <= 0)
         {
            this.time_until_next_level = 100;
         }
         if(this.hit_time > 0)
         {
            this.hit_time -= FlxG.elapsed;
            if(this.hit_time <= 0)
            {
               this.updateRunAnimation();
            }
         }
         else
         {
            setAnimationFramerate(this.currentAnimationIndex,this.move_speed * 0.08);
         }
      }
      
      public function obstacleCollide(param1:Obstacle) : void
      {
         if(param1.obstacleType == 0 || param1.obstacleType == 3 || param1.obstacleType == 4)
         {
            if(param1.obstacleType == 4)
            {
               if((param1 as TempObstacle).spawnTimer > 0)
               {
                  return;
               }
            }
            if((param1.obstacleType == 3 || param1.obstacleType == 8) && param1.exists)
            {
               if((param1 as TempObstacle).spawnTimer > 0)
               {
                  return;
               }
               if(this.human == false && this.finishedRace == false && GameData.finishedRacers < 3 && this.maxHits > 0)
               {
                  GameData.score += 4000 + GameData.headState * 351;
                  --this.maxHits;
               }
               --this.run_level;
               --this.run_level;
               if(this.run_level == 0)
               {
                  this.run_level = 1;
               }
               this.move_speed = 1;
               this.run_level -= 3;
               if(this.run_level <= 0)
               {
                  this.run_level = 1;
               }
               time_until_next_level_next_level = 500;
               if(this.hit_time <= 0 && this.finishedRace == false)
               {
                  loadGraphic(this.ImgHitWall,true,true,33,38);
               }
               this.hit_time = 0.4;
               if(param1.obstacleType == 3)
               {
                  param1.exists = false;
               }
            }
            else
            {
               if(this.hit_time <= 0 && this.finishedRace == false)
               {
                  loadGraphic(this.ImgHitWall,true,true,33,38);
                  this.playOuchSound();
               }
               this.hit_time = 0.2;
            }
            this.time_until_next_level += 1.2 * this.move_speed * FlxG.elapsed;
            if(this.time_until_next_level > 500)
            {
               this.time_until_next_level = 500;
               --this.run_level;
               if(this.run_level == 0)
               {
                  this.run_level = 1;
               }
            }
            if(!this.finishedRace && this.hit_time <= 0)
            {
               play("run",true);
            }
            setAnimationFramerate(this.currentAnimationIndex,60);
         }
         else if(param1.obstacleType == 1)
         {
            if(param1.alpha > 0)
            {
               if(this.inventory != null)
               {
                  this.inventory.push();
               }
               (param1 as Pickup).pickedUp(this);
               this.particleGenerator.generate(3,ParticlePattern.SPLAT,param1.x,param1.y,0,0,0,0,4286078551);
            }
         }
      }
      
      public function hitObject(param1:FlxObject) : void
      {
         if(this.hit_time <= 0 && this.finishedRace == false)
         {
            loadGraphic(this.ImgHitWall,true,true,33,38);
            if(this.soundWait <= 0)
            {
               this.playOuchSound();
               this.soundWait = 0.3;
               if(this.human)
               {
                  FlxG.play(Assets.SndHitWall);
               }
            }
         }
         this.hit_time = 0.25;
         this.time_until_next_level += 100 * this.move_speed / 40;
         if(this.time_until_next_level > 500)
         {
            this.time_until_next_level = 500;
            --this.run_level;
            if(this.run_level == 0)
            {
               this.run_level = 1;
            }
         }
         if(!this.finishedRace && this.hit_time <= 0)
         {
            play("run",true);
         }
         setAnimationFramerate(this.currentAnimationIndex,60);
      }
      
      public function updateRunAnimation() : void
      {
         if(this.finishedRace == false)
         {
            if(this.run_level == 1)
            {
               loadGraphic(this.ImgRunning1,true,true,33,38);
            }
            if(this.run_level == 2)
            {
               loadGraphic(this.ImgRunning2_1,true,true,33,38);
            }
            if(this.run_level == 3)
            {
               loadGraphic(this.ImgRunning3_1,true,true,33,38);
            }
            if(this.run_level == 4)
            {
               loadGraphic(this.ImgRunning4_1,true,true,33,38);
            }
         }
      }
      
      override public function hitTop(param1:FlxObject, param2:Number) : void
      {
         this.hitObject(param1);
      }
      
      override public function update() : void
      {
         this.didLap = false;
         this.currentLapTime += FlxG.elapsed;
         this.totalTime += FlxG.elapsed;
         this.soundWait -= FlxG.elapsed;
         if(this.soundWait < 0)
         {
            this.soundWait = 0;
         }
         if(this.start == false)
         {
            super.update();
            return;
         }
         this.updateRunLevel();
         this.updateWayPoints();
         if(this.currentLap <= this.raceLaps)
         {
            this.updateInput();
         }
         else if(this.finishedRace == false && this.move_speed <= 0.2)
         {
            this.finishedRace = true;
            loadGraphic(this.imgWin,true,true,33,38);
            play("finished",true);
            ++GameData.finishedRacers;
         }
         this.updateMovement();
         if(this.human)
         {
            this.updateScore();
         }
         if(!this.finishedRace && this.hit_time <= 0)
         {
            play("run");
         }
         this.nextSmokeEmit -= FlxG.elapsed;
         if(this.move_speed > 80 && this.nextSmokeEmit <= 0)
         {
            if(facing == RIGHT)
            {
               this.particleGenerator.generate(1,ParticlePattern.RUN_SMOKE,x,y + 24);
            }
            if(facing == LEFT)
            {
               this.particleGenerator.generate(1,ParticlePattern.RUN_SMOKE,x + 16,y + 22);
            }
            this.nextSmokeEmit = 0.02 + FlxU.random() * 0.1;
         }
         super.update();
         if(this.playerArrow != null)
         {
            this.playerArrow.x = x;
            this.playerArrow.y = y;
            this.playerArrow.alpha = 1;
            this.playerArrow.angle = this.move_angle * 57.295;
         }
         if(this.inventory != null)
         {
            this.inventory.update();
         }
      }
      
      public function updateWayPoints() : void
      {
         if(FlxG.getDistance(x,y,this.target_x,this.target_y) < this.waypoint_distance_threshold)
         {
            this.last_waypoint = this.target_waypoint;
            ++this.target_waypoint_id;
            if(this.target_waypoint_id >= this.waypoints.length)
            {
               ++this.currentLap;
               if(this.currentLapTime > 1)
               {
                  this.lastLapTime = this.currentLapTime;
               }
               this.currentLapTime = 0;
               if(this.lastLapTime < this.bestLapTime)
               {
                  this.bestLapTime = this.lastLapTime;
               }
               this.didLap = true;
               this.target_waypoint_id = 0;
            }
            this.target_waypoint = this.waypoints[this.target_waypoint_id];
            this.target_x = this.target_waypoint.x - 24 + FlxU.random() * 48;
            this.target_y = this.target_waypoint.y - 24 + FlxU.random() * 48;
         }
         this.raceCompletion = 10000 * this.currentLap + 100 * this.target_waypoint_id - 100 * (FlxG.getDistance(x,y,this.target_x,this.target_y) / FlxG.getDistance(this.target_waypoint.x,this.target_waypoint.y,this.last_waypoint.x,this.last_waypoint.y));
      }
   }
}

