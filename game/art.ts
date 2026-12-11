import { game } from './engine.js';
import { OUTFIT_COLORS, OUTFITS, PALETTE, SPECIES, TONE_COLORS, TONES, type Outfit, type Species, type Tone } from './profile.js';

export function paintArt(): void
{
    game.paint('meadow-ground', 1280, 720, ctx => {
        ctx.fillStyle = '#CFE4B6'; ctx.fillRect(0, 0, 1280, 720);
        roundRect(ctx, 138, 280, 970, 176, 88, '#dcb991', '#a77b58', 3);
    });
    game.paint('mascot-turnip', 220, 260, ctx => drawMascot(ctx));
    game.paint('tree-round', 110, 140, ctx => drawTree(ctx, false));
    game.paint('tree-lucky', 110, 140, ctx => drawTree(ctx, true));
    game.paint('pond', 240, 150, ctx => drawPond(ctx));
    game.paint('flower-patch', 100, 58, ctx => drawFlowers(ctx));
    game.paint('camp-sign', 120, 110, ctx => drawSign(ctx));
    game.paint('tent-home', 170, 140, ctx => drawTent(ctx));
    game.paint('npc-raccoon', 100, 126, ctx => drawNpc(ctx, '#9b6d4d', '#f1d0ba', '#6B8E23'));
    game.paint('npc-rabbit', 100, 126, ctx => drawRabbitNpc(ctx));

    for (const species of SPECIES) {
        for (const tone of TONES) {
            for (const outfit of OUTFITS) {
                const key = `villager-${species}-${tone}-${outfit}`;
                game.paint(key, 120, 148, ctx => drawVillager(ctx, species, tone, outfit));
            }
        }
    }
}

