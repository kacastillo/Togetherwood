const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const E = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const P = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const R = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const line = (d, more = '') => P(d, 'none', more);
const ns = 'stroke="none"';
const ink = '#725348';
const soft = 'stroke="#ab8873" stroke-width="1.5"';
let uid = 0;
function renderAvatar(s, view = 'full') {
    let id = 'g' + (++uid), skin = C.skin[s.skin] || C.skin[0], fur = C.fur[s.fur] || C.fur[0], hc = canHair(s) ? hairValue(s) : fur, ecL = leftEyeValue(s), ecR = s.matchEyes ? leftEyeValue(s) : rightEyeValue(s), cc = clothValue(s), animal = false, face = animal ? fur : skin;
    let g = `<defs><linearGradient id="${id}h" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="${hc}"/><stop offset="${s.ombre ? Math.max(0, 100 - s.ombreAmount) : 100}%" stop-color="${hc}"/><stop offset="100%" stop-color="${s.ombre ? validColor(s.ombreColor, '#deaaa9') : hc}"/></linearGradient><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="${face}"/><stop offset="1" stop-color="${face}"/></linearGradient><radialGradient id="${id}b"><stop stop-color="#e89183" stop-opacity=".65"/><stop offset="1" stop-color="#e89183" stop-opacity="0"/></radialGradient></defs>`;
    let H = `url(#${id}h)`, B = `url(#${id}b)`;
    let back = '', front = '', ears = '', tail = '';
    const hs = { Fluffy: 'M78 140Q48 111 66 83Q58 57 99 45Q105 24 143 34Q173 12 206 40Q246 32 263 64Q287 75 270 111L259 148Q246 139 232 111Q221 140 199 128Q174 116 159 85Q157 127 124 142Q114 114 105 119L94 153Z', 'Side part': 'M74 147Q44 87 88 50Q126 21 166 40Q218 17 250 60Q280 101 260 149Q233 136 223 105Q207 91 194 79Q155 130 103 120L91 151Z', Bob: 'M74 150Q51 110 75 67Q98 28 170 35Q244 28 266 89L264 157L246 176L232 148L231 109Q203 119 190 102Q165 125 146 106Q121 126 103 111L99 155L85 172Z', 'Long waves': 'M76 145Q49 91 90 52Q125 19 170 41Q217 20 248 55Q286 96 264 148Q238 132 222 101Q195 128 169 78Q151 120 111 126L93 156Z', Bun: 'M78 147Q49 87 89 54Q126 26 169 40Q215 23 250 58Q278 94 258 147L229 117L213 87Q193 122 167 111Q140 92 130 126L105 116L92 153Z', 'Twin tails': 'M74 143Q49 95 87 55Q126 25 169 41Q219 24 251 64Q278 95 260 145L239 133L223 103Q195 128 169 91Q149 125 122 108L104 134L91 149Z', Braids: 'M76 142Q50 83 89 52Q125 24 170 42Q219 22 252 65Q280 106 260 144L238 128Q218 108 202 91Q171 120 150 93Q131 126 103 119L90 151Z', Straight: 'M73 145Q53 74 100 44Q169 16 234 45Q277 70 267 146L241 140L236 103L217 116L201 101L180 113L160 100L141 115L124 103L105 116L99 145Z', Curly: 'M73 150Q42 138 57 108Q38 80 71 67Q67 35 107 39Q133 10 164 36Q198 10 225 38Q268 30 268 65Q297 84 279 113Q289 143 260 154L243 137Q220 145 215 117Q195 133 176 111Q152 137 133 113Q111 143 96 130Z' };
    if (!animal && ['Long waves', 'Straight', 'Braids', 'Twin tails', 'Bob', 'Curly'].includes(s.hair)) {
        back = P(s.hair === 'Bob' ? 'M72 87Q50 149 63 219Q86 247 118 221L228 221Q257 247 279 217Q290 151 265 87Z' : s.hair === 'Straight' ? 'M73 82Q44 151 58 324L111 314L132 138H208L229 314L283 324Q298 151 268 82Z' : 'M80 84Q42 152 57 221Q25 254 53 295Q36 327 75 337Q114 322 110 285L133 132H205L229 280Q216 322 258 339Q301 318 284 286Q312 250 281 220Q299 152 260 84Z', H) + line('M83 160Q68 204 81 238Q57 279 78 306M257 160Q274 204 260 238Q283 279 260 306', 'stroke="#fff1dc" opacity=".24" stroke-width="4"');
    }
    if (!animal && s.hair === 'Bun')
        back += E(174, 35, 48, 32, H) + line('M140 27Q176 5 207 29M140 44Q173 17 210 44', 'opacity=".5"');
    if (!animal && s.hair === 'Twin tails')
        back += P('M74 73Q33 41 25 94Q9 131 35 161Q12 205 40 246Q66 216 57 177Q80 142 72 105M266 73Q307 41 315 94Q331 131 305 161Q328 205 300 246Q274 216 283 177Q260 142 268 105', H);
    if (['Cat', 'Fox', 'Hybrid'].includes(s.species)) {
        ears = P('M77 112Q47 68 59 24Q92 27 130 78L111 123Z', animal ? fur : H) + P('M263 112Q293 68 281 24Q248 27 210 78L229 123Z', animal ? fur : H) + P('M70 48L109 88L84 103Z', '#e8b1a6') + P('M270 48L231 88L256 103Z', '#e8b1a6');
        tail = P('M228 326Q312 327 298 254Q343 295 302 350Q270 384 228 350Z', animal ? fur : H) + P('M298 254Q323 274 317 301L291 307Q305 282 298 254Z', '#fff1dc', ns);
    }
    else if (s.species === 'Rabbit') {
        ears = E(113, 53, 23, 61, fur, 'transform="rotate(-12 113 53)"') + E(227, 53, 23, 61, fur, 'transform="rotate(12 227 53)"') + E(113, 49, 10, 44, '#e9afa1', 'transform="rotate(-12 113 49)" ' + ns) + E(227, 49, 10, 44, '#e9afa1', 'transform="rotate(12 227 49)" ' + ns);
        tail = E(240, 333, 24, 23, '#fff2df');
    }
    else if (s.species === 'Dog') {
        ears = P('M85 79Q42 52 43 122Q38 184 70 191Q93 177 96 116Z', hc) + P('M255 79Q298 52 297 122Q302 184 270 191Q247 177 244 116Z', hc);
        tail = P('M229 338Q273 333 285 288Q308 328 267 356L235 360Z', fur);
    }
    else if (['Bear','Sheep','Goat'].includes(s.species)) {
        ears = E(79, 74, 29, 29, fur) + E(261, 74, 29, 29, fur) + E(79, 74, 15, 15, '#d4a08a', ns) + E(261, 74, 15, 15, '#d4a08a', ns);
        tail = E(237, 337, 16, 16, fur);
    }
    else if (s.species === 'Deer') {
        ears = P('M88 91Q43 38 35 65Q38 105 88 121Z', fur) + P('M252 91Q297 38 305 65Q302 105 252 121Z', fur) + line('M111 70L99 25L79 10M99 27L117 7M229 70L241 25L261 10M241 27L223 7', 'stroke="#8b5e3c" stroke-width="10"');
        tail = P('M232 340Q282 330 269 300Q239 301 232 340Z', fur);
    }
    ;
    let body = `<g transform="translate(170 405) scale(${.85 + s.build * .003} ${.8 + s.height * .004}) translate(-170 -405)">` + tail + E(170, 411, 90, 10, '#8c6958', 'opacity=".14" ' + ns) + R(123, 329, 36, 66, 15, face) + R(181, 329, 36, 66, 15, face) + R(122, 365, 38, 28, 8, '#fff5e5') + R(180, 365, 38, 28, 8, '#fff5e5') + P('M120 378Q130 382 145 378L159 385L161 402Q145 414 116 403Q112 391 120 378Z', '#806455') + P('M181 385L195 378Q209 382 220 378Q229 392 224 403Q196 414 179 402Z', '#806455') + line('M119 397Q142 405 159 395M181 395Q202 405 222 397', 'stroke="#c2a18a" stroke-width="2"') + P('M138 213L202 213L225 321Q170 342 115 321Z', face) + P('M133 232Q105 234 95 261L77 300Q72 314 86 318Q96 321 104 307L126 279Z', face) + P('M207 232Q235 234 245 261L263 300Q268 314 254 318Q244 321 236 307L214 279Z', face) + R(151, 195, 38, 45, 14, face);
    let outfit = '';
    if (s.clothes === 'Garden dress') {
        outfit = P('M137 218L112 231L95 262L116 276L129 261L125 290L98 351Q170 374 242 351L215 290L211 261L224 276L245 262L228 231L203 218Z', cc) + P('M145 218Q170 245 195 218L202 239Q170 260 138 239Z', '#fff5e5') + line('M125 290Q170 303 215 290M118 315L109 347M149 307L145 357M191 307L195 357M222 315L231 347', 'opacity=".5"');
    }
    else if (s.clothes === 'Overalls') {
        outfit = P('M137 218L110 231L94 262L117 278L129 263V306H211V263L223 278L246 262L230 231L203 218Z', '#fff5e5') + P('M126 226L141 225L145 265H195L199 225L214 226L225 353L181 356L170 330L159 356L115 353Z', cc) + R(150, 277, 40, 23, 6, '#e4d4b5') + E(170, 286, 9, 7, '#a67b5b', ns) + E(160, 280, 4, 4, '#a67b5b', ns) + E(180, 280, 4, 4, '#a67b5b', ns);
    }
    else {
        outfit = P('M124 301H216L224 351L180 356L170 328L160 356L116 351Z', '#937465') + line('M124 316H216M120 333H220M140 305L136 352M158 305L156 333M182 305L184 333M200 305L204 352', 'stroke="#dfc0a6" opacity=".65" stroke-width="3"') + P('M137 219L110 232L90 270L111 286L127 269L122 314Q170 325 218 314L213 269L229 286L250 270L230 232L203 219Z', cc);
        if (s.clothes === 'Cardigan' || s.clothes === 'Explorer') {
            outfit += P('M142 220L170 244L198 220L195 317H145Z', '#fff2dc') + line('M142 220L145 317M198 220L195 317') + P('M147 221L170 244L154 250L137 232Z', '#fffaf0') + P('M193 221L170 244L186 250L203 232Z', '#fffaf0') + P('M170 245L154 239L156 255L170 250L184 255L186 239Z', '#806455') + R(128, 287, 17, 15, 4, cc) + R(195, 287, 17, 15, 4, cc) + line('M95 268L111 279M245 268L229 279M127 307L142 309M198 309L213 307');
            for (let y of [264, 280, 296])
                outfit += E(170, y, 2.6, 2.6, '#a67b5b', ns);
            if (s.clothes === 'Explorer')
                outfit += P('M132 222L209 304L202 313L125 230Z', '#9d795a') + R(195, 290, 32, 30, 5, '#b28b65');
        }
        else if (s.clothes === 'Sailor') {
            outfit += P('M136 220L170 249L204 220L218 238L170 265L122 238Z', '#fff4e1') + line('M132 232L170 254L208 232') + P('M170 254L155 270L170 264L185 270Z', '#bb796d');
        }
        else {
            outfit += P('M134 220Q170 205 206 220Q199 248 170 251Q141 248 134 220Z', cc) + line('M159 245L157 268M181 245L183 268') + R(147, 285, 46, 20, 7, cc);
        }
    }
    if (s.clothes === 'Cardigan' || s.clothes === 'Garden dress') {
        for (let [x, y] of [[132, 295], [207, 295], [126, 306], [214, 307]]) {
            outfit += line(`M${x} ${y + 6}q-5-7 0-12`, 'stroke="#718052" stroke-width="1.4"') + E(x, y - 4, 3.5, 3.5, '#fff3cd', ns) + E(x + 3, y - 3, 2, 2, '#d8a15b', ns);
        }
    }
    const outfitScaleX = 1 + ((s.build - 50) / 50) * 0.10;
    const outfitScaleY = 1 + ((s.height - 50) / 50) * 0.06;
    body += `<g transform="translate(170 285) scale(${outfitScaleX} ${outfitScaleY}) translate(-170 -285)">${outfit}</g>`;
    if (s.accessory === 'Satchel')
        body += P('M134 226L220 298L213 306L128 235Z', '#b38a66') + R(200, 292, 42, 39, 9, '#b38a66') + P('M200 300Q220 317 242 300V293H200Z', '#caa27c') + E(221, 306, 4, 4, '#f9e6ce');
    if (s.accessory === 'Scarf')
        body += P('M142 211Q170 225 198 211L201 233Q171 244 139 233Z', '#dba99c') + P('M186 233L206 232L207 278L192 269Z', '#dba99c');
    body += "</g>"; // Close the body-proportion transform before drawing the head.
    let head = ears;
    if (!animal || s.species === 'Hybrid')
        head += E(75, 159, 20, 24, face) + E(265, 159, 20, 24, face) + line('M66 158Q78 145 83 165M274 158Q262 145 257 165', 'stroke="#c28d79" stroke-width="2"');
    head += P('M78 127Q68 55 170 49Q272 55 262 127L263 169Q259 211 216 221Q170 237 124 221Q81 211 77 169Z', `url(#${id}s)`);
    if (animal) {
        head += E(170, 187, 52, 29, '#fff0dd', 'opacity=".68" ' + ns);
        if (s.species === 'Fox' || s.species === 'Cat')
            head += P('M79 147Q119 153 133 172L106 194L83 180M261 147Q221 153 207 172L234 194L257 180', '#fff0dd', ns);
        if (s.species === 'Deer')
            for (let x of [132, 153, 175, 196, 214])
                head += E(x, 103 + Math.abs(170 - x) * .12, 4, 5, '#fff1dc', ns);
        if (s.species === 'Dog')
            head += P('M83 123Q92 70 123 75Q139 110 119 151Q93 158 83 123Z', hc, ns);
    }
    const frontPaths = {
        'Straight bangs': 'M74 143Q51 76 99 44Q170 18 241 44Q289 76 266 143L246 141L240 112L213 119L189 112L170 119L148 112L126 119L103 112L94 143Z',
        'Side bangs': 'M74 145Q51 77 101 44Q170 18 241 44Q289 76 266 145L243 137Q223 119 210 84Q170 136 103 132L94 150Z',
        'Curtain bangs': 'M74 145Q51 77 101 44Q170 18 241 44Q289 76 266 145L247 151Q216 128 170 76Q124 128 93 151Z',
        'Wispy bangs': 'M74 143Q51 76 99 44Q170 18 241 44Q289 76 266 143L244 137L230 99Q219 130 204 137L211 92Q189 115 177 137L180 91Q155 112 143 131L146 90Q123 116 105 128L97 143Z',
        'Swept back': 'M74 142Q48 85 94 48Q140 13 190 38Q244 24 268 74Q284 112 263 145L247 130Q247 75 208 68Q180 81 156 57Q110 64 94 130Z',
        'No bangs': 'M74 145Q51 76 99 44Q170 18 241 44Q289 76 266 145L248 136Q252 67 170 65Q88 67 92 136Z'
    };
    if (!animal || s.species === 'Hybrid') {
        const quietHair = (s.hair === 'Braids' || s.frontHair === 'Swept back');
        const hairHighlights = quietHair ? '' : line('M99 68Q128 43 155 49M168 48Q212 36 239 76M92 87Q112 61 135 63M189 60Q215 70 230 94', 'stroke="#fff1df" opacity=".35" stroke-width="3"') + line('M105 63Q89 89 90 115M155 49Q149 82 131 106M181 52Q193 85 215 103M245 72Q258 95 251 116', 'opacity=".35" stroke-width="1.5"');
        front = P((frontPaths[s.frontHair] || hs[s.hair] || hs.Fluffy), H) + hairHighlights;
        if (s.hair === 'Braids')
            for (let x of [100, 240])
                for (let j = 0; j < 6; j++)
                    front += E(x + (j % 2 ? 3 : -3), 190 + j * 19, 12, 15, H, 'transform="rotate(' + (j % 2 ? 25 : -25) + ' ' + x + ' ' + (190 + j * 19) + ')"');
    }
    else {
        front = P('M128 78Q142 53 167 70Q184 46 207 73Q188 90 176 81Q151 99 128 78Z', hc) + line('M147 72L158 77M182 69L191 73', 'opacity=".35"');
    }
    if(s.hair!=='Bald')head += front;
    let eyeShape = s.expression === 'Happy' ? 'Happy' : s.expression === 'Sleepy' ? 'Sleepy' : s.eyes;
    const eyeColors = [ecL, ecR];
    [126, 214].forEach((x, idx) => { const iris = eyeColors[idx]; head += line(s.brows === 'Angled' ? `M${x - 13} 134l23 -6` : s.brows === 'Straight' ? `M${x - 12} 131h24` : `M${x - 12} 133q12 -8 24 0`, 'stroke="#806455" stroke-width="3"'); if (eyeShape === 'Happy' || eyeShape === 'Sleepy') {
        head += line(`M${x - 16} 158q16 ${eyeShape === 'Happy' ? -22 : 12} 32 0`, 'stroke-width="3.5"');
    }
    else {
        let ry = eyeShape === 'Sparkly' ? 22 : eyeShape === 'Almond' ? 15 : eyeShape === 'Droopy' ? 17 : 20;
        head += E(x, 159, 18, ry, '#fff9ef') + E(x, 160, 12, ry - 2, iris, ns) + E(x, 160, 5.5, ry - 7, '#221814', 'fill-opacity=".28" ' + ns) + E(x - 4, 151, 5, 7, '#fffdf5', ns) + E(x + 5, 169, 3, 3, '#fffdf5', ns) + line(`M${x - 18} 154Q${x - 10} ${137 - (ry - 15)} ${x + 15} 148`, 'stroke="#59463e" stroke-width="4"') + line(`M${x - 15} 149l-5 -5`, 'stroke-width="2"');
        if (eyeShape === 'Sparkly')
            head += P(`M${x + 5} 150l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z`, '#fff', ns);
    } });
    if (s.blush)
        head += E(101, 182, 23, 15, B, ns) + E(239, 182, 23, 15, B, ns);
    if (s.freckles)
        for (let x of [102, 109, 116, 224, 231, 238])
            head += E(x, 181 + (x % 3) * 3, 1.7, 1.7, '#ad795e', ns);
    if (s.nose === 'Button')
        head += E(170, 181, 4, 2.7, animal ? '#76564a' : '#d2937d', ns);
    if (s.nose === 'Tiny')
        head += line('M169 177l-3 5h5', 'stroke="#bd8873" stroke-width="1.5"');
    if (s.nose === 'Triangle')
        head += P('M163 177H177L170 185Z', '#946b5b');
    if (s.nose === 'Round')
        head += E(170, 180, 6, 5, '#dca18a');
    if (s.nose === 'Heart')
        head += P('M170 178Q158 169 162 181L170 187L178 181Q182 169 170 178Z', '#b98477');
    let m = s.expression === 'Happy' ? 'Open' : s.expression === 'Surprised' ? 'Pout' : s.mouth;
    head += m === 'Smile' ? line('M158 193Q170 205 182 193') : m === 'Cat smile' ? line('M153 193Q161 203 170 195Q179 203 187 193') : m === 'Open' ? P('M156 191Q170 197 184 191Q180 212 170 211Q160 212 156 191Z', '#a76b65') + E(170, 205, 8, 4, '#eeb4a4', ns) : m === 'Pout' ? E(170, 196, 5, 4, '#dba095') : m === 'Fangs' ? line('M157 192Q170 203 183 192') + P('M160 196l4 7 4-5Z', '#fff') : line('M164 195H176');
    if (s.accessory === 'Round glasses')
        head += E(126, 159, 29, 29, '#fff8ef', 'fill-opacity=".08" stroke-width="3.5"') + E(214, 159, 29, 29, '#fff8ef', 'fill-opacity=".08" stroke-width="3.5"') + line('M155 159Q170 148 185 159M97 152L77 146M243 152L263 146', 'stroke-width="3"');
    if (s.accessory === 'Bow')
        head += P('M231 94L208 77Q200 99 211 115L231 103L252 115Q264 96 253 77Z', '#c2a4d8') + E(231, 99, 7, 7, '#f7c8b2');
    if (s.accessory === 'Flower clip')
        head += flower(226, 95, 1);
    if (s.hat === 'Beret')
        head += P('M99 62Q92 35 126 20Q174 -1 212 24Q249 34 245 63Q229 78 188 70Q136 82 99 62Z', '#94705e') + line('M114 51Q165 73 233 55M169 22Q185 14 191 25', 'stroke="#6d5247"') + E(186, 22, 7, 5, '#94705e');
    if (s.hat === 'Frog hat')
        head += P('M100 77Q82 39 120 34Q112 6 139 7Q162 7 163 36Q177 34 181 36Q181 7 204 7Q231 6 225 34Q260 40 240 77Z', '#a9ba7d') + E(140, 22, 4, 6, ink, ns) + E(205, 22, 4, 6, ink, ns) + line('M157 56Q172 65 187 56');
    if (s.hat === 'Flower crown')
        for (let x of [101, 129, 157, 185, 213, 241])
            head += flower(x, 67 + Math.abs(x - 170) * .15, .8);
    if (s.hat === 'Horns')
        head += P('M105 68Q69 59 62 9Q91 38 129 36L138 69Z', '#66554f') + P('M235 68Q271 59 278 9Q249 38 211 36L202 69Z', '#66554f');
    if (s.hat === 'Beanie')
        head += P('M98 72Q105 29 169 25Q236 29 242 72L240 92H100Z', '#9b8ebf') + R(98, 72, 144, 24, 10, '#c2a4d8');
    if (s.hat === 'Mushroom cap')
        head += P('M92 79Q102 26 170 24Q237 26 248 79Q213 98 170 99Q127 98 92 79Z', '#c99178') + E(130, 61, 11, 8, '#fff1dc', ns) + E(172, 51, 10, 7, '#fff1dc', ns) + E(209, 65, 12, 8, '#fff1dc', ns);
    if (s.hat === 'Straw hat')
        head += E(170, 70, 86, 23, '#d8bc84') + P('M120 68Q132 28 170 28Q208 28 220 68Z', '#c9a366') + R(145, 58, 50, 8, 4, '#b87367');
    if (s.hat === 'Ribbon headband')
        head += line('M103 73Q170 45 237 73', 'stroke="#b68c9e" stroke-width="10"') + P('M233 75L211 57Q204 78 214 93L234 82L255 93Q267 74 256 56Z', '#f7c8d6') + E(234, 77, 6, 6, '#fff0f4');
    if (s.accessory === 'Monocle')
        head += E(126, 159, 24, 24, '#fff8ef', 'fill-opacity=".08" stroke-width="3.5"') + line('M150 157Q168 151 185 159M123 182Q121 199 115 214', 'stroke-width="3"');
    if (s.accessory === 'Cat-ear glasses')
        head += E(126, 159, 27, 27, '#fff8ef', 'fill-opacity=".08" stroke-width="3.5"') + E(214, 159, 27, 27, '#fff8ef', 'fill-opacity=".08" stroke-width="3.5"') + line('M153 159H187', 'stroke-width="3"') + P('M101 132l14-13 12 15M199 134l15-15 15 14', 'none', 'stroke-width="3"');
    if (s.accessory === 'Star clip')
        head += P('M228 96l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z', '#f2d377');
    if (s.accessory === 'Eye mask')
        head += R(98, 143, 144, 34, 16, '#ceb7e9') + E(132, 160, 18, 10, '#fff', ns) + E(208, 160, 18, 10, '#fff', ns) + line('M98 156Q80 152 70 146M242 156Q260 152 270 146');
    if (s.accessory === 'Bandage')
        head += R(224, 188, 26, 12, 4, '#f0ddbe') + line('M229 192h16M237 188v12', 'stroke="#caa985" stroke-width="1.2"');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view === 'face' ? '-45 -65 430 345' : '-55 -65 450 525'}" role="img" aria-label="${esc(s.species)} character">${g}<g stroke="${ink}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">${back}${body}${head}</g></svg>`;
}
function flower(x, y, k) { let a = ''; for (let i = 0; i < 5; i++) {
    let t = i * Math.PI * 2 / 5;
    a += E(x + Math.cos(t) * 7 * k, y + Math.sin(t) * 7 * k, 5 * k, 5 * k, '#f7d5bd', 'stroke-width="1"');
} return a + E(x, y, 3.5 * k, 3.5 * k, '#d8a15b', 'stroke-width="1"'); }
