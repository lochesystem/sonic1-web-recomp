import{newPlayer,stepTerrainPlayer,SECTION_END,updateCamera}from'./player.js?v=0.7.0';
import{newRingSession,stepRings}from'./rings.js?v=0.7.0';
import{newObjects,withBridges,stepBridges,alignBridge,stepEnemies,hitEnemies,stepDamageMotion,stepLostRings}from'./objects.js?v=0.7.0';
export function newGame(bytes,terrain){const objects=newObjects(bytes,SECTION_END);return {player:newPlayer(),session:newRingSession(bytes,SECTION_END),objects,world:withBridges(terrain,objects)};}
export function stepGame(game,input,terrain,bytes,rom){const {player:p,session,objects,world}=game;if(p.invulnerable>0&&!p.hurt&&!p.dead)p.invulnerable--;
 stepBridges(bytes,objects,p);stepEnemies(objects,p,terrain);
 if(stepDamageMotion(p,world))updateCamera(p,world);else stepTerrainPlayer(p,input,world,rom);
 alignBridge(objects,p);
 if(p.fell||p.restart){const reset=newGame(bytes,terrain);reset.objects.event='Sonic voltou ao início. Anéis e inimigos foram restaurados.';reset.objects.eventTicks=120;return reset;}
 if(!p.dead){stepRings(session,p);hitEnemies(bytes,objects,session,p);}
 stepLostRings(objects,session,p,terrain);return game;
}
