/** Long-range breaker: finds the first eligible wall up to twelve tiles ahead. */
const timerBreak = 180;
const breakRange = 12;

const breaker3 = extend(Block, "breaker3", {
    drawPlace(x, y, rotation, valid){
        this.super$drawPlace(x, y, rotation, valid);
        x = x * Vars.tilesize + this.offset;
        y = y * Vars.tilesize + this.offset;
        for(var i = 1; i <= breakRange; i++){
            var rect = Tmp.r1;
            rect.setCentered(x, y, Vars.tilesize);
            rect.x += Geometry.d4x[rotation] * Vars.tilesize * i;
            rect.y += Geometry.d4y[rotation] * Vars.tilesize * i;
            Drawf.dashRect(valid ? Pal.accent : Pal.remove, rect);
        }
    }
});

breaker3.size = 1;
breaker3.category = Category.effect;
const lib = require("blib");
const items = require("game/items");
breaker3.requirements = ItemStack.with(
    items.lightninAlloy, 120 + (lib.hardMod ? 60 : 0),
    Items.silicon, 160
);
breaker3.buildVisibility = BuildVisibility.shown;
breaker3.alwaysUnlocked = true;
breaker3.rotate = true;
breaker3.drawArrow = false;
breaker3.update = true;
breaker3.solid = true;
breaker3.destructible = true;
breaker3.rebuildable = false;
breaker3.region = Core.atlas.find("breaker3");

breaker3.buildType = prov(() => {
    var timer = 0;
    var target = null;

    return extend(Building, {
        updateTile(){
            if(target == null){
                for(var i = 1; i <= breakRange; i++){
                    var candidate = Vars.world.tile(
                        this.tileX() + Geometry.d4x[this.rotation] * i,
                        this.tileY() + Geometry.d4y[this.rotation] * i
                    );
                    if(candidate != null && candidate.block() != null && candidate.build == null &&
                        candidate.block().solid && !candidate.block().breakable && candidate.block().size <= 1){
                        target = candidate;
                        break;
                    }
                }
            }

            if(target != null){
                timer += Time.delta;
                if(timer >= timerBreak){
                    Call.removeTile(target);
                    target = null;
                    timer = 0;
                }
            }
        },

        draw(){
            this.super$draw();
            var seconds = Math.ceil((timerBreak - timer) / 60);
            Fonts.def.draw("RANGE " + breakRange + " |" + seconds + "|", this.x, this.y,
                Color.red, 0.30, true, Align.center);
        }
    });
});
