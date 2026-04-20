/**
 * [Exc40]{@link https://github.com/questionable-developing/exc40}
 *
 * @version 0.1
 * @author questionable-developing [https://github.com/questionable-developing]
 * @copyright questionable-developing 2026
 * @license CC BY-NC-SA 4.0 [https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode.en]
 *
 * A fast card search engine.
 * If a different license is required (e.g. for commercial use), please contact me (e.g. via github).
 */

window.ADVANCED_FORMATING = true;
window.CARD_DB_VERSION = JSON.parse(localStorage.getItem('card_db_version') || '{}');
window.CARD_DB_VERSION_ONLINE = null;

window._start = Date.now();

window._sRes = {};
window._lastRes = null;

function init(){
	window._lastRes = null;
	addEventListener('scroll', loadImages);
	addEventListener('resize', loadImages);
	addEventListener('popstate', e => {
		window._start = Date.now();
		searchFromUrl();
	});
	
	
	searchbox.addEventListener('submit', e => {
		e.preventDefault();
		e.stopPropagation();
		history.pushState({}, null, '?s=' + encSearch(searchfield.value));
		window._start = Date.now();
		search(searchfield.value)
		return false;
	});
	
	searchFromUrl();
	
	
	updatedbbutton.addEventListener('click', async e => {
		e.disabled = true;
		if(await loadDB()){
			window._sRes = {};
			window._lastRes = {};
			
			window._start = Date.now();
			search(searchfield.value)
		}
		e.disabled = false;
	})
	
	
	if(window.CARD_DB_VERSION?.version)
		chkDBVersion();
	else{
		let bOk = document.createElement('input');
		bOk.type = 'button';
		bOk.value = 'I understand and accept.';
		bOk.addEventListener('click', e => {
			document.querySelector('.noticeoverlay')?.remove();
		})
		let bNop = document.createElement('input');
		bNop.type = 'button';
		bNop.value = 'No thanks.';
		bNop.addEventListener('click', e => {
			document.location = 'https://github.com/questionable-developing/yet-another-ygo-card-database';
		});
		
		document.body.append(
			newElement('div', [
				newElement('div', [
					newElement('h2', 'Welcome to Exc40'),
					'This is a fast search engine.',
					newElement('br'),
					'However, to generate such fast search results, all processing is handled locally on the user side and the card database needs to be downloaded once during the first search.', 
					newElement('br'),
					'This may take a while, depending on your internet connection, but future searches can then use the already stored database. ',
					newElement('br'),
					newElement('br'),
					newElement('i', 'The database will need about 50MB of diskspace.'),
					newElement('br'),
					'(This space is automatically allocated using the browser and can be freed using browser options.)',
					newElement('br'),
					newElement('br'),
					newElement('span', [bOk, bNop])
				])
			], 'noticeoverlay')
		)
	}
}

function searchFromUrl(){
	const params = Object.fromEntries(document.location.search.substr(1).split('&').map(p => {
		const loc = p.indexOf('=');
		if(loc > -1)
			return [p.substr(0, loc), decodeURIComponent(p.substr(loc+1).replaceAll('+', ' '))];
		return [p, 1]
	}));
	
	if(params.s){
		searchfield.value = params.s;
		if(window.CARD_DB_VERSION?.version)
			search(params.s);
	}else{
		meta.innerHTML =
		results.innerHTML = '';
	}
}

function encSearch(search){
	return encodeURIComponent(search).replaceAll('%20', '+')
}

async function chkDBVersion(){
	window.CARD_DB_VERSION_ONLINE ||= (await import('./dbversion.json', {with: {type: 'json'}})).default;
	
	if((window.CARD_DB_VERSION?.updated || 0) < window.CARD_DB_VERSION_ONLINE.updated){
		updatereason.append(`Version ${window.CARD_DB_VERSION_ONLINE.version} has been released` + (window.CARD_DB_VERSION_ONLINE.reason ? '.' : ': ' + window.CARD_DB_VERSION_ONLINE.reason));
	}
}

async function loadDB(){
	results.innerHTML = 'Loading DB...';
	
	const online = window.CARD_DB_VERSION_ONLINE || (await import('./dbversion.json', {with: {type: 'json'}})).default;
	window.CARD_DB = (await import('./cards.min.json', {with: {type: 'json'}})).default;
	results.innerHTML = '';
	if(window.CARD_DB){
		try{
			putIDBEntry('card_db', window.CARD_DB); // no need to wait;
		}catch(ex){
			console.error(ex)
		}
		window.CARD_DB_VERSION = {
			updated: online.updated,
			version: online.version,
		}
		localStorage.setItem('card_db_version', JSON.stringify(window.CARD_DB_VERSION));
		updatereason.innerHTML = '';
		return true;
	}else{
		alert('Failed to load card db');
		return false;
	}
}

