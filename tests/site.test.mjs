import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { cards, cardById, filterCards } from '../data/cards.js';
import { emptyDeck, deckTotal, canAdd, isCompatible, parseDeck, validateDeck, builderCards } from '../lib/deck.js';
import { rules, pageTitles } from '../data/rules.js';
const root = new URL('../', import.meta.url);
test('a abertura da home apresenta os quatro Escolhidos', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  const hero = html.match(/<div class="hero-cards[\s\S]*?<\/div>/)?.[0] || '';
  const chosen = cards.filter(card => card.type === 'Escolhido');
  assert.equal((hero.match(/class="hero-card /g) || []).length, chosen.length);
  for (const card of chosen) assert.ok(hero.includes(card.image), `${card.name} deve aparecer na abertura`);
});
test('comunidade: redes oficiais acessíveis sem JavaScript, com compartilhamento preservado', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  const community = html.match(/<section[^>]*id="comunidade"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(community);
  const social = community.match(/<nav class="community-socials" aria-label="Redes sociais de Mytragor">[\s\S]*?<\/nav>/)?.[0];
  assert.ok(social);
  const links = [...social.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
  assert.equal(links.length, 3);
  for (const [url, label] of [
    ['https://chat.whatsapp.com/GXJQqmx6mCJ9B9wWUTYb62', 'WhatsApp'],
    ['https://discord.gg/kDUDkRjJRF', 'Discord'],
    ['https://www.instagram.com/mytragortcg/', 'Instagram']
  ]) {
    const link = links.find(([, attributes]) => attributes.includes(`href="${url}"`));
    assert.ok(link, label);
    assert.match(link[1], /target="_blank" rel="noopener noreferrer"/);
    assert.ok(link[2].includes(label));
    assert.match(link[2], /<span class="sr-only"> \(abre em nova aba\)<\/span>/);
  }
  assert.match(community, /<button[^>]*id="shareGame"[^>]*type="button"/);
  assert.match(community, /id="shareStatus" role="status"/);
  assert.ok(!html.includes('Zb2PKAwc'), 'O convite temporário não deve ser publicado');
});
test('rodapés levam à seção de redes sociais', async () => {
  for (const file of ['index.html', 'cartas/index.html', 'comojogar/index.html', 'baralho/index.html', 'ilustracoes/index.html', 'eventos/index.html', 'torneios/index.html', 'torneios/mytragor-open-2026-11-28/index.html']) {
    const html = await readFile(new URL(file, root), 'utf8');
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0];
    assert.ok(footer?.includes('<a href="/#comunidade">Redes sociais</a>'), file);
  }
});
test('catálogo: IDs e nomes únicos e imagens existentes', async () => {
  assert.equal(new Set(cards.map(c => c.id)).size, cards.length);
  assert.equal(new Set(cards.map(c => c.name)).size, cards.length);
  for (const card of cards) {
    await access(new URL(`.${card.image}`, root)); await access(new URL(`.${card.original}`, root));
    if (card.type !== 'Escolhido') assert.ok(Number.isInteger(card.cost) && card.cost >= 0);
  }
});
test('busca ignora acentos e combina filiação e tipo', () => {
  assert.ok(filterCards(cards, {query:'lamina'}).some(c => c.name === 'Lâmina Serrilhada'));
  assert.equal(filterCards(cards, { affiliation:'Arcano',type:'Escolhido' }).length, 1);
  assert.equal(filterCards(cards, { query:'zzzzzz' }).length, 0);
});
test('busca do montador funciona sem líder e respeita a filiação após seleção', () => {
  const all = builderCards('');
  assert.ok(all.length > 0);
  assert.ok(all.every(card => card.type !== 'Escolhido' && !card.token));
  assert.equal(filterCards(all, { query: 'maos', type: 'Magia' })[0]?.id, 'maosflamejantes');
  const arcane = builderCards('escolhido_valbrak');
  assert.ok(arcane.every(card => ['Arcano', 'Neutra'].includes(card.affiliation)));
  assert.equal(filterCards(arcane, { query: 'maos' }).length, 1);
  assert.equal(filterCards(builderCards('escolhido_katsuvingador'), { query: 'maos' }).length, 0);
  assert.ok(builderCards('escolhido_katsuvingador').some(card => card.affiliation === 'Neutra'));
});
test('montador impõe líder, filiação, cópias, Totens e 40 cartas', () => {
  const deck = emptyDeck();
  assert.equal(canAdd(deck, cardById.get('maosflamejantes')), false);
  deck.chosen = 'escolhido_valbrak';
  assert.equal(canAdd(deck, cardById.get('maosflamejantes')), true);
  assert.equal(canAdd(deck, cardById.get('aerinnieloyl')), false);
  assert.equal(canAdd(deck, cardById.get('aranhastoken')), false);
  assert.equal(canAdd(deck, cardById.get('escolhido_valbrak')), false);
  deck.cards.maosflamejantes = 3;
  assert.equal(canAdd(deck, cardById.get('maosflamejantes')), false);
  const compatible = cards.filter(c => isCompatible(c, cardById.get(deck.chosen)));
  deck.cards = Object.fromEntries(compatible.slice(0,13).map(c => [c.id,3]));
  deck.cards[compatible[13].id] = 1;
  assert.equal(deckTotal(deck),40); assert.deepEqual(validateDeck(deck),[]);
  assert.equal(canAdd(deck,compatible[14]),false);
  assert.deepEqual(parseDeck(deck),deck);
});
test('imports inválidos não são aceitos', () => {
  for (const value of [null,{}, {version:1,chosen:'xxx',cards:{}}, {version:1,chosen:'escolhido_valbrak',cards:{maosflamejantes:4}}, {version:1,chosen:'escolhido_valbrak',cards:{aerinnieloyl:1}}, {version:1,chosen:'escolhido_valbrak',cards:{aranhastoken:1}}, {version:1,chosen:'escolhido_valbrak',cards:{maosflamejantes:'2'}}]) assert.throws(() => parseDeck(value));
});
test('todas as páginas do manual e referências de regras existem', async () => {
  assert.equal(pageTitles.length,22);
  for (let i=1;i<=pageTitles.length;i++) await access(new URL(`media/manual/${i}.webp`,root));
  for (const rule of rules) assert.ok(rule.page >= 1 && rule.page <= pageTitles.length);
});
test('HTML: recursos e links internos existem; sem loja nem assets removidos', async () => {
  for (const file of ['index.html','cartas/index.html','comojogar/index.html','baralho/index.html','ilustracoes/index.html','calculadora/index.html','eventos/index.html','torneios/index.html','torneios/mytragor-open-2026-11-28/index.html']) {
    const html = await readFile(new URL(file,root),'utf8');
    assert.ok(!html.includes('/assets/')); assert.ok(!/loja|comprar produto|carrinho/i.test(html));
    assert.equal((html.match(/<option(?:\s|>)/g) || []).length, (html.match(/<\/option>/g) || []).length, `${file}: opções de formulário devem ter abertura e fechamento`);
    for (const [,url] of html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
      const target = decodeURIComponent(url); await access(new URL(`.${target}${target.endsWith('/')?'index.html':''}`,root));
    }
  }
});
test('torneios: navegação integrada, categorias acessíveis e agenda sem anúncios inventados', async () => {
  for (const file of ['index.html', 'cartas/index.html', 'comojogar/index.html', 'baralho/index.html', 'ilustracoes/index.html', 'eventos/index.html', 'torneios/index.html']) {
    const html = await readFile(new URL(file, root), 'utf8');
    const menu = html.match(/<nav class="main-menu"[\s\S]*?<\/nav>/)?.[0];
    assert.equal((menu?.match(/href="\/torneios\/"/g) || []).length, 1, file);
    assert.equal((menu?.match(/aria-current="page"/g) || []).length, file === 'index.html' ? 0 : 1, file);
  }
  const html = await readFile(new URL('torneios/index.html', root), 'utf8');
  assert.match(html, /<html lang="pt-BR">/);
  assert.match(html, /<title>Torneios \| Mytragor<\/title>/);
  assert.match(html, /href="https:\/\/mytragor\.com\.br\/torneios\/"/);
  assert.match(html, /href="\/torneios\/" aria-current="page">Torneios/);
  for (const [id, title] of [
    ['proximos', 'upcomingTitle'],
    ['concluidos', 'completedTitle']
  ]) {
    assert.match(html, new RegExp(`href="#${id}"`));
    const section = html.match(new RegExp(`<section[^>]*id="${id}"[^>]*>[\\s\\S]*?<\\/section>`))?.[0];
    assert.ok(section);
    assert.ok(section.includes(`aria-labelledby="${title}"`));
    assert.ok(section.includes(`id="${title}"`));
    if (id === 'proximos') {
      assert.ok(section.includes('Nenhum próximo torneio anunciado'));
      assert.ok(!/<article|<time/.test(section));
    }
  }
  for (const route of ['baralho', 'comojogar', 'simuladordebatalha']) {
    assert.ok(html.includes(`href="/${route}/"`));
  }
});
test('torneios: capa abre a matéria em página própria, mantendo a lista compacta', async () => {
  const html = await readFile(new URL('torneios/index.html', root), 'utf8');
  const completed = html.match(/<section[^>]*id="concluidos"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(completed);
  const card = completed.match(/<article[\s\S]*?<\/article>/)?.[0];
  assert.ok(card);
  assert.match(card, /id="mytragor-open-2026-11-28" aria-labelledby="openTitle"/);
  assert.match(card, /<a class="tournament-card" href="\/torneios\/mytragor-open-2026-11-28\/" aria-labelledby="openTitle openRead">[\s\S]*?<img/);
  assert.match(card, /id="openRead">Ler artigo/);
  assert.ok(!html.includes('tournament-report-body'));
  assert.ok(!html.includes('<table'));
  assert.ok(!html.includes('A caminhada até o título'));
});
test('Mytragor Open: matéria concluída preserva campanha, classificação e parceiros informados', async () => {
  const html = await readFile(new URL('torneios/mytragor-open-2026-11-28/index.html', root), 'utf8');
  const report = html.match(/<article[\s\S]*?<\/article>/)?.[0];
  assert.ok(report);
  assert.match(html, /rel="canonical" href="https:\/\/mytragor\.com\.br\/torneios\/mytragor-open-2026-11-28\/"/);
  assert.match(html, /href="\/torneios\/#mytragor-open-2026-11-28">← Voltar aos torneios/);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.match(html, /href="\/torneios\/" aria-current="location">Torneios/);
  assert.match(report, /id="mytragor-open-2026-11-28" aria-labelledby="openTitle"/);
  assert.match(report, /datetime="2026-11-28"/);
  assert.match(report, /K4iser conquista o Mytragor Open <em>com Ademais/);
  assert.match(report, /seis confrontos/);
  assert.match(report, /12 pontos/);
  assert.match(report, /quatro rodadas suíças/);
  assert.match(report, /semifinais e final em melhor de três/);
  assert.match(report, /Ranza, o Arqueiro das Trevas, não participou/);
  assert.match(report, /uma única edição ainda não seja suficiente/);
  assert.match(report, /canal Mestre Arty/);
  assert.match(report, /Pro Player/);
  assert.match(report, /playmat Mytragor/);
  assert.match(report, /sleeve Pro Player/);
  const table = report.match(/<table[\s\S]*?<\/table>/)?.[0];
  assert.ok(table);
  assert.match(table, /<caption>Classificação final · Mytragor Open<\/caption>/);
  assert.equal((table.match(/scope="col"/g) || []).length, 2);
  assert.equal((table.match(/scope="row"/g) || []).length, 4);
  for (const [result, player] of [['Campeão', 'K4iser'], ['Vice-campeão', 'Carloko01'], ['Semifinalista', 'B370'], ['Semifinalista', 'MRC']]) {
    assert.ok(table.includes(`<th scope="row">${result}</th><td>${player}</td>`));
  }
  for (const url of ['https://www.instagram.com/mytragortcg/', 'https://meeplestarter.com.br/mytragor']) {
    assert.ok(report.includes(`href="${url}" target="_blank" rel="noopener noreferrer"`));
  }
  assert.ok(!html.includes('Nenhum torneio concluído publicado'));
});
test('baralho de K4iser: 40 cartas ilustradas com quantidades exatas e Ademais fora do total', async () => {
  const html = await readFile(new URL('torneios/mytragor-open-2026-11-28/index.html', root), 'utf8');
  const section = html.match(/<section class="report-deck"[\s\S]*?<\/section>/)?.[0];
  assert.ok(section);
  assert.ok(html.indexOf('id="baralho-k4iser"') > html.indexOf('campanha de financiamento coletivo'));
  assert.match(section, /aria-labelledby="deckTitle"/);
  const expected = {
    observadora: 3, Executor: 3, informante: 3, truque_emboscada: 3, Queliceras: 2,
    milicia: 3, 'ambiente-caminhos': 2, Gamboa: 3, mantocouro: 2, agiota: 2,
    profanacaoterreno: 1, magia_quebraaco: 3, picapau: 3, caoferoz: 3,
    mascota: 1, gladiadorousado: 2, espionagemsorrateira: 1
  };
  const actual = {};
  for (const [, id, quantity, content] of section.matchAll(/<li data-card-id="([^"]+)" data-quantity="(\d+)">([\s\S]*?)<\/li>/g)) {
    assert.ok(!(id in actual), `Carta repetida: ${id}`);
    const card = cardById.get(id);
    assert.ok(card, id);
    actual[id] = Number(quantity);
    assert.ok(content.includes(`href="/cartas/?carta=${id}"`));
    assert.ok(content.includes(`src="${card.image}"`));
    assert.ok(content.includes(`class="report-deck-name">${card.name}</span>`));
    assert.ok(content.includes(`${quantity} ${quantity === '1' ? 'cópia' : 'cópias'}</span>`));
    await access(new URL(`.${card.image}`, root));
  }
  assert.deepEqual(actual, expected);
  const deck = { version: 1, chosen: 'escolhido_Ademais', cards: actual };
  assert.equal(Object.keys(actual).length, 17);
  assert.equal(deckTotal(deck), 40);
  assert.deepEqual(validateDeck(deck), []);
  const leader = section.match(/<figure class="report-deck-leader">[\s\S]*?<\/figure>/)?.[0];
  assert.ok(leader?.includes(cardById.get(deck.chosen).image));
  assert.ok(leader?.includes('fora das 40 cartas'));
  const listing = await readFile(new URL('torneios/index.html', root), 'utf8');
  assert.ok(!listing.includes('report-deck-grid'));
});
test('código MTG2 de K4iser: checksum, líder e cópias correspondem ao baralho ilustrado', async () => {
  const html = await readFile(new URL('torneios/mytragor-open-2026-11-28/index.html', root), 'utf8');
  const field = html.match(/<textarea id="simulatorDeckCode"([^>]*)>([^<]+)<\/textarea>/);
  assert.ok(field);
  assert.ok(field[1].includes('readonly'));
  const match = field[2].match(/^MTG2:([A-Za-z0-9_-]+)\.([0-9a-f]{8})$/);
  assert.ok(match);
  const bytes = Buffer.from(match[1], 'base64url');
  let hash = 0x811c9dc5;
  for (const byte of bytes) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
  assert.equal(hash.toString(16).padStart(8, '0'), match[2]);
  const [leader, references, fragment, name] = JSON.parse(bytes.toString('utf8'));
  assert.equal(leader, 3, 'ID MTG2 permanente de Ademais');
  assert.equal(fragment, 3, 'Fragmento visual Sombras');
  assert.equal(name, 'K4iser - Mytragor Open 28/11/2026');
  assert.equal(references.length, 40);
  const simulatorIds = {
    observadora: 67, Executor: 13, informante: 69, truque_emboscada: 43,
    Queliceras: 54, milicia: 64, 'ambiente-caminhos': 47, Gamboa: 26,
    mantocouro: 51, agiota: 8, profanacaoterreno: 39, magia_quebraaco: 59,
    picapau: 65, caoferoz: 6, mascota: 11, gladiadorousado: 21, espionagemsorrateira: 38
  };
  const expected = [...html.matchAll(/data-card-id="([^"]+)" data-quantity="(\d+)"/g)]
    .flatMap(([, id, quantity]) => {
      assert.ok(id in simulatorIds, id);
      return Array(Number(quantity)).fill(simulatorIds[id]);
    });
  assert.deepEqual(references, expected);
  assert.match(html, /id="copySimulatorDeck" type="button" hidden/);
  assert.match(html, /id="simulatorDeckStatus" role="status"/);
});
test('cópia do código: sucesso, permissão negada e área de transferência indisponível', async () => {
  const script = await readFile(new URL('script.js', root), 'utf8');
  for (const scenario of ['success', 'denied', 'unavailable', 'insecure']) {
    let click;
    let copied;
    let selected = false;
    let focused = false;
    let warned = false;
    const field = { value: 'MTG2:codigo-de-teste', focus: () => { focused = true; }, select: () => { selected = true; } };
    const button = { hidden: true, addEventListener: (event, handler) => { assert.equal(event, 'click'); click = handler; } };
    const status = { textContent: '' };
    const elements = { '#simulatorDeckCode': field, '#copySimulatorDeck': button, '#simulatorDeckStatus': status };
    const clipboard = { writeText: async text => {
      if (scenario === 'denied') throw new Error('Permissão negada');
      copied = text;
    } };
    runInNewContext(script, {
      document: { querySelector: selector => elements[selector] || null, addEventListener: () => {} },
      matchMedia: () => ({ addEventListener: () => {} }),
      navigator: { clipboard: scenario === 'unavailable' ? undefined : clipboard },
      isSecureContext: scenario !== 'insecure',
      console: { warn: () => { warned = true; } }
    });
    assert.equal(button.hidden, false);
    assert.ok(click);
    await click();
    if (scenario === 'success') {
      assert.equal(copied, field.value);
      assert.match(status.textContent, /Código copiado/);
      assert.equal(selected, false);
    } else {
      assert.equal(copied, undefined);
      assert.equal(focused, true);
      assert.equal(selected, true);
      assert.match(status.textContent, /copie-o manualmente/);
      assert.ok(!status.textContent.includes('Código copiado'));
      assert.equal(warned, scenario === 'denied');
    }
  }
});
test('calculadora integrada: navegação, recursos locais e app offline', async () => {
  for (const file of ['index.html', 'cartas/index.html', 'comojogar/index.html', 'baralho/index.html', 'ilustracoes/index.html', 'eventos/index.html']) {
    const html = await readFile(new URL(file, root), 'utf8');
    const menu = html.match(/<nav class="main-menu"[\s\S]*?<\/nav>/)?.[0];
    assert.ok(menu?.includes('href="/calculadora/"'), file);
    assert.ok(menu?.includes('href="/eventos/"'), file);
    assert.ok(!html.includes('http://mytragor.com.br/calculadora-mytragor/'));
  }
  const calculatorRoot = new URL('calculadora/', root);
  const html = await readFile(new URL('index.html', calculatorRoot), 'utf8');
  for (const [, resource] of html.matchAll(/(?:href|src)="((?:\.\/)?(?:data\/|icons\/|manifest)[^"]+)"/g)) {
    await access(new URL(resource, calculatorRoot));
  }
  const grid = { innerHTML: '' };
  const generation = html.match(/function generateAllies\(\)\{[\s\S]*?\n  generateAllies\(\)/)?.[0];
  assert.ok(generation);
  runInNewContext(generation, { get: () => grid });
  assert.equal((grid.innerHTML.match(/class="ally"/g) || []).length, 10);
  for (const player of ['p1', 'p2']) {
    assert.equal((grid.innerHTML.match(new RegExp(`data-p="${player}"`, 'g')) || []).length, 5);
  }
  assert.ok(html.includes('href="/">← Voltar ao site'));
  assert.ok(html.includes('id="d20btn"'));
  assert.ok(html.includes('id="installDialog"'));
  assert.ok(html.includes('Adicionar à Tela de Início'));
  assert.ok(html.includes('id="installNow"'));
  const manifest = JSON.parse(await readFile(new URL('manifest.webmanifest', calculatorRoot), 'utf8'));
  assert.equal(manifest.id, '/calculadora/');
  assert.equal(manifest.scope, '/calculadora/');
  assert.equal(manifest.display, 'standalone');
  for (const icon of manifest.icons) await access(new URL(icon.src, calculatorRoot));
  const worker = await readFile(new URL('sw.js', calculatorRoot), 'utf8');
  for (const [, asset] of worker.matchAll(/'(\.\/[^']*)'/g)) {
    await access(new URL(asset === './' ? 'index.html' : asset, calculatorRoot));
  }
  assert.ok(worker.includes('key.startsWith(CACHE_PREFIX)'));
  assert.ok(worker.includes('e.request.url.startsWith(self.registration.scope)'));
});
test('a escolha do líder fica junto à busca, antes das cartas, e fora do resumo', async () => {
  const html = await readFile(new URL('baralho/index.html', root), 'utf8');
  const controls = html.slice(html.indexOf('class="builder-controls"'), html.indexOf('class="builder-results"'));
  assert.ok(controls.includes('id="chosenSelect"'));
  assert.ok(controls.indexOf('id="chosenSelect"') < controls.indexOf('id="cardSearch"'));
  assert.ok(!html.slice(html.indexOf('<aside')).includes('id="chosenSelect"'));
  assert.equal((html.match(/id="chosenSelect"/g) || []).length, 1);
});