function drawMascot(ctx: OffscreenCanvasRenderingContext2D): void
{
    roundRect(ctx, 55, 86, 110, 118, 28, '#b7a5a1', '#3C2F2F', 5);
    ctx.fillStyle = '#f3ddd1';
    ctx.beginPath(); ctx.ellipse(110, 80, 52, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#241c1c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(72, 87); ctx.quadraticCurveTo(90, 74, 101, 78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(119, 78); ctx.quadraticCurveTo(130, 72, 148, 86); ctx.stroke();
    ctx.fillStyle = '#201515';
    ctx.beginPath(); ctx.ellipse(88, 90, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(133, 90, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#201515'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(108, 107); ctx.lineTo(114, 112); ctx.lineTo(120, 106); ctx.stroke();
    drawHair(ctx, 110, 55, '#4b352f');
    ctx.fillStyle = '#7a8f48';
    ctx.beginPath(); ctx.moveTo(135, 12); ctx.lineTo(178, 10); ctx.lineTo(188, 54); ctx.lineTo(146, 56); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1f1c16'; ctx.lineWidth = 4; ctx.stroke();
    drawDots(ctx, 72, 108, 86, 76);
    ctx.fillStyle = '#f3ddd1';
    ctx.beginPath(); ctx.moveTo(55, 120); ctx.lineTo(30, 110); ctx.quadraticCurveTo(12, 104, 18, 124); ctx.quadraticCurveTo(26, 150, 55, 150); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(165, 138); ctx.lineTo(196, 126); ctx.quadraticCurveTo(212, 126, 208, 144); ctx.quadraticCurveTo(201, 164, 166, 166); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(88, 213, 12, 22, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(133, 216, 12, 22, 0.35, 0, Math.PI * 2); ctx.fill();
}

function drawDots(ctx: OffscreenCanvasRenderingContext2D, x: number, y: number, w: number, h: number): void
{
    ctx.fillStyle = '#201515';
    const dots = [[18, 18], [62, 22], [12, 60], [48, 80], [76, 34], [78, 76]];
    for (const [dx, dy] of dots) {
        ctx.beginPath(); ctx.arc(x + dx, y + dy, 6 + ((dx + dy) % 4), 0, Math.PI * 2); ctx.fill();
    }
}

function drawVillager(ctx: OffscreenCanvasRenderingContext2D, species: Species, tone: Tone, outfit: Outfit): void
{
    const skin = TONE_COLORS[tone];
    const clothes = OUTFIT_COLORS[outfit];
    const hair = species === 'human' ? '#6b4b3a' : species === 'cat' ? '#d29f6d' : species === 'rabbit' ? '#f0dec2' : '#c67b51';
    const outline = '#2b2321';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;

    ctx.fillStyle = clothes;
    roundRect(ctx, 26, 72, 68, 58, 24, clothes, outline, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(42, 98, 8, 18);
    ctx.fillRect(70, 98, 8, 18);

    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.ellipse(60, 45, 28, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (species === 'human') {
        drawHair(ctx, 60, 26, hair);
    } else if (species === 'cat') {
        drawCatEars(ctx, 60, 18, hair, skin);
    } else if (species === 'rabbit') {
        drawRabbitEars(ctx, 60, 4, '#f5e6d8', '#f3b8c0');
        drawBunnyForelock(ctx);
    } else if (species === 'fox') {
        drawFoxEars(ctx, 60, 17, '#d99562', '#f4ddc7');
        drawHair(ctx, 60, 24, '#d28b52');
    }

    ctx.fillStyle = '#1f1816';
    ctx.beginPath(); ctx.ellipse(49, 46, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(71, 46, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1f1816';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(57, 58); ctx.lineTo(60, 61); ctx.lineTo(64, 57); ctx.stroke();

    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(26, 90, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(94, 90, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(48, 135, 9, 10, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(73, 135, 9, 10, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    if (species === 'cat') {
        drawTail(ctx, 95, 96, '#d29f6d');
    }
    if (species === 'fox') {
        drawTail(ctx, 96, 96, '#d77e54', '#fff2df');
    }
    if (species === 'rabbit') {
        ctx.fillStyle = '#fff6ee';
        ctx.beginPath(); ctx.arc(96, 95, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
}

function drawHair(ctx: OffscreenCanvasRenderingContext2D, x: number, y: number, color: string): void
{
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - 32, y + 14);
    ctx.quadraticCurveTo(x - 30, y - 8, x, y - 10);
    ctx.quadraticCurveTo(x + 28, y - 10, x + 32, y + 14);
    ctx.quadraticCurveTo(x + 28, y + 42, x + 14, y + 48);
    ctx.quadraticCurveTo(x + 4, y + 29, x - 8, y + 28);
    ctx.quadraticCurveTo(x - 15, y + 36, x - 22, y + 48);
    ctx.quadraticCurveTo(x - 33, y + 38, x - 32, y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
}

function drawCatEars(ctx: OffscreenCanvasRenderingContext2D, x: number, y: number, fur: string, inner: string): void
{
    ctx.fillStyle = fur;
    triangle(ctx, x - 19, y + 18, x - 8, y - 8, x + 1, y + 17);
    triangle(ctx, x + 19, y + 18, x + 8, y - 8, x - 1, y + 17);
    ctx.fillStyle = inner;
    triangle(ctx, x - 15, y + 15, x - 8, y, x - 2, y + 14);
    triangle(ctx, x + 15, y + 15, x + 8, y, x + 2, y + 14);
}

function drawRabbitEars(ctx: OffscreenCanvasRenderingContext2D, x: number, y: number, outer: string, inner: string): void
{
    ctx.fillStyle = outer;
    ctx.beginPath(); ctx.ellipse(x - 13, y + 28, 9, 25, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x + 13, y + 28, 9, 25, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = inner;
    ctx.beginPath(); ctx.ellipse(x - 13, y + 30, 4, 15, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 13, y + 30, 4, 15, 0.1, 0, Math.PI * 2); ctx.fill();
}

function drawBunnyForelock(ctx: OffscreenCanvasRenderingContext2D): void
{
    ctx.fillStyle = '#e2ba7a';
    ctx.beginPath();
    ctx.moveTo(35, 24); ctx.quadraticCurveTo(44, 14, 58, 18); ctx.quadraticCurveTo(55, 24, 48, 28); ctx.quadraticCurveTo(62, 24, 73, 33);
    ctx.quadraticCurveTo(60, 38, 45, 38); ctx.quadraticCurveTo(36, 34, 35, 24);
    ctx.closePath(); ctx.fill(); ctx.stroke();
}

function drawFoxEars(ctx: OffscreenCanvasRenderingContext2D, x: number, y: number, outer: string, inner: string): void
{
    ctx.fillStyle = outer;
    triangle(ctx, x - 20, y + 16, x - 9, y - 10, x + 3, y + 16);
    triangle(ctx, x + 20, y + 16, x + 9, y - 10, x - 3, y + 16);
    ctx.fillStyle = inner;
    triangle(ctx, x - 14, y + 12, x - 9, y, x - 2, y + 12);
    triangle(ctx, x + 14, y + 12, x + 9, y, x + 2, y + 12);
}

function drawTail(ctx: OffscreenCanvasRenderingContext2D, x: number, y: number, color: string, tip = '#fff7ee'): void
{
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 24, y + 8, x + 18, y + 36); ctx.quadraticCurveTo(x + 9, y + 45, x - 3, y + 34); ctx.quadraticCurveTo(x + 8, y + 22, x, y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = tip;
    ctx.beginPath(); ctx.ellipse(x + 15, y + 30, 7, 10, 0.2, 0, Math.PI * 2); ctx.fill();
}

function drawTree(ctx: OffscreenCanvasRenderingContext2D, lucky: boolean): void
{
    ctx.fillStyle = '#8B5E3C';
    roundRect(ctx, 43, 70, 24, 56, 8, '#8B5E3C', '#3C2F2F', 4);
    ctx.fillStyle = lucky ? '#A9BA7D' : '#6B8E23';
    for (const [x, y, r] of [[34, 55, 24], [58, 48, 24], [79, 60, 21], [24, 76, 20], [68, 77, 24]]) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (lucky) {
        ctx.fillStyle = '#FFF7B3';
        ctx.beginPath(); ctx.arc(84, 66, 7, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(25, 58, 4, 0, Math.PI * 2); ctx.fill();
    }
}

function drawPond(ctx: OffscreenCanvasRenderingContext2D): void
{
    ctx.fillStyle = '#7EC8E3';
    ctx.beginPath(); ctx.ellipse(120, 75, 98, 52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(78, 68, 14, 0.2, Math.PI * 1.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(132, 87, 18, 0.4, Math.PI * 1.6); ctx.stroke();
    ctx.strokeStyle = '#6B8E23'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(120, 75, 104, 0, Math.PI * 2); ctx.stroke();
}

function drawFlowers(ctx: OffscreenCanvasRenderingContext2D): void
{
    for (let i = 0; i < 6; i++) {
        const x = 12 + i * 14;
        ctx.strokeStyle = '#6B8E23'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, 54); ctx.lineTo(x + (i % 2 === 0 ? -2 : 2), 26); ctx.stroke();
        const petals = i % 2 === 0 ? '#F7C8B2' : '#C2A4D8';
        ctx.fillStyle = petals;
        for (const [dx, dy] of [[0, -8], [0, 8], [-8, 0], [8, 0]]) {
            ctx.beginPath(); ctx.arc(x + dx / 2, 24 + dy / 2, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#FFF7B3';
        ctx.beginPath(); ctx.arc(x, 24, 4, 0, Math.PI * 2); ctx.fill();
    }
}

function drawSign(ctx: OffscreenCanvasRenderingContext2D): void
{
    roundRect(ctx, 14, 18, 92, 58, 12, '#F5EBDD', '#70543E', 4);
    ctx.fillStyle = '#70543E';
    ctx.fillRect(54, 76, 12, 24);
    ctx.fillRect(24, 92, 72, 8);
    ctx.fillStyle = '#6B8E23';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('Camp', 60, 39);
    ctx.fillText('→', 60, 60);
}

function drawTent(ctx: OffscreenCanvasRenderingContext2D): void
{
    ctx.fillStyle = '#F5EBDD';
    ctx.beginPath(); ctx.moveTo(18, 90); ctx.lineTo(85, 18); ctx.lineTo(152, 90); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#A9BA7D';
    ctx.beginPath(); ctx.moveTo(42, 90); ctx.lineTo(85, 43); ctx.lineTo(126, 90); ctx.closePath(); ctx.fill(); ctx.stroke();
    roundRect(ctx, 63, 70, 42, 48, 12, '#70543E', '#3C2F2F', 4);
}

function drawNpc(ctx: OffscreenCanvasRenderingContext2D, fur: string, face: string, apron: string): void
{
    drawVillagerBase(ctx, fur, face, apron);
    ctx.fillStyle = fur;
    triangle(ctx, 28, 27, 38, 8, 50, 28);
    triangle(ctx, 72, 28, 62, 8, 49, 28);
    ctx.fillStyle = '#f7f0e6';
    ctx.beginPath(); ctx.ellipse(50, 51, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
}

function drawRabbitNpc(ctx: OffscreenCanvasRenderingContext2D): void
{
    drawVillagerBase(ctx, '#f6ead8', '#f7e8dc', '#EFA96C');
    drawRabbitEars(ctx, 50, 4, '#f5e6d8', '#f3b8c0');
}

function drawVillagerBase(ctx: OffscreenCanvasRenderingContext2D, head: string, face: string, clothes: string): void
{
    ctx.strokeStyle = '#2b2321'; ctx.lineWidth = 4;
    ctx.fillStyle = clothes; roundRect(ctx, 18, 70, 64, 46, 20, clothes, '#2b2321', 4);
    ctx.fillStyle = face; ctx.beginPath(); ctx.ellipse(50, 43, 24, 23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = head; ctx.beginPath(); ctx.arc(50, 28, 25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1f1816';
    ctx.beginPath(); ctx.arc(41, 45, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(59, 45, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(50, 54, 3, 0, Math.PI * 2); ctx.fill();
}

function triangle(ctx: OffscreenCanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, cx: number, cy: number): void
{
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
}

function roundRect(
    ctx: OffscreenCanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: string,
    stroke: string,
    lineWidth: number,
): void
{
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
}