async function search(what, forcePrep){
	meta.innerHTML = '';
	results.innerHTML = 'Searching...';
	document.body.scrollIntoView();
	let res = window._sRes[what];
	if(!res){
		if(!window.CARD_DB){
			window.CARD_DB = await getIDBEntry('card_db');
			if(!window.CARD_DB){
				if(!await loadDB())
					return;
			}
			results.innerHTML = 'Searching...';
		}
		if(!window.CARD_DB.cards[0]._lc){
			window.CARD_DB.cards.forEach(c => {
				c._lc = {
					attribute: c.attribute?.toLowerCase(),
					eff: c.eff?.toLowerCase(),
					flavor: c.flavor?.toLowerCase(),
					name: c.name?.toLowerCase(),
					name_jp_rom: c.name_jp_rom?.toLowerCase(),
					name_jp_tl: c.name_jp_tl?.toLowerCase(),
					name_jp_rom_base: c.name_jp_rom_base?.toLowerCase(),
					name_jp_tl_base: c.name_jp_tl_base?.toLowerCase(),
					subtypes: (Array.isArray(c.subtypes) ? c.subtypes : c.subtypes = [c.subtypes]).map(t => t.toLowerCase()),
					type: c.type?.toLowerCase(),
					attr: c.attribute?.toLowerCase(),
				}
			})
		}
		let searchStr = what.toLowerCase(), search, any = null;
		let setSearch = [];
		if(searchStr[0] == '?'){
			const cid = searchStr.substr(1);
			search = [n => (n.cid == cid)];
		}else if(searchStr[0] == '!'){
			const name = searchStr.substr(1);
			search = [n => (n._lc.name == name || n.name_jp == name || n.password == name)];
		}else{
			search = [];
			searchStr.split(/((?: |^)-?(?:[a-z]+(?::|=|<|<=|=>|>))?(?:".*?"|'.*?'))/).map((p, i, a) => {
				if(p.indexOf('"') > -1 || p.indexOf("'") > -1){
					const [escaped, pref] = p.match(/^( ?-?(?:[a-z]+(?::|=|<|<=|=>|>))?)(?:".*?"|'.*?')$/) || [];
					if(escaped){
						return pref.trim() + p.substr(1 + pref.length, p.length - 2 - pref.length);
					}
				}
				return p.split(/[ \t]+/);
			}).flat().filter(e => e).map(e => {
				if(e.startsWith('any:') || e.startsWith('or:') || e.startsWith('some:')){
					e = e.substr(e.indexOf(':')+1).trim();
					if(!any)
						any = [];
					if(!e)
						return;
				}
				if(e.startsWith('any=') || e.startsWith('or=') || e.startsWith('some=')){
					e = e.substr(e.indexOf('=')+1).trim();
					if(!any)
						any = [];
					if(!e)
						return;
				}
				if(e.startsWith('set:') || e.startsWith('set=')){
					setSearch.push(e.substr(4).toLowerCase());
					console.log(setSearch)
				}
				(any || search).push(str2func(e));
			});
		}
		res = window.CARD_DB.cards
			.filter(c => search.every(f => f(c)));
		if(any)
			res = res.filter(c => any.some(f => f(c)));
		if(setSearch.length > 0)
			res = res
				.map(c => [
					c.sets
						.filter(s => setSearch.indexOf(s.set.toLowerCase()) > -1 || setSearch.indexOf((s.sid||'').split('-')[0].toLowerCase()) > -1)
						.map(s => s.sid)
						.filter(e => e)
						[0] || '',
					c
				])
				.sort((a, b) => a[0].localeCompare(b[0]))
				.map(e => e[1]);
		else
			res = res.sort((a, b) => a.name.localeCompare(b.name))
			
		window._sRes[what] = res;
	}
	window._lastRes = res;
	results.innerHTML = '';
	
	if(res.length < 1)
		results.append('Nothing found...');
	else{
		if(res.length > 1){
			meta.append(res.length + ' cards have been found:');
			
			results.append(...res.map(c => mkCard(c)));
		}else{
			results.append(...mkCardFull(res[0]));
		}
		loadImages();
	}
	window.dispatchEvent(new CustomEvent('search', {
		detail: {
			results: res,
		}
	}));
	console.log(`rendered search in`, Date.now() - window._start);
}

