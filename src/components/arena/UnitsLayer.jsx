import { SPRITE_SHEETS, TILE_SIZE, TYPE_LABEL_BY_SPRITE_INDEX } from "./constants";
import Character from "../characters/Character";

export default function UnitsLayer({ units, highlightMap }) {
  return (
    <>
      {units.map((pos) => {
        const sprite = SPRITE_SHEETS[pos.spriteIndex] ?? SPRITE_SHEETS[0];
        const footprintW = Math.max(1, Math.floor(sprite.footprintW || pos.footprintW || 1));
        const footprintH = Math.max(1, Math.floor(sprite.footprintH || pos.footprintH || 1));
        const renderW = TILE_SIZE * footprintW;
        const renderH = TILE_SIZE * footprintH;
        return (
          <Character
            key={pos.id}
            src={sprite.src}
            x={pos.x}
            y={pos.y}
            tileSize={TILE_SIZE}
            centerOffsetX={footprintW / 2}
            centerOffsetY={footprintH / 2}
            direction={pos.direction}
            cycleSeconds={1.2}
            frames={sprite.frames}
            frameW={renderW}
            frameH={renderH}
            moveMs={pos.moveMs}
            opacity={Number.isFinite(pos.opacity) ? pos.opacity : 1}
            fadeMs={Number.isFinite(pos.fadeMs) ? pos.fadeMs : 0}
            team={pos.team}
            hp={pos.hp}
            maxHp={pos.maxHp}
            typeLabel={TYPE_LABEL_BY_SPRITE_INDEX[pos.spriteIndex]}
            unitId={pos.unitName}
            highlight={highlightMap[pos.unitName] || null}
          />
        );
      })}
    </>
  );
}
