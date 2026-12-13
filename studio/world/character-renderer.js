const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const E = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
const P = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const R = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const line = (d, more = '') => P(d, 'none', more);
const ns = 'stroke="none"';
const ink = '#725348';
const soft = 'stroke="#ab8873" stroke-width="1.5"';
let uid = 0;
let artMode = 'atelier';
function tone(hex, factor, white=0){ return '#'+[1,3,5].map(i=>Math.min(255,Math.max(0,Math.round(parseInt(hex.slice(i,i+2),16)*factor+white))).toString(16).padStart(2,'0')).join(''); }

function renderAvatar(s, view = 'full', direction = 0, step = 0) {
    if(direction===3){const hidden=['Round glasses','Monocle','Cat-ear glasses','Eye mask','Bandage'];s={...s,accessory:hidden.includes(s.accessory)?'None':s.accessory,extraAccessory:hidden.includes(s.extraAccessory)?'None':s.extraAccessory};}
    if (direction === 3) { const hidden = ['Round glasses','Monocle','Cat-ear glasses','Eye mask','Bandage']; s = {...s, accessory:hidden.includes(s.accessory)?'None':s.accessory, extraAccessory:hidden.includes(s.extraAccessory)?'None':s.extraAccessory}; }
    let id = 'g' + (++uid), skin = C.skin[s.skin] || C.skin[0], fur = C.fur[s.fur] || C.fur[0], hc = canHair(s) ? hairValue(s) : fur, ecL = leftEyeValue(s), ecR = s.matchEyes ? leftEyeValue(s) : rightEyeValue(s), cc = clothValue(s), animal = false, face = animal ? fur : skin;
    let g = `<defs><linearGradient id="${id}h" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="${hc}"/><stop offset="${s.ombre ? Math.max(0, 100 - s.ombreAmount) : 100}%" stop-color="${hc}"/><stop offset="100%" stop-color="${s.ombre ? validColor(s.ombreColor, '#deaaa9') : hc}"/></linearGradient><linearGradient id="${id}s" x2="0" y2="1"><stop stop-color="${face}"/><stop offset="1" stop-color="${face}"/></linearGradient><radialGradient id="${id}b"><stop stop-color="#e89183" stop-opacity=".65"/><stop offset="1" stop-color="#e89183" stop-opacity="0"/></radialGradient></defs>`;
    let H = `url(#${id}h)`, B = `url(#${id}b)`;
    if(artMode !== 'classic') {
        const shade=artMode==='storybook'?.72:.85;
        g=g.replace(`<stop offset="0%" stop-color="${hc}"/>`,`<stop offset="0%" stop-color="${tone(hc,1,24)}"/>`);
        if(!s.ombre) g=g.replace(`offset="100%" stop-color="${hc}"`,`offset="100%" stop-color="${tone(hc,shade)}"`).replace(`offset="100%" stop-color="${hc}"`,`offset="85%" stop-color="${hc}"`);
        g=g.replace(`<stop stop-color="${face}"/><stop offset="1" stop-color="${face}"/>`,`<stop stop-color="${tone(face,1,9)}"/><stop offset=".55" stop-color="${face}"/><stop offset="1" stop-color="${tone(face,.86)}"/>`);
        g=g.replace('</defs>',`<linearGradient id="${id}cloth" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${tone(cc,1,25)}"/><stop offset=".5" stop-color="${cc}"/><stop offset="1" stop-color="${tone(cc,shade)}"/></linearGradient></defs>`);
    }
    if(s.hairPattern==='Split') g=g.replace(new RegExp(`<linearGradient id="${id}h"[^>]*>.*?</linearGradient>`),`<linearGradient id="${id}h" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="49.9%" stop-color="${hc}"/><stop offset="50%" stop-color="${validColor(s.hairAccent,'#e6d8f5')}"/></linearGradient>`);
    let back = '', front = '', ears = '', tail = '', fantasyHorns='';
    const backStyle = !s.backHair || s.backHair === 'Matching style' ? s.hair : s.backHair;
    const hs = { Fluffy: 'M78 140Q48 111 66 83Q58 57 99 45Q105 24 143 34Q173 12 206 40Q246 32 263 64Q287 75 270 111L259 148Q246 139 232 111Q221 140 199 128Q174 116 159 85Q157 127 124 142Q114 114 105 119L94 153Z', 'Side part': 'M74 147Q44 87 88 50Q126 21 166 40Q218 17 250 60Q280 101 260 149Q233 136 223 105Q207 91 194 79Q155 130 103 120L91 151Z', Bob: 'M74 150Q51 110 75 67Q98 28 170 35Q244 28 266 89L264 157L246 176L232 148L231 109Q203 119 190 102Q165 125 146 106Q121 126 103 111L99 155L85 172Z', 'Long waves': 'M76 145Q49 91 90 52Q125 19 170 41Q217 20 248 55Q286 96 264 148Q238 132 222 101Q195 128 169 78Q151 120 111 126L93 156Z', Bun: 'M78 147Q49 87 89 54Q126 26 169 40Q215 23 250 58Q278 94 258 147L229 117L213 87Q193 122 167 111Q140 92 130 126L105 116L92 153Z', 'Twin tails': 'M74 143Q49 95 87 55Q126 25 169 41Q219 24 251 64Q278 95 260 145L239 133L223 103Q195 128 169 91Q149 125 122 108L104 134L91 149Z', Braids: 'M76 142Q50 83 89 52Q125 24 170 42Q219 22 252 65Q280 106 260 144L238 128Q218 108 202 91Q171 120 150 93Q131 126 103 119L90 151Z', Straight: 'M73 145Q53 74 100 44Q169 16 234 45Q277 70 267 146L241 140Q236 102 220 91Q205 124 183 110Q165 105 158 89Q144 122 122 113L105 108L99 145Z', Curly: 'M73 150Q42 138 57 108Q38 80 71 67Q67 35 107 39Q133 10 164 36Q198 10 225 38Q268 30 268 65Q297 84 279 113Q289 143 260 154L243 137Q220 145 215 117Q195 133 176 111Q152 137 133 113Q111 143 96 130Z' };
    Object.assign(hs, {
      'Wild wolf':'M73 150Q43 151 28 127Q56 130 65 98Q47 94 38 87Q76 78 91 51Q116 22 157 37Q161 20 181 12Q170 27 182 37Q237 20 258 58Q274 73 294 77Q284 89 274 94Q286 115 310 123Q298 136 279 131Q277 145 285 155Q260 159 250 149Q239 141 235 128Q229 145 218 150Q203 135 199 105Q198 140 177 158Q158 142 153 119Q145 139 132 146Q114 135 111 110Q109 144 93 157Z',
      'Comet fringe':'M66 144Q40 91 81 51Q121 16 171 35Q222 12 256 50L290 91L265 145L242 129L221 89Q203 135 164 164Q172 116 157 87Q125 134 94 146Z',
      'Asymmetric sweep':'M70 146Q42 89 84 48Q134 8 183 35Q243 19 267 75L280 139L252 167Q228 154 216 121L206 82Q179 130 116 158L100 117L90 150Z',
      'Rose buns':'M77 143Q51 83 94 49Q170 16 246 49Q282 84 263 143L241 137Q211 112 201 88Q182 133 169 140Q151 104 142 89Q123 127 96 146Z',
      'Feathered mullet':'M73 146L49 132L65 111L46 101Q70 76 92 49Q132 22 167 36Q209 12 247 48L283 84L266 99L294 125L260 146L244 130L228 104L207 140L178 94L157 145L132 110L107 146Z'
    });
    if(['Wild wolf','Feathered mullet','Comet fringe','Asymmetric sweep'].includes(backStyle)) {
      back+=P('M83 75Q170 23 257 75L282 183L306 209L279 215L295 245L266 238L277 278L245 260L229 298L211 253L129 253L111 298L95 260L63 278L74 238L45 245L61 215L34 209L58 183Z',H);
      back+=P('M78 124Q57 184 95 239Q78 193 94 142Z',tone(hc,.73),ns)+P('M262 124Q283 184 245 239Q262 193 246 142Z',tone(hc,.73),ns);
    }
    if(backStyle==='Rose buns') for(const x of [68,272]) {back+=E(x,65,38,37,H)+line(`M${x-23} 68Q${x-26} 39 ${x+10} 44Q${x+33} 67 ${x+5} 81Q${x-16} 88 ${x-13} 64Q${x} 49 ${x+11} 65`,'opacity=".65" stroke-width="2"');}
    if (!animal && ['Long waves', 'Straight', 'Twin tails', 'Bob', 'Curly'].includes(backStyle)) {
        back = P(backStyle === 'Bob' ? 'M72 87Q50 149 63 219Q86 247 118 221L228 221Q257 247 279 217Q290 151 265 87Z' : backStyle === 'Straight' ? 'M73 82Q90 24 170 32Q250 24 268 82Q288 145 282 235L285 315Q262 330 229 314L208 138H132L111 314Q78 330 55 315L58 235Q52 145 73 82Z' : 'M80 84Q42 152 57 221Q25 254 53 295Q36 327 75 337Q114 322 110 285L133 132H205L229 280Q216 322 258 339Q301 318 284 286Q312 250 281 220Q299 152 260 84Z', H);
    }
    if (!animal && backStyle === 'Bun')
        back += E(174, 35, 48, 32, H) + line('M140 27Q176 5 207 29M140 44Q173 17 210 44', 'opacity=".5"');
    if (!animal && backStyle === 'Twin tails')
        back += P('M74 73Q33 41 25 94Q9 131 35 161Q12 205 40 246Q66 216 57 177Q80 142 72 105M266 73Q307 41 315 94Q331 131 305 161Q328 205 300 246Q274 216 283 177Q260 142 268 105', H);
    if (['Cat', 'Fox', 'Hybrid'].includes(s.species)) {
        ears = P('M77 112Q47 68 59 24Q92 27 130 78L111 123Z', fur) + P('M263 112Q293 68 281 24Q248 27 210 78L229 123Z', fur) + P('M70 48L109 88L84 103Z', '#e8b1a6') + P('M270 48L231 88L256 103Z', '#e8b1a6');
        tail = P('M228 326Q312 327 298 254Q343 295 302 350Q270 384 228 350Z', fur) + P('M298 254Q323 274 317 301L291 307Q305 282 298 254Z', '#fff1dc', ns);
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
    // Independently selected features replace the species defaults.
    if (s.earStyle === 'Human') ears = '';
    if (s.earStyle === 'Pointed') ears = P('M89 142L38 109Q42 158 89 178Z',skin)+P('M251 142L302 109Q298 158 251 178Z',skin);
    if (s.earStyle === 'Feathered') ears = P('M86 130L34 92L47 147L30 159L57 179L51 196L86 174Z','#fff3df')+P('M254 130L306 92L293 147L310 159L283 179L289 196L254 174Z','#fff3df');
    if (s.earStyle === 'Floppy') ears = P('M85 79Q42 52 43 122Q38 184 70 191Q93 177 96 116Z',fur)+P('M255 79Q298 52 297 122Q302 184 270 191Q247 177 244 116Z',fur);
    if (s.tailStyle === 'None') tail = '';
    if (s.tailStyle === 'Fluffy') tail = P('M228 326Q312 327 298 254Q343 295 302 350Q270 384 228 350Z',fur);
    if (s.tailStyle === 'Curled') tail = P('M230 337Q299 352 303 306Q303 274 277 280Q253 286 270 309Q277 317 283 305Q287 330 230 318Z',fur);
    if (s.tailStyle === 'Short') tail = E(237,337,16,16,fur);
    if (s.hornStyle === 'Curved') ears += P('M105 68Q69 59 62 9Q91 38 129 36L138 69Z','#8b6c54')+P('M235 68Q271 59 278 9Q249 38 211 36L202 69Z','#8b6c54');
    if (s.hornStyle === 'Antlers') ears += line('M111 70L99 25L79 10M99 27L117 7M229 70L241 25L261 10M241 27L223 7','stroke="#8b5e3c" stroke-width="8"');
    const wc=validColor(s.wingColor,'#91c9e5'), wa=validColor(s.wingAccent,'#f2d9ed'), horn=validColor(s.hornColor,'#554753');
    const pair = art => art + `<g transform="translate(340 0) scale(-1 1)">${art}</g>`;
    const wingShapes={
      'Butterfly':P('M142 248Q94 130 17 145Q-12 185 38 229Q60 248 107 259Q13 254 30 303Q56 342 111 300L144 270Z',wc)+P('M124 249Q71 163 25 159Q35 208 124 249Z',wa)+line('M27 156L142 255M44 190L126 252M49 284L139 265M75 311L139 265','stroke-width="3"')+E(32,172,7,9,'#fff3e3'),
      'Seraph':P('M146 261Q85 205 17 153Q1 194 35 229L12 223Q19 256 57 268L31 269Q46 299 84 297L65 311Q111 326 146 278Z',wc)+line('M22 169Q58 224 110 253M35 230Q72 264 126 268M57 269L125 280M84 297L135 282','stroke-width="2" stroke="'+wa+'"'),
      'Bat':P('M145 255Q85 167 13 157L36 225Q61 203 83 266Q108 243 137 299Z',wc)+line('M13 157L145 255M36 225L145 255M83 266L145 255','stroke-width="3" stroke="'+wa+'"'),
      'Dragonfly':P('M140 251Q28 111 3 169Q-2 216 140 260Z',wc,'fill-opacity=".8"')+P('M140 260Q4 222 16 284Q37 319 140 269Z',wa,'fill-opacity=".8"')+line('M15 169L139 255M30 280L140 264','stroke-width="2"'),
      'Crystal':P('M141 260L86 145L54 173L65 215L14 190L29 254L94 282L59 313L128 306Z',wc)+P('M86 145L102 240L65 215L54 173Z',wa)+P('M14 190L94 282L29 254Z',wa)+line('M102 240L141 260L128 306M94 282L128 306')
    };
    if(wingShapes[s.wings]) back=pair(wingShapes[s.wings])+back;
    if(s.hornStyle==='Ram') fantasyHorns=pair(P('M122 69Q77 6 46 41Q21 74 57 107Q84 126 101 95Q76 104 68 83Q61 61 82 62L105 85Z',horn)+line('M65 38L77 61M45 51L68 70M40 74L68 84M54 97L78 97','stroke="#ac8b79" stroke-width="3"'));
    if(s.hornStyle==='Obsidian') fantasyHorns=pair(P('M112 76Q55 60 64 0Q87 34 123 38L137 68Z',horn)+line('M76 26L105 57','stroke="#d4c0cf" opacity=".5" stroke-width="3"'));
    if(s.hornStyle==='Botanical') fantasyHorns=pair(P('M113 76Q57 48 39 15Q89 18 137 57Z',horn)+P('M82 45Q40 45 39 15Q75 15 82 45Z','#91b781')+P('M104 53Q105 16 128 13Q139 45 104 53Z','#b3ce91'));
    if(s.hornStyle==='Butterfly') fantasyHorns=pair(P('M110 72Q35 66 39 13Q86 10 122 55Z',wc)+line('M44 18L110 65M65 20L95 56','stroke-width="3"'));
    if (s.wings === 'Feathered') back += P('M140 245Q54 184 18 195Q28 270 88 301L126 283Z','#fff3df')+P('M200 245Q286 184 322 195Q312 270 252 301L214 283Z','#fff3df');
    if (s.wings === 'Petal') back += P('M140 245Q35 145 40 235Q45 303 140 285Z','#e0b7cf')+P('M200 245Q305 145 300 235Q295 303 200 285Z','#e0b7cf');
    // All garments and body accessories use the same shoulder, waist and hip anchors.
    const bodyX = .70 + s.build * .003;
    const bodyY = 1.14 + s.height * .003;
    const leftStep = step===1?-7:step===2?3:0;
    const rightStep = step===2?-7:step===1?3:0;
    let body = `<g transform="translate(170 220) scale(${bodyX} ${bodyY}) translate(-170 -220)">`;
    // Tail root overlaps the pelvis, and stays behind every garment.
    body += `<g transform="translate(-14 -22)">${tail}</g>`;
    body += E(170,411,90,10,'#8c6958','opacity=".14" '+ns);
    for (const [x,dy] of [[123,leftStep],[181,rightStep]]) {
        body += `<g transform="translate(0 ${dy})">` + R(x,329,36,66,15,face);
        body += R(x-1,365,38,28,8,s.socks==='Dark'?'#51464e':'#fff5e5');
        if(s.shoes==='Lace boots') body += R(x-3,365,42,39,7,validColor(s.shoeColor,'#725749'))+line(`M${x+8} 371l18 9-18 9 18 9M${x+26} 371l-18 9 18 9-18 9`,'stroke="#e9c99b" stroke-width="2"');
        else if(s.shoes==='Sneakers') body += R(x-6,382,44,24,8,validColor(s.shoeColor,'#e9e0d4'))+line(`M${x+2} 387h28`);
        else if(s.shoes==='Mary Janes') body += P(`M${x-3} 381H${x+36}L${x+38} 402Q${x+22} 410 ${x-7} 403Z`,validColor(s.shoeColor,'#71554c'))+line(`M${x+2} 386h28`,'stroke="#e6c6a4" stroke-width="3"');
        else body += P(`M${x-3} 378Q${x+7} 382 ${x+22} 378L${x+36} 385L${x+38} 402Q${x+22} 414 ${x-7} 403Q${x-11} 391 ${x-3} 378Z`,validColor(s.shoeColor,'#806455'))+line(`M${x-4} 397Q${x+19} 405 ${x+36} 395`,'stroke="#c2a18a" stroke-width="2"');
        body += '</g>';
    }
    body += P('M138 213L202 213L225 321Q170 342 115 321Z',face)+P('M133 232Q105 234 95 261L77 300Q72 314 86 318Q96 321 104 307L126 279Z',face)+P('M207 232Q235 234 245 261L263 300Q268 314 254 318Q244 321 236 307L214 279Z',face)+R(151,195,38,45,14,face);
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

    const shirt = 'M137 218L111 233L91 269L112 282L128 263L124 313Q170 324 216 313L212 263L228 282L249 269L229 233L203 218Z';
    const skirt = 'M137 218L110 232L91 268L114 281L128 263L124 285L99 359Q170 380 241 359L216 285L212 263L226 281L249 268L230 232L203 218Z';
    const trousers = P('M124 300H216L220 378H182L170 333L158 378H120Z','#78665e')+line('M137 318L135 370M203 318L205 370','stroke="#c8a990" opacity=".55"');
    const trim = 'stroke="#f4d6a5" stroke-width="2"';
    if(s.clothes==='Woodland cloak') outfit=trousers+P(shirt,'#554b4e')+P('M145 215Q170 238 195 215L225 231L255 305L214 328L170 288L126 328L85 305L115 231Z',cc)+line('M115 238L99 297L126 314M225 238L241 297L214 314',trim)+E(170,244,6,7,'#d4a25f')+R(147,310,46,9,2,'#775b45');
    if(s.clothes==='Witch dress') outfit=P(skirt,'#534758')+P('M136 219L110 232L90 285L117 307L143 269L138 311L111 348L142 358L170 300L198 358L229 348L202 311L197 269L223 307L250 285L230 232L204 219L170 246Z',cc)+P('M145 218L170 240L195 218L186 248H154Z','#e5b878')+line('M99 283L117 297M241 283L223 297M119 345L140 350M200 350L221 345',trim)+E(170,273,9,7,'#ca8850')+line('M170 266v14');
    if(s.clothes==='Tailored vest') outfit=trousers+P(shirt,'#f5e8d6')+P('M137 222L170 254L203 222L218 312L182 320L170 307L158 320L122 312Z',cc)+line('M137 225L156 267L170 254L184 267L203 225')+P('M170 236L159 230L159 245L170 240L181 245L181 230Z','#865e61')+R(136,292,22,5,2,'#e0c5a3')+R(182,292,22,5,2,'#e0c5a3')+[266,280,294].map(y=>E(170,y,3,3,'#c89e63')).join('');
    if(s.clothes==='Linen tunic') outfit=trousers+P('M137 218L105 234L89 271L113 286L128 267L119 334Q170 345 221 334L212 267L227 286L251 271L235 234L203 218Z',cc)+P('M151 218L170 252L189 218L183 215L170 237L157 215Z','#f5e6ca')+line('M170 237v30M120 322Q170 331 220 322',trim)+R(122,288,96,10,3,'#8b6a4d')+R(161,286,18,14,3,'#e0af72');
    if(s.clothes==='Ruffled blouse') outfit=P('M125 302H215L238 355Q170 372 102 355Z','#927884')+P(shirt,cc)+P('M144 218Q170 245 196 218L203 237Q194 252 181 247Q170 263 159 247Q146 252 137 237Z','#fff0df')+P('M94 263L113 273L117 287L99 285L87 276Z','#fff0df')+P('M246 263L227 273L223 287L241 285L253 276Z','#fff0df')+P('M170 249L151 240L154 260L170 254L186 260L189 240Z','#a8788f')+line('M134 272L143 305M206 272L197 305M130 319L121 351M153 318L149 360M188 318L191 360M210 319L219 351','opacity=".55"');
    if(s.clothes==='Long coat') outfit=trousers+P('M137 218L110 232L89 271L112 285L128 263L110 359L158 365L170 320L182 365L230 359L212 263L228 285L251 271L230 232L203 218Z',cc)+P('M140 219L170 254L200 219L192 313H148Z','#efe0c5')+P('M140 219L128 245L156 269L148 277L170 304L170 254ZM200 219L212 245L184 269L192 277L170 304L170 254Z','#b9a38a')+R(122,315,28,10,3,cc)+R(190,315,28,10,3,cc)+[280,294,308].map(y=>E(164,y,3,3,'#d6ac65')).join('');
    if(s.clothes==='Festival kimono') outfit=P('M140 218L108 233L76 309L113 329L137 285L113 365Q170 380 227 365L203 285L227 329L264 309L232 233L200 218Z',cc)+P('M140 218L194 286L181 292L128 231Z','#f9ead1')+P('M200 218L158 271L170 284L212 231Z','#e7be9d')+R(124,281,92,22,4,'#a67787')+P('M170 291L147 278L147 305L170 297L193 305L193 278Z','#f5cbac')+line('M84 304L111 318M256 304L229 318M122 356Q170 369 218 356',trim)+flower(137,332,.8)+flower(201,342,.9);
    if(s.clothes==='Work apron') outfit=trousers+P(shirt,cc)+P('M140 227H151V271H189V227H200L220 356Q170 371 120 356Z','#e9d5b7')+R(145,294,50,33,5,'#c9aa8f')+line('M145 301H195M132 346Q170 357 208 346',trim)+flower(180,310,.8);
    if(s.clothes==='Cottage pinafore') outfit=P('M125 302H215L238 355Q170 373 102 355Z','#b57a65')+P(shirt,'#fff3ea')+P('M141 220H153V262H187V220H199L217 355Q170 372 123 355Z',cc)+P('M144 233Q170 252 196 233L192 252Q170 264 148 252Z','#f7ead8')+R(150,294,14,36,4,'#f4e7d2')+R(176,294,14,36,4,'#f4e7d2')+line('M157 225V355M183 225V355M134 342Q170 354 206 342',trim)+flower(170,312,.85);
    if(s.clothes==='Moonlace dress') outfit=P('M136 219L110 232L90 285L117 307L143 269L138 311L111 350L143 360L170 304L197 360L229 350L202 311L197 269L223 307L250 285L230 232L204 219L170 246Z',cc)+P('M124 301H216L240 360Q170 382 100 360Z','#d9c2ea')+P('M145 218L170 241L195 218L187 248H153Z','#fff0ea')+R(142,282,56,16,8,'#f9ecf7')+line('M121 325Q170 336 219 325M114 346Q170 361 226 346',trim)+[283,297,311].map(y=>E(170,y,3,3,'#f5d576')).join('')+E(170,265,10,7,'#caa2d5');
    if(s.clothes==='Ribbon cardigan') outfit=trousers+P(shirt,'#fff5e8')+P('M137 219L110 232L89 271L112 285L128 263L124 314Q170 324 216 314L212 263L228 285L251 271L230 232L203 219Z',cc)+P('M147 220L170 248L193 220L188 274H152Z','#f5ead8')+R(133,291,22,42,4,tone(cc,.88))+R(185,291,22,42,4,tone(cc,.88))+R(153,300,34,8,4,'#f1d6cf')+E(170,272,8,7,'#d9a15b')+line('M151 227L170 248L189 227M144 345Q170 356 196 345',trim);
    if(s.clothes==='Scholar uniform') outfit=P('M125 302H215L236 354Q170 372 104 354Z','#6f5d78')+P(shirt,'#fff4eb')+P('M137 222L170 255L203 222L218 308L186 320L170 305L154 320L122 308Z',cc)+P('M145 218L170 240L195 218L186 246H154Z','#ead6bf')+P('M170 240L159 234L159 247L170 243L181 247L181 234Z','#7b5462')+line('M135 226L154 266L170 255L186 266L205 226M130 334Q170 348 210 334',trim)+R(141,289,18,6,2,'#ddc4a3')+R(181,289,18,6,2,'#ddc4a3')+[267,282,297].map(y=>E(170,y,3,3,'#d9a65b')).join('');
    if(s.clothes==='Traveler coat') outfit=trousers+P('M137 218L110 232L89 271L112 285L128 263L110 359L156 365L170 324L184 365L230 359L212 263L228 285L251 271L230 232L203 218Z',cc)+P('M141 219L170 254L199 219L192 314H148Z','#efe2cf')+line('M115 250L210 327','stroke="#855f4d" stroke-width="6"')+R(197,311,28,26,5,'#b08b68');
    if(s.clothes==='Mushroom poncho') outfit=trousers+P('M92 249Q170 183 248 249L224 321Q170 347 116 321Z',cc)+P('M110 254Q170 206 230 254L219 286Q170 308 121 286Z','#fff5e4')+[122,144,170,196,218].map(x=>E(x,264,7,5,'#f6e1d7')).join('');
    // Two original starter outfits: fixed garment composition, customizable main dye.
    if(s.clothes==='Ferntrail mantle') {
        outfit=trousers+P('M137 218Q170 203 203 218L233 239L254 299L226 313L207 279L212 342Q170 360 126 342L131 279L112 313L86 299L107 239Z',cc)
          +P('M137 219Q170 248 203 219L217 238Q170 273 123 238Z',tone(cc,.78))
          +P('M125 301Q167 323 213 295L220 331Q170 354 120 335Z',tone(cc,1.12))
          +line('M119 247Q128 281 117 303M221 247Q212 281 223 303M137 327Q170 340 206 320','stroke="#ead3a2" stroke-width="3"')
          +R(130,280,80,12,3,'#80583f')+R(159,278,20,16,3,'#d9b36e')+R(164,282,10,8,1,'#80583f')
          +E(170,243,6,8,'#d9b36e')+flower(193,246,.65);
        for(let i=0;i<7;i++)outfit+=line(`M${139+i*10} ${338-Math.abs(i-3)*2}l-2 7`,'stroke="#dfc49c" stroke-width="2"');
    }
    if(s.clothes==='Dewthread tunic') {
        outfit=trousers+P('M137 219L108 235L87 286L111 305L132 269L120 347L161 356L170 332L179 356L220 347L208 269L229 305L253 286L232 235L203 219Z',cc)
          +P('M137 219L170 238L203 219L215 242L190 263L170 252L150 263L125 242Z',tone(cc,.77))
          +P('M156 253L170 264L184 253L188 329L170 344L152 329Z',tone(cc,1.14))
          +line('M132 333L160 342M180 342L208 333M94 283L111 294M246 283L229 294','stroke="#e5d2a7" stroke-width="3"')
          +R(127,282,86,11,3,'#725749')+R(162,280,16,15,3,'#d9b36e')+R(166,284,8,7,1,'#725749')
          +R(129,303,21,20,4,tone(cc,.8))+R(190,303,21,20,4,tone(cc,.8));
        for(const y of [266,276])outfit+=E(170,y,3,3,'#e3c68b');
    }
    // Modular wardrobe: each piece replaces its own silhouette, not a full-set overlay.
    const sets = {
      'Rose court':['Lace bodice','Layered skirt','Puff','#bb8397','#92677d','#f6ded7'],
      'Moon priestess':['Celestial blouse','Long skirt','Bell','#9784b9','#776c9f','#ded5ed'],
      'Forest ranger':['Embroidered vest','Cargo trousers','Long','#708b65','#756a51','#e9dac2'],
      'Royal guard':['Military jacket','Tailored trousers','Cuffed','#62738f','#514b65','#71839d'],
      'Rain traveler':['Hooded knit','Cargo trousers','Long','#769da0','#6c7778','#769da0'],
      'Bakery uniform':['Ribbon blouse','Pleated skirt','Short','#bc9576','#a28a71','#fff0db']
    };
    if(s.clothes==='Mix & match'||sets[s.clothes]) {
      const [top,lower,sleeve,tc0,bc0,sc0]=sets[s.clothes]||[s.top,s.lower,s.sleeve,s.topColor,s.lowerColor,s.sleeveColor];
      const tc=validColor(tc0,'#839578'),bc=validColor(bc0,'#78677b'),sc=validColor(sc0,'#f1dfce');
      const edge='stroke="#f0d6a8" stroke-width="2"';
      outfit='';
      if(lower.includes('skirt')) {
        const hem=lower==='Long skirt'?375:lower==='Layered skirt'?359:348;
        outfit+=P(`M124 302H216L240 ${hem}Q170 ${hem+18} 100 ${hem}Z`,bc)+P(`M132 310L119 ${hem-2}L143 ${hem+5}L153 313Z`,tone(bc,1.13))+P(`M187 313L197 ${hem+5}L221 ${hem-2}L208 310Z`,tone(bc,.82))+line(`M111 ${hem-7}Q170 ${hem+7} 229 ${hem-7}`,edge);
        if(lower==='Layered skirt')outfit+=P('M124 304H216L229 335Q170 351 111 335Z',tone(bc,1.22))+line('M115 331Q170 344 225 331',edge);
      } else {
        const hem=lower==='Shorts'?351:378;
        outfit+=P(`M124 302H216L220 ${hem}H182L170 333L158 ${hem}H120Z`,bc)+line(`M137 316L135 ${hem-5}M203 316L205 ${hem-5}`,'stroke="#e5d1b5" opacity=".55"')+R(122,307,96,9,3,tone(bc,.75))+R(160,306,20,11,2,'#cda36b');
        if(lower==='Cargo trousers')outfit+=R(122,337,24,22,4,tone(bc,1.1))+R(194,337,24,22,4,tone(bc,1.1));
      }
      const sleevePaths={Short:'M137 220L109 233L91 267L113 280L132 253Z',Long:'M137 220L109 233L79 301L101 311L132 253Z',Puff:'M137 220Q104 214 91 243Q79 267 113 280L132 253Z',Bell:'M137 220L109 233L76 298Q91 318 112 308L132 253Z',Cuffed:'M137 220L109 233L79 298L102 309L132 253Z'};
      if(sleevePaths[sleeve]){const sp=sleevePaths[sleeve];outfit+=P(sp,sc)+`<g transform="translate(340 0) scale(-1 1)">${P(sp,sc)}</g>`;if(sleeve==='Cuffed'||sleeve==='Long')outfit+=line('M82 294L104 303M258 294L236 303',edge);}
      outfit+=P('M137 218L151 213L170 228L189 213L203 218L212 259L216 304Q170 316 124 304L128 259Z',tc)+P('M139 229L150 244L144 295L130 302L134 262Z',tone(tc,.84))+P('M201 229L190 244L196 295L210 302L206 262Z',tone(tc,1.12));
      if(top==='Embroidered vest'||top==='Military jacket')outfit+=P('M150 215L170 247L190 215L185 299H155Z','#f5e6ce')+line('M143 220L156 255L170 247L184 255L197 220',edge)+[264,278,292].map(y=>E(170,y,3,3,'#d9b174')).join('');
      if(top==='Lace bodice'||top==='Ribbon blouse'||top==='Celestial blouse')outfit+=P('M144 217Q170 245 196 217L201 234Q193 249 181 240Q170 255 159 240Q147 249 139 234Z','#fff0e4')+P('M170 244L151 237L154 257L170 251L186 257L189 237Z','#c68d9e')+line('M150 270L145 300M190 270L195 300',edge);
      if(top==='Hooded knit')outfit+=P('M136 221Q170 201 204 221L192 246Q170 257 148 246Z',tone(tc,.83))+R(146,276,48,20,7,tone(tc,1.15))+line('M158 243v25M182 243v25',edge);
      if(top==='Embroidered vest'||top==='Celestial blouse'||top==='Lace bodice')for(const x of [139,201])outfit+=line(`M${x} 289q-7-12 0-22q7 12 0 22`,edge)+flower(x,267,.6);
      outfit+=line('M129 300Q170 310 211 300',edge);
    }
    if(artMode!=='classic') outfit=outfit.split(`fill="${cc}"`).join(`fill="url(#${id}cloth)"`);
    // No secondary scaling: clothing follows the exact same transform as the body.
    body += outfit;
    if(s.clothes!=='Mix & match' && !sets[s.clothes] && s.bottoms && s.bottoms !== 'Matching outfit') {
        const bottom = s.bottoms === 'Skirt' ? 'M124 304H216L238 354Q170 370 102 354Z' : s.bottoms === 'Trousers' ? 'M124 304H216L220 380H181L170 331L159 380H120Z' : 'M124 304H216L224 351L180 356L170 328L160 356L116 351Z';
        // Full-length dresses and coats retain their original lower silhouette.
        if(!['Garden dress','Witch dress','Festival kimono','Long coat','Work apron'].includes(s.clothes)) body += P(bottom,'#937465');
    }
    if(s.outerwear && s.outerwear!=='None') {
        const oc=validColor(s.outerColor,'#78845a');
        if(s.outerwear==='Embroidered cape') body+=P('M137 218L114 230L86 311L119 327L143 258L170 248L197 258L221 327L254 311L226 230L203 218L170 242Z',oc)+line('M92 304L119 317L143 252M248 304L221 317L197 252','stroke="#dfc494" stroke-width="3"')+E(170,246,6,6,'#dcb67d')+flower(115,301,.65)+flower(225,301,.65);
        if(s.outerwear==='Short shawl') body+=P('M138 217Q170 231 202 217L236 267L210 281L170 259L130 281L104 267Z',oc)+line('M111 264L130 273L170 251L210 273L229 264','stroke="#eed5a9" stroke-width="3"')+E(170,252,5,5,'#e1b877');
        if(s.outerwear==='Open coat') body+=P('M138 219L108 235L89 273L112 284L126 263L110 360L153 366L157 244Z',oc)+P('M202 219L232 235L251 273L228 284L214 263L230 360L187 366L183 244Z',oc)+line('M128 245L148 269L139 290M212 245L192 269L201 290M117 350L147 356M223 350L193 356','stroke="#e2c8a3" stroke-width="2"');
    }
    if (s.accessory === 'Satchel' || s.extraAccessory === 'Satchel')
        body += P('M134 226L220 298L213 306L128 235Z', '#b38a66') + R(200, 292, 42, 39, 9, '#b38a66') + P('M200 300Q220 317 242 300V293H200Z', '#caa27c') + E(221, 306, 4, 4, '#f9e6ce');
    if (s.accessory === 'Scarf' || s.extraAccessory === 'Scarf')
        body += P('M142 211Q170 225 198 211L201 233Q171 244 139 233Z', '#dba99c') + P('M186 233L206 232L207 278L192 269Z', '#dba99c');
    body += "</g>"; // Close the body-proportion transform before drawing the head.
    const baseEars = E(75, 159, 20, 24, face) + E(265, 159, 20, 24, face) + line('M66 158Q78 145 83 165M274 158Q262 145 257 165', 'stroke="#c28d79" stroke-width="2"');
    const useHumanEars = s.earStyle === 'Human' || (s.earStyle === 'Species default' && s.species === 'Human');
    let head = useHumanEars ? baseEars : ears;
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
    for(const name of ['Comet fringe','Asymmetric sweep','Wild wolf']) frontPaths[name]=hs[name];
    if (!animal || s.species === 'Hybrid') {
        const frontShape = frontPaths[s.frontHair] || ((s.hair === 'Braids' && (!s.frontHair || s.frontHair === 'Matching style')) ? frontPaths['Curtain bangs'] : (s.hair !== 'None' ? hs[s.hair] : ''));
        front = frontShape ? P(frontShape, H, 'stroke-width="1.2"') : '';
        if (backStyle === 'Braids') {
            // Braids are anchored behind the head at the sides; no face overlay.
            for (const [x,sign] of [[72,-1],[268,1]]) {
              back += P(`M${x} 120Q${x+sign*24} 146 ${x+sign*10} 182L${x+sign*3} 204L${x-sign*12} 183Z`,H);
              for(let j=0;j<7;j++){
                const y=181+j*17, cx=x+sign*(9+j*.7), w=14-j*.9;
                back+=P(`M${cx-w} ${y-10}Q${cx+sign*15} ${y-13} ${cx+w} ${y+3}Q${cx} ${y+16} ${cx-w} ${y-10}Z`,H)+line(`M${cx-w+3} ${y-6}Q${cx} ${y-3} ${cx+w-4} ${y+4}`,'stroke="#fff0df" opacity=".45" stroke-width="2"');
              }
              back+=R(x+sign*13-10,289,20,7,3,'#d9a1b5')+P(`M${x+sign*13-8} 296Q${x+sign*13+13} 302 ${x+sign*13} 315Z`,H);
            }
        }
        if (s.addOnHair === 'Ahoge') front += line('M168 54Q163 33 173 23Q183 35 177 54', 'stroke="'+H+'" stroke-width="6"') + line('M170 55Q166 36 174 27', 'stroke="#fff0df" opacity=".35" stroke-width="2"');
        if (s.addOnHair === 'Side locks') front += P('M81 112Q63 151 66 214Q78 233 93 210Q88 160 102 132Z', H) + P('M259 112Q277 151 274 214Q262 233 247 210Q252 160 238 132Z', H);
        if (s.addOnHair === 'Ribbon clip') front += P('M229 96L206 79Q199 98 209 114L229 104L249 114Q261 96 250 79Z', '#f3c8da') + E(229, 98, 6, 6, '#fff4f5');
        if (s.addOnHair === 'Mini braid') {for(let j=0;j<6;j++){const y=135+j*14;back+=P(`M264 ${y-8}Q290 ${y-10} 286 ${y+5}Q273 ${y+14} 264 ${y-8}Z`,H)+line(`M268 ${y-4}L281 ${y+4}`,'stroke="#fff0df" opacity=".4"');}back+=R(266,210,19,6,3,'#d6a0b7');}
    }
    else {
        front = P('M128 78Q142 53 167 70Q184 46 207 73Q188 90 176 81Q151 99 128 78Z', hc) + line('M147 72L158 77M182 69L191 73', 'opacity=".35"');
    }
    if(artMode!=='classic' && (s.hair!=='None' || (s.frontHair && s.frontHair!=='Matching style'))) {
        const shape=frontPaths[s.frontHair] || (s.hair==='Braids'?frontPaths['Curtain bangs']:(s.hair!=='None'?hs[s.hair]:''));
        if(shape){
        g=g.replace('</defs>',`<clipPath id="${id}strand"><path d="${shape}"/></clipPath></defs>`);
        if(s.hairPattern==='Streaks') front+=`<g clip-path="url(#${id}strand)">`+P('M155 30Q205 70 150 151L172 165Q228 82 175 30Z',validColor(s.hairAccent,'#e6d8f5'),ns)+'</g>';
        // Filled, tapered locks: no repeated strand strokes.
        const locks=[
          ['M161 34C110 29 77 62 67 99Q53 126 37 135Q96 145 123 96Q143 57 161 34Z','M143 43Q102 45 82 83Q111 69 126 61Z'],
          ['M169 35Q129 35 109 81Q99 108 83 146Q123 133 146 93Q159 66 169 35Z','M153 45Q127 54 118 79L131 69Q147 60 153 45Z'],
          ['M172 33Q137 63 145 100Q148 127 135 151Q169 137 179 104Q191 66 172 33Z','M170 48Q151 70 154 89Q166 84 176 74Q177 60 170 48Z'],
          ['M174 33Q215 35 225 80Q231 116 216 149Q193 130 185 95Q178 64 174 33Z','M185 45Q210 54 216 79L202 71Q194 63 185 45Z'],
          ['M180 36Q245 23 267 80Q279 111 302 124Q262 136 239 103Q224 62 180 36Z','M208 43Q245 48 257 75Q239 62 223 57Z']
        ];
        front+=`<g clip-path="url(#${id}strand)">`+locks.map(([lock,shine],i)=>{
          const col=s.hairPattern==='Split'&&i>2?validColor(s.hairAccent,'#e6d8f5'):hc;
          return P(lock,tone(col,i%2?.77:.88),'stroke="none" opacity=".55"')+P(shine,tone(col,1,65),'stroke="none" opacity=".74"');
        }).join('')+'</g>';

        }
    }
    if(direction!==3 && (s.hair!=='None' || (s.frontHair && s.frontHair!=='Matching style') || (s.addOnHair && s.addOnHair!=='None')))head += front;
    const headBeforeFace = head;
    let eyeShape = s.expression === 'Happy' ? 'Happy' : s.expression === 'Sleepy' ? 'Sleepy' : s.eyes;
    const eyeColors = [ecL, ecR];
    [126, 214].forEach((x, idx) => {
        if ((direction===1 && idx===1)||(direction===2 && idx===0)||direction===3) return;
        const iris = eyeColors[idx];
        head += line(s.brows === 'Angled' ? `M${x - 14} 134l26 -6` : s.brows === 'Straight' ? `M${x - 13} 131h26` : `M${x - 13} 134q13 -8 26 0`, 'stroke="#806455" stroke-width="3"');
        if (eyeShape === 'Happy' || eyeShape === 'Sleepy') {
            head += line(`M${x - 16} 158q16 ${eyeShape === 'Happy' ? -20 : 10} 32 0`, 'stroke-width="3.5"');
            if (eyeShape === 'Sleepy') head += line(`M${x - 14} 165q14 6 28 0`, 'stroke="#a98188" stroke-width="1.4"');
            return;
        }
        const cfgs = {
            Round: {rx: 17, ry: 12, topY: 145, botY: 171, rot: 0},
            Almond: {rx: 19, ry: 10, topY: 148, botY: 167, rot: -4},
            Sparkly: {rx: 17, ry: 14, topY: 142, botY: 173, rot: 0},
            Droopy: {rx: 17, ry: 11, topY: 149, botY: 169, rot: 6}
        };
        const cfg = cfgs[eyeShape] || cfgs.Round;
        const pupil = s.pupilStyle || 'Oval';
        const clip = `${id}eye${idx}`;
        head += `<defs><clipPath id="${clip}"><ellipse cx="${x}" cy="160" rx="${cfg.rx}" ry="${cfg.ry}" transform="rotate(${cfg.rot} ${x} 160)" /></clipPath><linearGradient id="${clip}i" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#2d2430"/><stop offset="60%" stop-color="${iris}"/><stop offset="100%" stop-color="${iris}"/></linearGradient></defs>`;
        head += `<ellipse cx="${x}" cy="160" rx="${cfg.rx}" ry="${cfg.ry}" transform="rotate(${cfg.rot} ${x} 160)" fill="#fffaf5" stroke="#8f6b67" stroke-width="1.2"/>`;
        head += `<g clip-path="url(#${clip})">`;
        head += E(x, 161, cfg.rx - 3, cfg.ry + 2, `url(#${clip}i)`, ns);
        head += E(x, 164, cfg.rx - 6, cfg.ry - 2, iris, 'opacity=".35" ' + ns);
        const pc=validColor(s.pupilColor,'#382939'), ac=validColor(s.irisAccent,'#e6c5ef');
        head += E(x,166,cfg.rx-5,5,ac,'opacity=".6" '+ns);
        for(let j=0;j<12;j++){const a=j*Math.PI/6;head+=line(`M${x+Math.cos(a)*9} ${160+Math.sin(a)*7}L${x+Math.cos(a)*14} ${160+Math.sin(a)*11}`,'stroke="'+ac+'" stroke-width=".9" opacity=".6"');}
        const star=(r)=>Array.from({length:8},(_,i)=>{const a=i*Math.PI/4-Math.PI/2,rr=i%2?r*.33:r;return `${i?'L':'M'}${x+Math.cos(a)*rr} ${160+Math.sin(a)*rr}`}).join('')+'Z';
        if(pupil==='Star') head+=P(star(11),pc,ns);
        else if(pupil==='Cross')head+=R(x-2,150,4,20,1,pc,ns)+R(x-9,158,18,4,1,pc,ns);
        else if(pupil==='Gem')head+=P(`M${x} 149L${x+8} 160L${x} 171L${x-8} 160Z`,pc,ns);
        else if(pupil==='Moon')head+=P(`M${x+5} 150Q${x-16} 155 ${x-5} 169Q${x+2} 175 ${x+9} 164Q${x-3} 167 ${x+5} 150Z`,pc,ns);
        else if(pupil==='Spiral')head+=line(`M${x+10} 160c0 13-20 13-20 0s17-12 17 0s-12 8-12 0s7-5 7 0`,'stroke="'+pc+'" stroke-width="2.3"');
        else if(pupil==='Flower'){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;head+=E(x+Math.cos(a)*5,160+Math.sin(a)*5,3.5,3.5,pc,ns);}}
        else if(pupil==='Sunburst'){head+=E(x,160,4,4,pc,ns);for(let i=0;i<8;i++){const a=i*Math.PI/4;head+=line(`M${x+Math.cos(a)*6} ${160+Math.sin(a)*6}L${x+Math.cos(a)*10} ${160+Math.sin(a)*10}`,'stroke="'+pc+'" stroke-width="2"');}}
        else head += pupil==='Slit'?E(x,160,2.6,9,pc,ns):pupil==='Horizontal'?R(x-8,157,16,5,1,pc,ns):pupil==='Heart'?P(`M${x} 167q-8-8-3-10q3-2 5 1q2-3 5-1q5 2-7 10Z`,pc,ns):E(x,160,4.5,8,pc,ns);

        head += E(x-5,154,4.2,5.4,'#fffdf7','opacity=".96" '+ns) + E(x+3,166,2.1,2.1,'#fff4ea',ns);
        if (eyeShape === 'Sparkly') head += P(`M${x+9} 148l2 5 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1Z`, '#fff7e7', ns);
        head += `</g>`;
        head += line(`M${x - cfg.rx} 160Q${x} ${cfg.topY} ${x + cfg.rx} ${160 + (cfg.rot > 0 ? 2 : 0)}`, 'stroke="#3f313c" stroke-width="4.6"');
        head += line(`M${x - cfg.rx + 2} 167Q${x} ${cfg.botY} ${x + cfg.rx - 2} 166`, 'stroke="#a7858a" stroke-width="1.3"');
        head += line(`M${x + cfg.rx - 3} 157l6 ${eyeShape === 'Droopy' ? 5 : -3}`, 'stroke="#3f313c" stroke-width="2.2"');
    });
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
    if(s.faceMark==='Crystal tears') head+=E(126,181,6,3,'#a8e7eb')+E(214,181,6,3,'#a8e7eb')+P('M214 186Q203 204 214 207Q225 204 214 186Z','#bce7f1');
    if(s.faceMark==='Celestial') head+=P('M101 178l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z','#e8bd79')+P('M239 178l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z','#e8bd79');
    if(s.faceMark==='Blush lines') for(const x of [99,107,115,225,233,241]) head+=line(`M${x} 178l-3 8`,'stroke="#ca797d" stroke-width="1.5"');
    const faceDetailsEnd = head.length;
    if (s.accessory === 'Round glasses' || s.extraAccessory === 'Round glasses')
        head += E(126, 160, 23, 19, '#fff8ef', 'fill-opacity=".08" stroke-width="3.5"') + E(214, 160, 23, 19, '#fff8ef', 'fill-opacity=".08" stroke-width="3.5"') + line('M149 160Q170 150 191 160M103 155L77 146M237 155L263 146', 'stroke-width="3"');
    if (s.accessory === 'Bow' || s.extraAccessory === 'Bow')
        head += P('M231 94L208 77Q200 99 211 115L231 103L252 115Q264 96 253 77Z', '#c2a4d8') + E(231, 99, 7, 7, '#f7c8b2');
    if (s.accessory === 'Flower clip' || s.extraAccessory === 'Flower clip')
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
    if (s.accessory === 'Monocle' || s.extraAccessory === 'Monocle')
        head += E(126, 160, 22, 19, '#fff8ef', 'fill-opacity=".08" stroke-width="3.5"') + line('M148 157Q168 151 185 159M123 182Q121 199 115 214', 'stroke-width="3"');
    if (s.accessory === 'Cat-ear glasses' || s.extraAccessory === 'Cat-ear glasses')
        head += E(126, 160, 23, 19, '#fff8ef', 'fill-opacity=".08" stroke-width="3.5"') + E(214, 160, 23, 19, '#fff8ef', 'fill-opacity=".08" stroke-width="3.5"') + line('M149 159H191', 'stroke-width="3"') + P('M101 132l14-13 12 15M199 134l15-15 15 14', 'none', 'stroke-width="3"');
    if (s.accessory === 'Star clip' || s.extraAccessory === 'Star clip')
        head += P('M228 96l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z', '#f2d377');
    if (s.accessory === 'Eye mask' || s.extraAccessory === 'Eye mask')
        head += R(98, 143, 144, 34, 16, '#ceb7e9') + E(132, 160, 18, 10, '#fff', ns) + E(208, 160, 18, 10, '#fff', ns) + line('M98 156Q80 152 70 146M242 156Q260 152 270 146');
    if (s.accessory === 'Bandage' || s.extraAccessory === 'Bandage')
        head += R(224, 188, 26, 12, 4, '#f0ddbe') + line('M229 192h16M237 188v12', 'stroke="#caa985" stroke-width="1.2"');
    if(direction===3){
        const hasHair=s.hair!=='None'||(s.frontHair&&s.frontHair!=='Matching style')||(backStyle!=='None'&&backStyle!=='None');
        head=headBeforeFace + (hasHair?P('M78 129Q61 52 170 34Q279 52 262 129L259 182Q243 226 170 231Q97 226 81 182Z',H)+P('M155 44Q101 65 94 137Q97 184 119 208Q105 139 155 44Z',tone(hc,.83),ns)+P('M180 44Q238 65 247 137Q244 184 222 208Q235 139 180 44Z',tone(hc,.83),ns): '') + head.slice(faceDetailsEnd);
    }
    head += fantasyHorns;
    if(direction===1||direction===2){
        head=`<g transform="translate(170 0) scale(.84 1) translate(-170 0)">${head}</g>`;
    }
    
    const motion=0;
    const actor = `<g transform="translate(${motion} 0)">${back}${body}<g transform="translate(170 220) scale(.88 .94) translate(-170 -220)">${head}</g></g>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view === 'face' ? '-65 -100 470 420' : '-65 -85 470 600'}" role="img" aria-label="${esc(s.species)} character">${g}<g stroke="${ink}" stroke-width="${artMode==='classic'?2.7:artMode==='atelier'?1.9:2.3}" stroke-linecap="round" stroke-linejoin="round">${actor}</g></svg>`;
}
function flower(x, y, k) { let a = ''; for (let i = 0; i < 5; i++) {
    let t = i * Math.PI * 2 / 5;
    a += E(x + Math.cos(t) * 7 * k, y + Math.sin(t) * 7 * k, 5 * k, 5 * k, '#f7d5bd', 'stroke-width="1"');
} return a + E(x, y, 3.5 * k, 3.5 * k, '#d8a15b', 'stroke-width="1"'); }
