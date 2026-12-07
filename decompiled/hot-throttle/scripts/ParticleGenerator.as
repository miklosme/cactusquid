package
{
   import org.flixel.*;
   
   public class ParticleGenerator
   {
      
      private var ImgSmoke:Class = ParticleGenerator_ImgSmoke;
      
      private var ImgPuff:Class = ParticleGenerator_ImgPuff;
      
      private var ImgBlood:Class = ParticleGenerator_ImgBlood;
      
      private var ImgBigSmoke:Class = ParticleGenerator_ImgBigSmoke;
      
      public var bigSmokeAnimationIndex:uint = 0;
      
      public var currentParticle:int;
      
      public var maxParticles:int;
      
      public var bloodAnimationIndex:uint = 0;
      
      public var poofAnimationIndex:uint = 0;
      
      public var particles:FlxGroup;
      
      public var splatAnimationIndex:uint = 0;
      
      public var game:PlayState;
      
      public var smokeAnimationIndex:uint = 0;
      
      private var ImgSplat:Class = ParticleGenerator_ImgSplat;
      
      public function ParticleGenerator(param1:PlayState, param2:int)
      {
         super();
         this.game = param1;
         this.particles = new FlxGroup();
         this.particles.solid = false;
         this.maxParticles = param2;
         this.currentParticle = 0;
      }
      
      public function update() : void
      {
      }
      
      private function particleHitBlock(param1:FlxSprite, param2:FlxTileblock) : void
      {
         param1.hurt(8);
      }
      
      public function init() : void
      {
         var _loc2_:Particle = null;
         var _loc1_:int = 0;
         while(_loc1_ < this.maxParticles)
         {
            _loc2_ = new Particle();
            _loc2_.loadGraphic(this.ImgBlood,true,false,32);
            _loc2_.solid = false;
            _loc2_.width = _loc2_.height = 16;
            _loc2_.addAnimation("idle",[3]);
            this.bloodAnimationIndex = _loc2_.addAnimation("blood",[0,1,2,3],8 + FlxU.random() * 8,false);
            this.poofAnimationIndex = _loc2_.addAnimation("poof",[0,1,2,3,4,5,6,7,8],8 + FlxU.random() * 18,false);
            this.smokeAnimationIndex = _loc2_.addAnimation("smoke",[0,1,2,3,4,5],18,false);
            this.bigSmokeAnimationIndex = _loc2_.addAnimation("bigsmoke",[0,1,2,3,4,5,6,7],18,false);
            this.splatAnimationIndex = _loc2_.addAnimation("splat",[0,1,2,3,4,5,6,7],10,false);
            this.particles.add(this.game.lyrGround.add(_loc2_));
            _loc1_++;
         }
      }
      
      public function generate(param1:int, param2:ParticlePattern, param3:Number, param4:Number, param5:Number = 0, param6:Number = 0, param7:Number = 0, param8:Number = 0, param9:uint = 4294967295, param10:Boolean = false) : void
      {
         var _loc11_:Particle = null;
         var _loc12_:int = 0;
         while(_loc12_ < param1)
         {
            _loc11_ = this.particles.getFirstAvail() as Particle;
            _loc11_.reset(param3,param4);
            _loc11_.velocity.x = _loc11_.velocity.y = _loc11_.drag.x = 0;
            _loc11_.exists = true;
            _loc11_.color = 4294967295;
            _loc11_.alpha = 1;
            if(param2 == ParticlePattern.BASIC_BLOOD)
            {
               _loc11_.type = ParticleType.BLOOD;
               _loc11_.loadGraphic(this.ImgBlood,true,false,32);
               _loc11_.width = _loc11_.height = 16;
               _loc11_.setAnimationFramerate(bloodAnimationIndexIndex,8 + FlxU.random() * 18);
               _loc11_.x += -2 + FlxU.randomInt(4);
               _loc11_.y += -2 + FlxU.randomInt(4);
               _loc11_.velocity.x = -120 + FlxU.random() * 240;
               _loc11_.velocity.y = 30 - FlxU.random() * 160;
               _loc11_.drag.x = 15;
               _loc11_.acceleration.y = 420;
               _loc11_.blend = "normal";
               _loc11_.play("idle");
               _loc11_.currentAnimation = "blood";
               _loc11_.alpha = 1;
               _loc11_.alphaVel = -0.9;
            }
            else if(param2 == ParticlePattern.BASIC_POOF)
            {
               _loc11_.type = ParticleType.POOF;
               _loc11_.loadGraphic(this.ImgPuff,true,false,32);
               _loc11_.setAnimationFramerate(this.poofAnimationIndex,8 + FlxU.random() * 18);
               _loc11_.x += -6 + FlxU.randomInt(12);
               _loc11_.y += -6 + FlxU.randomInt(12);
               _loc11_.velocity.x = -100 + FlxU.random() * 200;
               _loc11_.velocity.y = -100 + FlxU.random() * 200;
               _loc11_.acceleration.y = -100;
               _loc11_.maxVelocity.y = 400;
               _loc11_.angularVelocity = -150 + FlxU.random() * 300;
               _loc11_.alphaVel = -0.8 - FlxU.random() * 0.7;
               _loc11_.play("idle");
               _loc11_.currentAnimation = "poof";
               _loc11_.drag.x = 5;
            }
            else if(param2 == ParticlePattern.RUN_SMOKE)
            {
               _loc11_.type = ParticleType.SMOKE;
               _loc11_.loadGraphic(this.ImgSmoke,true,false,16,16);
               _loc11_.setAnimationFramerate(this.smokeAnimationIndex,13 + FlxU.random() * 5);
               _loc11_.deadOnFinished = true;
               _loc11_.play("idle");
               _loc11_.currentAnimation = "smoke";
               _loc11_.drag.x = 5;
               _loc11_.finished = false;
            }
            else if(param2 == ParticlePattern.BIG_SMOKE)
            {
               _loc11_.type = ParticleType.BIGSMOKE;
               _loc11_.loadGraphic(this.ImgBigSmoke,true,false,24,25);
               _loc11_.setAnimationFramerate(this.smokeAnimationIndex,13 + FlxU.random() * 5);
               _loc11_.deadOnFinished = true;
               _loc11_.play("idle");
               _loc11_.currentAnimation = "bigsmoke";
               _loc11_.drag.x = 5;
               _loc11_.finished = false;
            }
            else if(param2 == ParticlePattern.SPLAT)
            {
               _loc11_.type = ParticleType.SLAT;
               _loc11_.loadGraphic(this.ImgSplat,true,false,26,24);
               _loc11_.x -= 13;
               _loc11_.y -= 12;
               _loc11_.velocity.x = param5 - 200 + FlxU.random() * 400;
               _loc11_.velocity.y = param6 - 200 + FlxU.random() * 400;
               _loc11_.setAnimationFramerate(this.smokeAnimationIndex,13 + FlxU.random() * 5);
               _loc11_.deadOnFinished = true;
               _loc11_.play("idle");
               _loc11_.currentAnimation = "splat";
               _loc11_.color = param9;
               _loc11_.drag.x = 5;
               _loc11_.finished = false;
            }
            ++this.currentParticle;
            if(this.currentParticle >= this.maxParticles)
            {
               this.currentParticle = 0;
            }
            _loc12_++;
         }
      }
   }
}

