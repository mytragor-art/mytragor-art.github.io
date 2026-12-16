# Site oficial Mytragor

Site estático em português para GitHub Pages no domínio `mytragor.com.br`. HTML, CSS e JavaScript nativos, sem backend, loja, contas ou rastreadores.

## Experiência e rotas

- `/`: apresentação, Escolhidos, percurso iniciante, universo, ferramentas, FAQ e compartilhamento.
- A home celebra o projeto financiado e anuncia **Late Pledge em breve**, com uma nova oportunidade para apoiar o projeto. O aviso mantém um link para acompanhar a campanha na Meeple Starter, sem apresentar o apoio como já disponível. O endereço `/#pre-campanha` permanece válido para links antigos.
- `/cartas/`: 90 entradas: 68 cartas base, 17 versões Full Art, Prestígio e Promo e cinco Fragmentos. Inclui Valbrak Full versão 3 e Katsu Full PeB, com rótulos próprios. Busca sem acentos, filtros combinados de edição/tipo/filiação, ampliação, seletor de versões e links diretos (`?carta=valbrak-prestigio`). Art Cards e Totens não entram na galeria. Versões não criam novas identidades no montador; Fragmentos são somente para consulta.
- `/comojogar/`: guia rápido, 23 assuntos pesquisáveis e manual com 22 páginas, incluindo capa. `?pagina=18#manual` abre uma página específica. Setas do teclado funcionam com o leitor em foco.
- A galeria também filtra por **Coleção**, independentemente de edição/acabamento. Todas as cartas atuais, incluindo versões Full Art, Prestígio, Promo e Fragmentos, pertencem a **Primeiro Chamado**. A coleção aparece nas miniaturas e na ampliação; novas coleções são listadas automaticamente a partir dos dados. O botão Limpar filtros também limpa a coleção.
- `/baralho/`: montador com um Escolhido, 40 cartas, até três cópias e filiação compatível. Totens não entram no baralho. Rascunho local, exportação/importação JSON e cópia de lista textual; sem integração automática com o simulador.
- `/eventos/`: agenda e arquivo separados em Próximos e Concluídos. O Conexão TCG Brasil de 7 de novembro de 2026 está arquivado em `/eventos/#primeiro-evento`, sem chamada para ingressos. Não há próximos eventos anunciados; inclua apenas informações confirmadas.
- `/torneios/`: divulgação de campeonatos, com seções Próximos e Concluídos e links para preparação. As capas clicáveis abrem as matérias em páginas próprias, mantendo a lista compacta e funcionando sem JavaScript. A matéria do Mytragor Open está em `/torneios/mytragor-open-2026-11-28/`, com texto e classificação fornecidos pela organização: K4iser campeão com Ademais, Carloko01 vice, B370 e MRC semifinalistas. O link antigo `/torneios/#mytragor-open-2026-11-28` continua levando à capa. Não há próximos torneios anunciados; inclua somente dados confirmados (data, local, formato, regulamento e inscrição). Ao concluir um torneio, mova seu anúncio para Concluídos e retire chamadas para inscrição. Não há gerenciamento de jogadores ou confrontos.
- O banner do Mytragor Open está em `propagandas/Mytragor-Open-2026-11-28.png`; `node scripts/build-tournament-assets.mjs` gera o WebP inteiro, sem recortar a arte ou o crédito de Jeferson Cordeiro. O original pode ser aberto pela matéria.
- O fim da matéria inclui a lista ilustrada do baralho de K4iser em `#baralho-k4iser`: 40 cartas, agrupadas em 17 entradas com quantidades e links para a galeria. Ademais aparece separado, fora das 40 cartas. A lista é estática e permanece disponível sem JavaScript.
- A lista inclui um código MTG2 gerado e conferido com o codificador do simulador. Em **Montar baralho**, cole o código e use **Importar baralho** para carregar Ademais e as 40 cartas. O código pode ser selecionado mesmo sem JavaScript; o botão de copiar informa sucesso ou falha e oferece seleção manual quando a área de transferência não está disponível. Não use o JSON do montador local como código do simulador.
- `/simuladordebatalha/`: redireciona ao simulador externo em `https://mytragor-battle-sim.vercel.app/index.html`.
- `/calculadora/`: calculadora de mesa integrada a partir de [mytragor-art/calculadora-mytragor](https://github.com/mytragor-art/calculadora-mytragor), revisão `5981fbd47a2922c45da0e3d8df376ae7175d7980`. Mantém Vida dos dois jogadores, cinco aliados por jogador, seleção de Escolhidos, d20, aviso de vitória e salvamento automático local. Acesso pelo menu e pelas ferramentas da home, com retorno ao site. O botão **Instalar app** oferece instalação no Android quando disponível e instruções para adicionar à Tela de Início pelo Safari no iPhone/iPad. Abra uma vez com internet para preparar o uso offline; requer HTTPS (ou localhost no desenvolvimento). O cache é exclusivo da calculadora e tenta buscar a versão atual online antes de usar a cópia offline.
- A rota integrada usa `/calculadora/` porque `/calculadora-mytragor/` é atendida pelo GitHub Pages do repositório original, mesmo com uma pasta homônima neste site.

Não foram inventados canais sociais, eventos, depoimentos, notícias ou duração estimada de partidas. A seção `/#comunidade`, acessível por **Redes sociais** nos rodapés, reúne os links oficiais de WhatsApp, Discord e Instagram `@mytragortcg`, além de manter o compartilhamento do site. Os links funcionam sem JavaScript e abrem em nova aba, sem incorporar widgets ou rastreadores das redes.

### Manutenção dos convites

Os três destinos sociais ficam no bloco `community-socials` de `index.html`. Use convites diretos, sem encurtadores. O convite do Discord `https://discord.gg/kDUDkRjJRF` foi fornecido para substituir o temporário e consultado na API pública em 16/12/2026, com `expires_at: null` (sem data de expiração). Mantenha **Expirar após: Nunca** e **Máximo de usos: Sem limite** nas configurações do convite. A API pública não confirma o limite de usos.

O WhatsApp usa o convite fornecido pela administração: `https://chat.whatsapp.com/GXJQqmx6mCJ9B9wWUTYb62`. A validade dos convites é controlada pelas plataformas e pelos administradores, não pelo site. Evite redefinir ou revogar os convites divulgados; se isso acontecer, atualize o destino em `index.html`. O endereço `https://mytragor.com.br/#comunidade` continua sendo um ponto de acesso estável às redes, mas não impede a invalidação de um convite externo.

## Desenvolvimento e validação

Requer Node.js 20.9+ (testado com Node 24). No Windows, utilize `npm.cmd` se a política do PowerShell bloquear `npm.ps1`.

1. `npm.cmd install`: instala apenas as ferramentas de desenvolvimento.
2. `npm.cmd start`: inicia servidor em `http://127.0.0.1:4173`.
3. `npm.cmd test`: testa catálogo, imagens, busca, montagem, importações e links internos.
4. `npm.cmd run assets`: regenera imagens WebP com Sharp sem alterar os originais.

Também existem tarefas do VS Code **Prévia Mytragor** e **Testar Mytragor**. Use servidor HTTP, não abertura direta por `file://`: módulos JavaScript precisam de uma origem HTTP.

## Conteúdo e imagens

- `data/cards.js`: nomes, tipos, filiações e custos conferidos nas cartas, descrições dos Escolhidos e indicação de Totens. Atualize quando uma carta mudar.
- `data/gallery.js`: versões de coleção e Fragmentos, separados das identidades jogáveis. Full Art e Prestígio encaminham à carta base no montador. Valbrak da versão 3 (arte de André Martuscelli), Pica-pau dourado, Katsu PeB e Fragmento Aerin são Promo. Valbrak versão 4 continua Full Art. IDs antigos são mantidos para preservar links compartilhados. Totens e Art Cards ficam de fora. A nova exportação do Ademais Full Art usa o quadro completo, sem o recorte específico do arquivo antigo.
- `data/rules.js`: resumos do manual com referências à numeração do leitor. PDF e cartas permanecem como fontes completas. Atropelar é uma palavra-chave, não uma regra geral de dano excedente.
- `cartas.png/` e `Ilustraçoes/`: acervo original, preservado. Imagens originais podem ser abertas pela galeria; créditos permanecem nas imagens.
- `manual/`: PDF, páginas originais e OCR original. A busca usa resumos revisados, não exibe OCR ruidoso como regra.
- `media/`: derivados WebP para publicação. Devem ser versionados; o site publicado não depende do Node ou do Sharp.
- As cartas WebP são recortadas pelos limites do canal alpha e enquadradas em 650 × 900, sem esticar a arte. Bordas, textos e créditos são preservados; apenas margens totalmente transparentes são removidas. `scripts/inspect-cards.mjs` permite conferir os limites dos originais.
- Os seis equipamentos usam os layouts atuais de `cartas.png/`, nas imagens de catálogo, miniaturas e ampliações. A versão atual da Redoma Santa dispensa o antigo recorte da linha branca inferior e preserva o layout completo. Para regenerar apenas esses derivados: `node scripts/update-cards.mjs laminaserrilhada livroarcanoinstavel mantocouro orbeabsorcao Queliceras redomasanta`.
- Os novos originais de Ademais (Padrão, Full Art e Prestígio), Executor (Padrão e Full Art), Mascote, Observadora, Gladiador Ousado, Tamanduá Guardião e Alerta de Fuga estão refletidos nas três resoluções. Ademais Padrão usa `layout-ademais.ai.png` e Gladiador Ousado usa `layout-ousado.png`, preservando os IDs e links anteriores. Os custos do catálogo acompanham as cartas: Executor 7, Mascote 6 e Gladiador Ousado 3.
- `node scripts/update-cards.mjs <ids...>` atualiza somente as cartas indicadas, incluindo versões da galeria e Fragmentos. Para essas dez imagens: `node scripts/update-cards.mjs escolhido_Ademais mascota Executor observadora gladiadorousado tamandua truque_alertadefuga ademais-full-art ademais-prestigio executor-full-art`.
- `lib/`: componentes da galeria e regras puras de montagem.
- `scripts/`: geração de imagens e servidor local.
- `tests/`: testes com executor nativo do Node.

O leitor usa `manual_capa.png`, páginas 1–21 (a 11 é JPG) e gera `media/manual/1.webp` até `22.webp`. As antigas referências a `/assets/` foram removidas em favor do acervo atual.

## Privacidade e publicação

O montador guarda somente o rascunho no `localStorage` do próprio navegador. Bloqueio ou corrupção do armazenamento não impede o uso nem a exportação. Trocar de Escolhido remove cartas incompatíveis, mantendo as Neutras. Limpar o baralho exige confirmação por segundo clique. Importação inválida preserva o rascunho atual.

Publique arquivos estáticos e mantenha `CNAME` e `.nojekyll` na raiz. Não publique `node_modules`. Não é necessário build no servidor. As fontes são solicitadas ao Google Fonts, com fontes de sistema como alternativa; o simulador é um serviço externo independente. A calculadora salva a partida somente no navegador e seu service worker usa um cache próprio, restrito à sua rota. Nenhum deploy é feito pelos testes locais.