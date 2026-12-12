// Run with Node to regenerate the self-contained README illustration.
// No account data or network access is needed.
import { readFileSync, writeFileSync } from 'node:fs';

const asset = name => new URL('./assets/' + name, import.meta.url);
const font = readFileSync(asset('display.woff2')).toString('base64');
let seed = 12345;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const repeat = (count, f) => Array.from({length:count}, (_,i) => f(i)).join('');
const int = Math.round;

// Subdivide a ridge into smaller rocky outcrops, then plant the nearer slopes.
function ridge(points, colour, depth, trees = 0) {
	const heights = [];
	function split(x,y,u,v,rough) {
		if (u - x < 3) {
			heights.push([x, int(y)]);
			return;
		}
		const mid = int((x+u)/2), h = (y+v)/2 + (rand()-.5)*rough;
		split(x,y,mid,h,rough*.62);
		split(mid,h,u,v,rough*.62);
	}
	for (let i=1; i<points.length; i++) split(...points[i-1], ...points[i], depth);
	heights.push(points.at(-1));
	const forest = trees ? heights.map(([x,y]) => {
		if (rand() < .42) return '';
		const h = int(trees*(rand() + .2));
		return `<use href="#fir" transform="translate(${x} ${y+3}) scale(${h/100})"/>`;
	}).join('') : '';
	return `<g fill="${colour}"><path d="M${heights.join(' ')}V360H0Z"/>${forest}</g>`;
}

function keep(x, y, w, h) {
	const top = y - h;
	const roof = top - w * 1.8;
	return `<g fill="#22142d"><path d="M${x} ${y}v-${h}h-3l${w/2+3} -${w*1.8}l${w/2+3} ${w*1.8}h-3v${h}Z"/>
	<path stroke="#281531" d="M${x+w/2} ${roof}v-13"/>
	<path fill="#db554e" d="M${x+w/2} ${roof-13}l15 3 -15 2Z"/>
	<path stroke="#ffb16e" fill="none" d="M${x} ${y}v-${h}h-3l${w/2+3} -${w*1.8}"/>
	${repeat(int(h/12), i=>`<path d="M${x+3} ${top+4+i*11}v4m4 -4v4" stroke="#ffbb67" opacity="${rand()>.4?1:.28}"/>`)}</g>`;
}

const sky = repeat(120, i => {
	const x=int(rand()*860),y=int(rand()*166);
	if(x<423 && y>42) return '';
	return `<circle cx="${x}" cy="${y}" r="${i%11===0?1.4:.7}" fill="#fff6d6"/>`;
});
const embers = repeat(42, i => `<circle class="ember" style="animation-delay:-${i*.8}s" cx="${int(rand()*860)}" cy="${int(285+rand()*120)}" r="${i%3===0?1.8:1}" fill="#ffba64"/>`);
const clouds = repeat(29, () => `<path d="M${int(408+rand()*455)} ${int(65+rand()*139)}l${int(rand()*130)} -4 30 2Z" fill="#ffd09a"/>`);
const castle = [[682,221,11,41],[698,215,18,70],[714,208,13,53],[730,209,22,99],[751,217,16,59],[773,202,12,46]].map(p=>keep(...p)).join('');
const far = ridge([[0,160],[90,230],[233,209],[364,246],[474,154],[531,226],[581,169],[630,230],[835,133],[860,188]],'#a94856',44);
const mid = ridge([[0,185],[192,208],[350,263],[443,210],[557,269],[647,233],[758,174],[860,201]],'#713151',32,10);
const coast = ridge([[0,180],[220,248],[290,237],[500,292],[608,261],[710,225],[753,200],[860,171]],'#402044',28,17);
const land = ridge([[0,221],[169,263],[246,262],[385,327],[488,351],[571,322],[652,268],[696,211],[761,199],[860,239]],'#21142e',18,10);
const close = ridge([[0,256],[106,268],[212,265],[291,290],[356,292],[433,354],[566,363],[680,319],[760,262],[860,204]],'#100f22',25,32);

