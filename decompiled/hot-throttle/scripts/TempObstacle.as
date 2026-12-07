package
{
   import com.greensock.*;
   import org.flixel.*;
   
   public class TempObstacle extends Obstacle
   {
      
      public var vomiting:Boolean = false;
      
      public var spawnTimer:Number = 0;
      
      private var ImgBottle:Class = TempObstacle_ImgBottle;
      
      public var pgen:ParticleGenerator = null;
      
      public var lifeTime:Number = 0;
      
      public var spawnSplats:Boolean = false;
      
      private var ImgInventory:Class = TempObstacle_ImgInventory;
      
      private var ImgVomitPuddle:Class = TempObstacle_ImgVomitPuddle;
      
      public function TempObstacle(param1:int, param2:int, param3:ParticleGenerator)
      {
         super(param1,param2);
         obstacleType = 3;
         this.pgen = param3;
         loadGraphic(this.ImgInventory,false,false,13,12);
         addAnimation("puke",[0,1,2,3],15,false);
         addAnimation("unpuke",[3,2,1,0],15,false);
         addAnimation("bottle",[0,1,2,3],16,true);
         exists = false;
      }
      
      public function createVomitPuddle(param1:int, param2:int, param3:uint = 4294967295, param4:Number = 10) : void
      {
         this.createItem(param1,param2,4);
         loadGraphic(this.ImgVomitPuddle,true,true,44,32);
         obstacleType = 8;
         this.vomiting = true;
         angle = 0;
         velocity.x = velocity.y = acceleration.x = acceleration.y = 0;
         play("puke");
         color = param3;
         this.lifeTime = param4 + 5;
         TweenLite.delayedCall(param4,this.unVomit);
      }
      
      override public function update() : void
      {
         super.update();
         if(this.vomiting)
         {
            yHeight = 0;
         }
         this.lifeTime -= FlxG.elapsed;
         this.spawnTimer -= FlxG.elapsed;
         if(this.spawnSplats)
         {
            if(this.lifeTime <= 0)
            {
               this.beerDie();
            }
         }
         if(this.lifeTime < 0)
         {
            exists = false;
         }
         if(this.spawnTimer < 0)
         {
            this.spawnTimer = 0;
         }
      }
      
      public function createBeer(param1:int, param2:int, param3:Number, param4:Number) : TempObstacle
      {
         this.createItem(param1,param2,2);
         setVelocity(param3,param4);
         this.lifeTime = 0.7;
         this.spawnSplats = true;
         angularVelocity = 440;
         if(velocity.x < 0)
         {
            angularVelocity *= -1;
         }
         return undefined;
      }
      
      public function knifeDie(param1:Number = 0, param2:Number = 0) : void
      {
         this.pgen.generate(3,ParticlePattern.SPLAT,x,y,param1,param2,0,0,4294901760);
         exists = false;
      }
      
      override public function hitObject(param1:FlxObject) : void
      {
      }
      
      public function createBottle(param1:int, param2:int) : void
      {
         this.createItem(param1,param2,1);
         loadGraphic(this.ImgBottle,true,true,11,12);
         play("bottle");
         velocity.x = 360;
         velocity.y = -80;
         acceleration.y = 300;
         this.spawnSplats = true;
         this.lifeTime = 0.62;
      }
      
      public function unVomit() : void
      {
         play("unpuke");
         TweenLite.delayedCall(0.4,kill);
      }
      
      override public function runnerCollide(param1:Runner = null) : void
      {
         if(this.spawnTimer <= 0 && (obstacleType != 4 && obstacleType != 8))
         {
            if(this.spawnSplats == true)
            {
               this.beerDie(param1.velocity.x,param1.velocity.y);
               FlxG.play(Assets.SndBeerExplode);
            }
            else if(frame == 2)
            {
               this.beerDie(param1.velocity.x,param1.velocity.y);
               FlxG.play(Assets.SndBeerExplode);
            }
            else if(frame == 4)
            {
               this.knifeDie(param1.velocity.x,param1.velocity.y);
               FlxG.play(Assets.SndBeerExplode);
            }
         }
      }
      
      public function createItem(param1:int, param2:int, param3:int) : TempObstacle
      {
         if(param3 > 0)
         {
            loadGraphic(this.ImgInventory,false,false,13,12);
            this.spawnSplats = false;
            this.lifeTime = 10;
            angularVelocity = 0;
            exists = true;
            alpha = 1;
            x = param1;
            y = param2;
            frame = param3;
            this.spawnTimer = 0.12;
            velocity.x = velocity.y = 0;
            obstacleType = 3;
            color = 4294967295;
            this.vomiting = false;
         }
         return this;
      }
      
      public function beerDie(param1:Number = 0, param2:Number = 0) : void
      {
         this.pgen.generate(3,ParticlePattern.SPLAT,x,y,param1,param2,0,0,4288602112);
         exists = false;
      }
      
      override public function obstacleCollide(param1:Obstacle) : void
      {
         exists = false;
      }
   }
}