function newElement(e, data, className){
	const x = document.createElement(e);
	if(data){
		if(Array.isArray(data))
			x.append(...data)
		else
			x.append(data);
	}
	if(className)
		x.className = className;
	return x;
}
function newSearchLink(data, _search, className){
	const x = document.createElement('a');
	x.href = '?s=' + encSearch(_search);
	x.addEventListener('click', e => {
		e.preventDefault();
		e.stopPropagation();
		history.pushState({}, null, '?s=' + encSearch(_search));
		window._start = Date.now();
		search(searchfield.value = _search);
		
		return false;
	})
	if(Array.isArray(data))
		x.append(...data)
	else
		x.append(data);
	if(className)
		x.className = className;
	return x;
}

function mkCardFull(card){
	const c = document.createElement('div');
	const a = document.createElement('a');
	const i = document.createElement('div');
	const l = document.createElement('div');
	const b = document.createElement('div');
	const m = document.createElement('div');
	
	i.dataset.src = getImgUrlThumb(card);
	i.className = 'lazyloadingbg cardimg';
	a.append(i);
	a.href = getImgUrl(card);
	a.target = '_blank';
	
	l.className = 'cardlinklist';
	l.append(...Object.entries({
		'Wiki': 'https://yugipedia.com/wiki/' + (encodeURIComponent((card.links?.wiki || card.name).replaceAll(' ', '_'))),
		'Konami Card DB': 'https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=2&cid=' + card.kid + '&request_locale=en',
		'Rulings': 'https://db.ygoresources.com/card#' + card.kid,
	}).map(([n, l], i) => {
		const a = document.createElement('a');
		a.append(n);
		a.href = l;
		a.target = '_blank';
		return i ? [' | ', a] : a;
	}).flat())
	
	const ctext = window.CARD_DB.censored[card.name] || window.CARD_DB.censored[card.links?.wiki];
	const censored = ctext || Object.values(card.images).some(i => i.idx.length > 1 && (i.idx.indexOf('.') > -1 || isNaN(i.idx)));
	
	b.className = 'cardinfos';
	b.append(...[
		newElement('b', card.name || card.name_jp),
		mkJPText(card.name_jp, card.name_jp_rom + (card.name_jp_rom_base ? ' / ' + card.name_jp_rom_base : '')),
		card.name_jp_tl_base ? newElement('small', card.name_jp_tl || card.name_jp_rom) : card.name_jp_tl || card.name_jp_rom,
		card.name_jp_tl_base || card.name_jp_rom_base,
		document.createElement('hr'),
		newElement('span', card.attribute, 'right'),
		card.type == 'Monster' && card.arrows == null ? 
			newElement('span', (card.rank != null ? 'Rank: ' :'Level: ') + (card.level ?? card.rank), card.rank != null ? 'cardrank' : 'cardlevel') : '',
		card.scale ? 'Scale: ' + card.scale : '',
		card.arrows ? [newElement('span', card.arrows.map(e => ({
				'Top': '🞁',
				'Top-Center': '🞁',
				'Left': '🞀',
				'Middle-Left': '🞀',
				'Right': '🞂',
				'Middle-Right': '🞂',
				'Bottom': '🞃',
				'Bottom-Center': '🞃',
				'Top-Left': '\u{25E4}',
				'Top-Right': '\u{25E5}',
				'Bottom-Left': '\u{25E3}',
				'Bottom-Right': '\u{25E2}',
			}[e])).join(' '), 'cardarrows'), ' (' + card.arrows.length + ')'] : '',
		card.subtypes.join(' / '),
		document.createElement('br'),
		formatOracleText(card.pend_eff, card),
		card.pend_eff ? document.createElement('hr') : '',
		formatOracleText(card.eff, card),
		card.flavor ? newElement('i', card.flavor) : '',
		document.createElement('hr'),
		card.type == 'Monster' ? 
			newElement('span', `ATK/${card.atk == -1 ? '?' : card.atk} ${card.link ? 'LINK-' : 'DEF/'}${card.def == null ? card.link : card.def == -1 ? '?' : card.def}`, 'right')
			: '',
		card.password,
		censored ? newElement('span', ctext ? ['Censored:', ...ctext].map(t => newElement('div', t)) : '(Censored)', 'censoringInfo') : '',
	].filter(e => e).map(e => {
		const d = document.createElement('div');
		if(Array.isArray(e))
			d.append(...e);
		else
			d.append(e);
		return d;
	}));
	
	m.className = 'cardmeta';
	m.append(...([...card.sets] || []).reverse().map((s, i) => [
		i ? document.createElement('hr') : '',
		newElement('div', newSearchLink(s.set, `set="${s.set}"`), 'settitle'),
		newElement('div', s.sid, 'setid'),
		...Object.entries(s.rarities).map(([r, imgs]) => newElement('div', [r, imgs.length ? newElement('div', 'Art ' + imgs.join(), 'right') : ''], 'rarity'))
	]).filter(e => e).map(e => {
		const d = document.createElement('div');
		d.className = 'cardset';
		if(Array.isArray(e))
			d.append(...e);
		else
			d.append(e);
		return d;
	}));
	
	c.append(a);
	c.append(b);
	c.append(m);
	c.className = 'fullcard';
	
	const cimg = card.image || '1';
	const rawImgs = Object.values(card.images);
	const imgs = rawImgs.length < 2 ? [] : rawImgs.sort((a, b) => parseFloat(a.idx) - parseFloat(b.idx)).map(e => {
		const d = document.createElement('div');
		const i = document.createElement('div');
		const a = document.createElement('a');
		const n = document.createElement('div');
		i.dataset.src = getImgUrlThumb(e.full);
		i.className = 'lazyloadingbg cardimg';
		a.href = getImgUrl(e.full);
		a.target = '_blank';
		a.append(i);
		n.append(e.idx + ': ')
		d.append(n, a);
		d.classList.add('card', 'imglist');
		if(e.idx.length > 1 && (e.idx.indexOf('.') > -1 || isNaN(e.idx))){
			d.classList.add('censored');
			const s = document.createElement('span');
			s.style.color = 'red';
			s.className = 'right';
			s.append('(censored)')
			n.append(s);
		}else
		if(e.idx == cimg)
			d.classList.add('mainimg');
		return d;
	});
	
	return [l, c, ...imgs];
}