const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 360" width="860" height="360" role="img" aria-label="Christopher. A rabbit watches the sunset over a mountain fortress.">
<style>
@font-face{font-family:Vale;src:url(data:font/woff2;base64,${font}) format('woff2')}
.ember{animation:rise 8s linear infinite}
@keyframes rise{0%{opacity:0}25%{opacity:1}100%{transform:translate(34px,-118px);opacity:0}}
.stars{animation:pulse 4s ease-in-out infinite alternate}@keyframes pulse{to{opacity:.25}}
.clouds{animation:wind 24s linear infinite alternate}@keyframes wind{to{transform:translateX(-54px)}}
.ear{transform-origin:327px 249px;animation:listen 7s ease-in-out infinite}@keyframes listen{0%,74%,83%,100%{transform:rotate(0deg)}78%{transform:rotate(-19deg)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
<radialGradient id="sky" cx=".73" cy=".57" r=".62" gradientTransform="translate(0 -.34) scale(1 1.6)">
<stop stop-color="#ffdc86"/><stop offset=".23" stop-color="#ed7857"/><stop offset=".46" stop-color="#8b3a58"/><stop offset=".75" stop-color="#341f42"/><stop offset="1" stop-color="#131329"/></radialGradient>
<linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fff9d9"/><stop offset="1" stop-color="#f9b562"/></linearGradient>
<path id="fir" d="M0 -100L-9 -61L-5 -65L-15 -38L-9 -41L-21 -11L-16 -15L-23 0H23L13 -23L19 -18L8 -48L14 -43L4 -68L8 -65Z"/>
<clipPath id="view"><rect width="860" height="360" rx="14"/></clipPath>
</defs>
<g clip-path="url(#view)">
<rect width="860" height="360" fill="url(#sky)"/>
<g class="stars">${sky}</g>
<circle cx="617" cy="155" r="88" fill="#fff2b4"/><circle cx="617" cy="155" r="96" fill="none" stroke="#ffc389" opacity=".7"/>
<circle cx="617" cy="155" r="105" fill="none" stroke="#ffd38a" stroke-dasharray="1 6"/>
<g class="clouds" opacity=".55">${clouds}</g>
${far}${mid}${coast}${castle}
<path fill="#22142d" d="M680 223v-20h30v-26h39v12h36v35z"/>
<path fill="#ffba75" d="M719 220v-16q6 -14 12 0v16Z"/>
${land}
<path d="M726 218Q680 246 673 266T592 317L620 306Q705 249 688 250Z" fill="#c85a55" opacity=".42"/>
<g fill="#130e20"><path d="M499 137q10 -3 16 2q4 -8 15 -9q-11 4 -14 14q-6 -6 -17 -7M538 118q6 -2 11 1q3 -6 11 -6q-7 3 -10 10q-5 -4 -12 -5M565 144q6 -2 11 1q3 -6 11 -6q-7 3 -10 10q-5 -4 -12 -5"/></g>
${close}
<g fill="#100f22"><path d="M223 360V269L275 277L320 286L361 283L389 289L364 298L359 314L387 360Z"/>
<path class="ear" d="M325 251Q301 212 310 211Q318 206 330 251Z"/>
<path d="M329 253Q327 208 337 211Q344 213 333 254Z"/>
<path stroke="#fcb56f" stroke-width="1.4" d="M304 290Q302 265 321 256Q315 240 332 242Q341 242 344 253L350 257Q348 264 339 264Q345 273 341 285L351 290"/>
<circle cx="304" cy="277" r="7"/><circle cx="338" cy="252" r="1.4" fill="#ffe49a"/>
<use href="#fir" transform="translate(812 320) scale(1.5)"/><use href="#fir" transform="translate(855 300) scale(2.2)"/>
<use href="#fir" transform="translate(12 285) scale(1.3)"/></g>
${embers}
<text x="43" y="132" fill="url(#gold)" font-family="Vale,Georgia,serif" font-size="83">Christopher</text>
<path stroke="#d6996d" d="M47 160H192M221 160H366"/><path fill="#ffd67e" d="M206 152l5 8 -5 8 -5 -8Z"/>
<text x="46" y="199" fill="#fff3db" font-family="Georgia,serif" font-size="22" letter-spacing="1">Backend engineer &amp; game modder</text>
</g></svg>\n`;
writeFileSync(asset('valley.svg'), art);
