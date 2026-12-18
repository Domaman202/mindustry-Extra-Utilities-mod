/** Mega breaker: clears up to fifteen consecutive eligible walls. */
const timerBreak = 120;
const maxWalls = 15;

const breaker4 = extend(Block, "breaker4", {
    drawPlace(x, y, rotation, valid){
        this.super$drawPlace(x, y, rotation, valid);
        x = x * Vars.tilesize + this.offset;
        y = y * Vars.tilesize + this.offset;
        for(var i = 1; i <= maxWalls; i++){
            var rect = Tmp.r1;
            rect.setCentered(x, y, Vars.tilesize);
            rect.x += Geometry.d4x[rotation] * Vars.tilesize * i;
            rect.y += Geometry.d4y[rotation] * Vars.tilesize * i;
            Drawf.dashRect(valid ? Pal.accent : Pal.remove, rect);
        }
    }
});

breaker4.size = 1;
breaker4.category = Category.effect;
const lib = require("blib");
const items = require("game/items");
breaker4.requirements = ItemStack.with(
    items.lightninAlloy, 100 + (lib.hardMod ? 50 : 0),
    Items.surgeAlloy, 60
);
breaker4.buildVisibility = BuildVisibility.shown;
breaker4.alwaysUnlocked = true;
breaker4.rotate = true;
breaker4.drawArrow = false;
breaker4.update = true;
breaker4.solid = true;
breaker4.destructible = true;
breaker4.rebuildable = false;
breaker4.region = Core.atlas.find("breaker4");

breaker4.buildType = prov(() => {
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