function mkJPText(html, alt){
	const s = document.createElement('span');
	s.innerHTML = html;
	s.alt =
	s.title = alt;
	return s;
}

function mkCard(card){
	const c = document.createElement('div');
	const i = document.createElement('div');
	i.dataset.src = getImgUrlThumb(card);
	i.className = 'lazyloadingbg cardimg';
	c.append(newSearchLink(i, '?' + card.cid));
	c.className = 'card';
	return c;
}
function formatOracleText(text, c){
	if(!text)
		return text;
	if(!ADVANCED_FORMATING)
		return text.replaceAll('\n', '\0\x01\0').split('\0').map(e => e == '\x01' ? document.createElement('br') : e)
	
	const effects = [];
	const names = text.match(/".*?"/g);
	let nameidx = 0;
	let parts = text.replaceAll(/".*?"/g, '\0').replace(/(\.\)?)( |$)/g, '$1\n').split('\n').filter(e => e);
	if(!isNaN(parts[0][0])){
		effects.push({material: parts.shift()});
	}
	
	while(parts.length){
		const p = parts.shift();
		if(p.endsWith('(max.')){
			parts[0] = p + ' ' + parts[0];
			continue;
		}
		if(p[0] == '(' && p[1] != 'Q'){
			if(p.startsWith('(This card') || effects.length == 0)
				effects.push({limit: p});
			else{
				const n = effects[effects.length -1].note;
				if(n)
					effects[effects.length -1].note = n + ' ' + p;
				else
					effects[effects.length -1].note = ' ' + p;
			}
		}else{
			const e = {};
			
			const posCond = p.indexOf(':');
			let posCost = p.indexOf(';', posCond);
			if(posCond > -1){
				e.condition = p.substr(0, posCond+1);
			}
			if(posCost > -1){
				e.cost = p.substr(posCond+1, posCost+1 - (posCond+1));
			}else
				posCost = posCond;
			
			e.result = p.substr(posCost + 1);
			e.activated = posCost > -1;
			effects.push(e);
		}
		
	}
	
	
	return effects
		.map(e => newElement('div', ['material', 'limitblock', 'condition', 'cost', 'result', 'note', 'limit'].map(k =>
			e[k] ? newElement('span', e[k].split(/(\0)/g).map(e => {
				if(e != '\0')
					return e;
				const v = names[nameidx++];
				return newSearchLink(v, 'a=' + v);
			}), k) : ''
		).filter(e => e), 'cardruleblock'))
}

