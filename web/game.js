import{newSpecial}from'./special.js?v=0.15.0';
import{newGhzGame,newAct1Game,newAct2Game,newAct3Game,stepAct1Game}from'./ghz.js?v=0.15.0';
import{newPlayer,stepTerrainPlayer,SECTION_END,updateCamera}from'./player.js?v=0.15.0';
import{stepAnimation}from'./animation.js?v=0.15.0';
import{newRingSession,stepRings}from'./rings.js?v=0.15.0';
import{newObjects,withBridges,stepBridges,alignBridge,stepEnemies,hitEnemies,stepDamageMotion,stepLostRings}from'./objects.js?v=0.15.0';
export const PRACTICE_SCENES=Object.freeze({
 'loop-right':{x:5390,y:684,inertia:1536,facing:1},
 'loop-left':{x:5660,y:684,inertia:-1536,facing:-1},
 'loop-slow':{x:1416674/256,y:168896/256,inertia:1011,vx:837,vy:-561,facing:1,angle:232},
 'loop-roll':{x:5390,y:689,inertia:2048,facing:1,rolling:true,radius:14,widthRadius:7,pose:'roll'},
});
export function newGame(bytes,terrain,scene='opening'){
 if(/^special[1-6]$/.test(scene)){const id=Number(scene.at(-1))-1,g=newGhzGame(bytes,terrain,1);g.scene=scene;g.specialPractice=true;g.specialCursor=(id+1)%6;g.phase='special';g.ss=newSpecial(bytes,id);return g;}
 if(scene==='act3')return newAct3Game(bytes,terrain);
 if(scene==='act2')return newAct2Game(bytes,terrain);
 if(scene==='act1')return newAct1Game(bytes,terrain);
 const practice=PRACTICE_SCENES[scene],objects=newObjects(bytes,SECTION_END),player=newPlayer();
 if(practice){
  objects.bridges=[];objects.stumps=[];objects.enemies=[];
  Object.assign(player,{pose:'walk'},practice,{x:practice.x*256,y:practice.y*256,vx:practice.vx??practice.inertia,sectionStart:5120,sectionEnd:5888,cameraX:practice.x-160,cameraY:practice.y-136});
 }
 return {player,scene:practice?scene:'opening',session:practice?{...newRingSession(bytes,0),rings:[]}:newRingSession(bytes,SECTION_END),objects,world:withBridges(terrain,objects)};
}
export function stepGame(game,input,terrain,bytes,rom){if(game.isFullAct)return stepAct1Game(game,input,terrain,bytes,rom);const {player:p,session,objects,world}=game;if(p.invulnerable>0&&!p.hurt&&!p.dead)p.invulnerable--;
 stepBridges(bytes,objects,p);stepEnemies(objects,p,terrain);
 if(stepDamageMotion(p,world)){updateCamera(p,world);stepAnimation(p,rom);}else stepTerrainPlayer(p,input,world,rom);
 alignBridge(objects,p);
 if(p.fell||p.restart){const reset=newGame(bytes,terrain,game.scene);reset.objects.event='Sonic voltou ao início. Anéis e inimigos foram restaurados.';reset.objects.eventTicks=120;return reset;}
 if(!p.dead){stepRings(session,p);hitEnemies(bytes,objects,session,p);}
 stepLostRings(objects,session,p,terrain);return game;
}
