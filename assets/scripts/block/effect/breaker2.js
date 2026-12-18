/** Multi-wall version of the original breaker. */
const timerBreak = 180; // frames between walls
const maxWalls = 5;

const breaker2 = extend(Block, "breaker2", {
    drawPlace(x, y, rotation, valid){
        this.super$drawPlace(x, y, rotation, valid);

        x *= Vars.tilesize;
        y *= Vars.tilesize;
        x += this.offset;
        y += this.offset;

        // Show the whole row of tiles this breaker can clear.
        for(var i = 1; i <= maxWalls; i++){
            var rect = Tmp.r1;
            rect.setCentered(x, y, Vars.tilesize);
            rect.x += Geometry.d4x[rotation] * Vars.tilesize * i;
            rect.y += Geometry.d4y[rotation] * Vars.tilesize * i;
            Drawf.dashRect(valid ? Pal.accent : Pal.remove, rect);
        }
    }
});

breaker2.size = 1;
breaker2.category = Category.effect;
const lib = require("blib");
const items = require("game/items");
breaker2.requirements = ItemStack.with(
    items.lightninAlloy, 40 + (lib.hardMod ? 20 : 0)
);
breaker2.buildVisibility = BuildVisibility.shown;
breaker2.alwaysUnlocked = true;
breaker2.rotate = true;
breaker2.drawArrow = false;
breaker2.update = true;
breaker2.solid = true;
breaker2.destructible = true;
breaker2.rebuildable = false;
// Reuse the original breaker's texture.
breaker2.region = Core.atlas.find("breaker2");

breaker2.buildType = prov(() => {
    var timer = 0;
    var broken = 0;

    return extend(Building, {
        updateTile(){
            if(broken >= maxWalls){
                this.kill();
                return;
            }

            var distance = broken + 1;
            var tile = Vars.world.tile(
                this.tileX() + Geometry.d4x[this.rotation] * distance,
                this.tileY() + Geometry.d4y[this.rotation] * distance
            );

            if(tile != null && tile.block() != null && tile.build == null &&
                tile.block().solid && !tile.block().breakable && tile.block().size <= 1){
                timer += Time.delta;
                if(timer >= timerBreak){
                    Call.removeTile(tile);
                    broken++;
                    timer = 0;
                    if(broken >= maxWalls) this.kill();
                }
            }
        },

        draw(){
            this.super$draw();
            var remaining = Math.max(0, maxWalls - broken);
            var seconds = Math.ceil((timerBreak - timer) / 60);
            Fonts.def.draw(remaining + "x |" + seconds + "|", this.x, this.y,
                Color.red, 0.35, true, Align.center);
        }
    });
});