function getImgUrlThumb(c, id){
	const iidx = id || c.image || '1';
	const fname = typeof(c) == 'string' ? c : (c.images[iidx] || Object.values(c.images)[0]).full;
	const hash = md5(fname);
	return `https://ms.yugipedia.com//thumb/${hash[0]}/${hash[0]}${hash[1]}/${fname}/300px-${fname}`;
}
function getImgUrl(c, id){
	const iidx = id || c.image || '1';
	const fname = typeof(c) == 'string' ? c : (c.images[iidx] || Object.values(c.images)[0]).full;
	const hash = md5(fname);
	return `https://ms.yugipedia.com//${hash[0]}/${hash[0]}${hash[1]}/${fname}`;
}

function numComp(attr, cmp, val){
	const x = parseInt(val);
	return {
		'<':  (n => (n[attr] != null && n[attr] <  x && n[attr] != -1)),
		'<=': (n => (n[attr] != null && n[attr] <= x && n[attr] != -1)),
		'>=': (n => (n[attr] != null && n[attr] >= x)),
		'>':  (n => (n[attr] != null && n[attr] >  x)),
	}[cmp] || (n => (n[attr] == x));
}

function str2func(part){
	if(part[0] == '-' && part[1]){
		const f = str2func(part.substr(1));
		return n => !f(n)
	}
	const [hasField, field, op] = part.match(/^([a-z]+)(:|=|<|<=|>=|>)/) || ['', '', ''];
	const c = part.substr(field.length + op.length);
	const p = part;
	
	return {
		p: (n => n.password == c),
		pass: (n => n.password == c),
		password: (n => n.password == c),
		
		en: (n => n._lc.name.indexOf(c) > -1),
		jp: (n => n.name_jp?.indexOf(c) > -1),
		
		o: (n => n._lc.eff?.indexOf(c) > -1),
		oracle: (n => n._lc.eff?.indexOf(c) > -1),
		eff: (n => n._lc.eff?.indexOf(c) > -1),
		effect: (n => n._lc.eff?.indexOf(c) > -1),
		
		a: (n => (n._lc.name.indexOf(c) > -1 || n._lc.eff?.indexOf('"' + c + '"') > -1)),
		archetype: (n => (n._lc.name.indexOf(c) > -1 || n._lc.eff?.indexOf('"' + c + '"') > -1)),
		
		atk: c == '?' ? n => n.atk == -1 : numComp('atk', op, c),
		def: c == '?' ? n => n.def == -1 : numComp('def', op, c),
		
		set: (n => n.sets.some(s => s.set.toLowerCase() == c || (s.sid||'').split('-')[0].toLowerCase() == c)),
		setjp: (n => n.jp_sets.some(s => s.set.toLowerCase() == c || (s.sid||'').split('-')[0].toLowerCase() == c)),
		
		r: (n => n.sets.some(s => Object.keys(s.rarities).some(r => r.toLowerCase() == c))),
		rare: (n => n.sets.some(s => Object.keys(s.rarities).some(r => r.toLowerCase() == c))),
		rarity: (n => n.sets.some(s => Object.keys(s.rarities).some(r => r.toLowerCase() == c))),
		
		lrl: numComp('lrl', op, c),
		
		l: numComp('level', op, c),
		lv: numComp('level', op, c),
		level: numComp('level', op, c),
		
		rk: numComp('rank', op, c),
		rnk: numComp('rank', op, c),
		rank: numComp('rank', op, c),
		
		lk: numComp('link', op, c),
		lnk: numComp('link', op, c),
		link: numComp('link', op, c),
		
		s: numComp('scale', op, c),
		ps: numComp('scale', op, c),
		scale: numComp('scale', op, c),
		pend: numComp('scale', op, c),
		pendulum: numComp('scale', op, c),
		pendulumscale: numComp('scale', op, c),
		
		atr: n => n._lc.attr == c,
		attrib: n => n._lc.attr == c,
		attribute: n => n._lc.attr == c,
		
		t: (n => (n._lc.type == c || n._lc.subtypes?.indexOf(c) > -1 || n._lc.attr == c)),
		type: (n => (n._lc.type == c || n._lc.subtypes?.indexOf(c) > -1 || n._lc.attr == c)),
		
		ft: (n => n._lc.flavor?.indexOf(c) > -1),
		flavor: (n => n._lc.flavor?.indexOf(c) > -1),
		flavortext: (n => n._lc.flavor?.indexOf(c) > -1),
		
		n:		(n => ['name', 'name_jp_rom', 'name_jp_rom_base', 'name_jp_tl', 'name_jp_tl_base'].some(x => n._lc[x]?.indexOf(c) > -1) || n.name_jp?.indexOf(c) > -1),
		name: 	(n => ['name', 'name_jp_rom', 'name_jp_rom_base', 'name_jp_tl', 'name_jp_tl_base'].some(x => n._lc[x]?.indexOf(c) > -1) || n.name_jp?.indexOf(c) > -1)
	}[field] || (n => ['name', 'name_jp_rom', 'name_jp_rom_base', 'name_jp_tl', 'name_jp_tl_base'].some(x => n._lc[x]?.indexOf(c) > -1) || n.name_jp?.indexOf(p) > -1);
}

function loadImages(){
	const bbuffer = 100;
	document.querySelectorAll('.lazyloading').forEach(e => {
		const rect = e.getBoundingClientRect();
		if(rect.bottom > -bbuffer && rect.top - window.innerHeight < bbuffer){
			e.src = e.dataset.src
			e.classList.remove('lazyloading');
		}
	})
	document.querySelectorAll('.lazyloadingbg').forEach(e => {
		const rect = e.getBoundingClientRect();
		if(rect.bottom > -bbuffer && rect.top - window.innerHeight < bbuffer){
			e.style.backgroundImage = 'url(' + e.dataset.src + ')';
			e.classList.remove('lazyloadingbg');
		}
	})
}

async function putFile(name, data){
	const root = await navigator.storage.getDirectory();
	const fh = await root.getFileHandle(name, { create: true });
	const ws = await fileHandle.createWritable();
	await ws.write(new TextEncoder().encode(data));
	ws.flush();
	ws.close();
}
async function getFile(name){
	const root = await navigator.storage.getDirectory();
	const fh = await root.getFileHandle(name);
	const f = await fh.getFile();
	return new Promise((res, rej) => {
		var fr = new FileReader();
		fr.addEventListener('load', () => {
			res(fr.result);
		});
		fr.addEventListener('error', rej);
		fr.readAsText(f.blob);
	})
}

async function putIDBEntry(name, data){
	const t = (await getIDB()).transaction(["kv"], "readwrite");
	const tab = t.objectStore('kv');
	const r = tab.put({k:name, v:data})
	return new Promise((res, rej) => {
		r.onsuccess = res;
		r.onerror = e => rej(new Error('Failed to store file'));
	});
}

async function getIDBEntry(name){
	const t = (await getIDB()).transaction(["kv"], "readwrite");
	const tab = t.objectStore('kv');
	const r = tab.get(name);
	return new Promise((res, rej) => {
		r.onsuccess = e => res(r.result?.v);
		r.onerror = e => rej(new Error('Failed to store file'));
	});
}

window._idb = null;
async function getIDB(){
	if(window._idb)
		return window._idb;
	return new Promise((res, rej) => {
		const r = window.indexedDB.open("dataStorage", 4);
		r.onsuccess = e => {
			res(window._idb = r.result);
		};
		r.onupgradeneeded  = e => {
			const db = e.target.result;
			db.onerror = e => rej(new Error('Failed to load DB'));
			const tab = db.createObjectStore("kv", {keyPath: 'k'});
		}
		r.onerror = e => rej(new Error('Failed to open DB'));
	})
}


function ydk2md(ydk){
	let parts = ydk.split('\n').filter(e => e).map(x => x == '#main' ? '(' : x == '#extra' ? ')(' : x == '!side' ? ')' : ((CARD_DB.cards.filter(c => c.yid == x)[0]?.name || x) + ';'));
	parts[0] = '{deck}';
	return parts.join('')
}

function compressMd(md){
	return md.split(';').filter(e => e).map(x => ({n:x, i:1})).map((e, i, a) => {
		const past = a[i-2]?.n == e.n ? a[i-2] : a[i-1]?.n == e.n ? a[i-1] : null ;
		if(past){
			past.i++;
			return null;
		}else
			return e;
	}).filter(e => e).map(e => e.i > 1 ? e.n + '@' + e.i : e.n).join(';')
}
