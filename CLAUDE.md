# Brasil na Estrada

Responda em português do Brasil, simples e direto. O jogo é usado quase sempre no celular, em pé.

## Arquivos de `jogo/`

JavaScript puro em `<script>` comum, sem build, com Three.js r160. A ordem das tags em `index.html` importa.

- `dados.js`, `pecas.js`: cidades, carros, preços e peças
- `carros.js`: carros de paródia (ficha, motor e desenho em `LINHA`), categorias da loja e quem roda no trânsito (`FROTA`). Carro novo: uma entrada em `LINHA`, o motor em `pecas.js` e, se for rodar na rua, uma linha em `FROTA`. Nome parecido, nunca igual, e sem logotipo
- `mapa-dados.js`, `rede.js`, `relevo.js`: mapa gerado, não editar à mão
- `sul.js`: cidades, estradas, contorno dos países (`PAISES`) e paisagens da América do Sul. Gerado por `ferramentas/sul/grava.js`, não editar à mão. Carrega depois de `relevo.js` e antes de `fronteira.js`
- `paises.js`: tabela `PAIS` com limites `[rua, simples, dupla, terra]`, pedágio, gasolina e multa de cada país, e as bandeiras. Para mudar uma lei, é só aqui
- país de uma cidade: `paisC(id)`; de um ponto da estrada: `br.paisEm(via, s)`; do jogador: `paisJ()`. Divisa: `via.div`, aduana em `divisa()` no `brasil.js`, e a primeira entrada em `entraPais()`. Países visitados em `G.pas`. `LAFORA` = cidades de fora que dão trabalho
- `fronteira.js`: Ciudad del Este, Ponte da Amizade, fronteira seca e tabela `MERC` de mercadorias. Carrega depois de `rede.js` e `relevo.js` e antes de `dados.js`. `TODAS` = cidades do Brasil; `MUNDO_` inclui as de fora (`CIDADES[x].py`)
- regras do contrabando: em `jogo.js`, bloco "Paraguai" (`pintaMu`, `aduana`, `flagra`); estado em `G.merc`, `G.vend`, `G.cota`, `G.esc`, `G.fich`
- `arte.js`: placas e desenhos 2D. `modelos.js`, `lugares.js`, `pontos.js`: modelos 3D
- `brasil.js`: o mundo em números (vias, cidades, placas, radares, pontos turísticos)
- `corrida.js`: direção, trânsito, polícia e GPS, em passo fixo de 1/60 s. `fuga.js`: perseguição
- `../index.html` leva para `jogo/`: o GitHub Pages publica o ramo `main` a cada envio
- `cabine.js`: visão de dentro do carro, montada pelas medidas do vidro (`medeCabine`). A câmera é `camDentro`, em `mundo.js`; a escolha fica em `CFG.vis`. O volante (`VOL3`) e os mostradores (`PAI3`) são medidos a partir dos olhos, com folga; em pé, o controle de toque é o volante do próprio carro
- `mundo.js`: desenho 3D, com blocos carregados em volta do carro
- `jogo.js`: telas, carreira, economia, documentos, banco e mapa

## Regras

- Carreira antiga tem que continuar abrindo: todo campo novo ganha valor padrão em `novo()`, `normaliza()` ou `papeis()`.
- São três saves (`chaveV(n)`); o Save 1 usa a chave antiga. `G.pts` são os pontos da carteira e `G.tur` os pontos turísticos visitados.
- Nada pode passar de 360 px de largura; texto com 13 px ou mais; sem emoji como ícone.
- Não usar `alert`, `confirm` nem download: o jogo roda numa página isolada.
- Modelo 3D novo entra na lista de `aquece()`, em `mundo.js`, para não travar na primeira vez.
- Exploração em `jogo.js`: `itensUF` (cartela do estado), `premios` e `festa` (pagam uma vez só, em `G.conq`), `ufEm` (acende o estado ao cruzar a divisa). A Onça GT (`esp:1`) nunca é vendida nem perdida.
- Pedágio: praças em `pedagios.js` (geradas por `ferramentas/pedagios.js`, lugares reais), lugar e sólidos em `brasil.js` (`pracas`, `pedEm`, `PEDF`), fila, cancela e viatura de plantão em `corrida.js` (`pedagio`, `enche`, `naPraca`, `fura`), cobrança em `jogo.js` (`pagaPed`, `semTag`, `compraTag`). `G.tag` é a hora em que a tag vence.
- Fuga: `fuga.js` (rastro, reforço, bloqueio, sumir da vista), começa em `policia` (`comecaFuga`) e termina em `despistou` ou `pego` (`jogo.js`). `G.apre` guarda os carros no pátio, fora de `G.frota`, com a taxa em `tx`. Durante a fuga, pátio, posto e guincho não atendem.
- Nem toda cidade tem oficina ou concessionária (`OFI_MIN` e `LOJA_MIN`, em `brasil.js`). Banco tem em todas.

## Testes

Rode só o que tem a ver com a mudança. Com `?teste` no endereço, `window.__T(código)` roda dentro do jogo.

- `node testes/fluxo.js fluxo cel`: começa, dirige e entrega, em tela de celular
- `node testes/fluxo.js velho`: abre uma carreira antiga
- `node testes/viagens.js 1 6 besouro`: viagens automáticas
- `node testes/transito.js cwb poa`: conta carros encavalados
- `node testes/banco.js`, `telas.js`, `visita.js`, `placas.js`: fotos de cada parte
- `node testes/exploracao.js`: estados, regiões, pinturas e Onça GT
- `node testes/carro.js saida onca`: retratos grandes de um carro
- `node testes/vitrine.js saida.png frente|lado|tras [carro,carro]`: todos os carros de paródia numa folha
- `node testes/loja.js [pasta]`: categorias da concessionária e compra de todos os carros
- `node testes/lombada.js [pasta]`: tranco por velocidade, trânsito que freia e fotos
- `node testes/saves.js`: três saves, carreira antiga e apagar
- `node testes/desempenho.js jogo media sao sts 400`: tempo por quadro
- `node testes/pedagio-mapa.js`: todas as praças cabem e não caem em cima de nada
- `node testes/pedagio.js regras r`, `fila`, `peso`, `fotos saida`: cobrança, fila, peso e fotos
- `node testes/fuga.js contas`, `patio`, `peso`, `telas saida`: perseguição, apreensão, peso e fotos
- `node testes/sul.js contas`, `rodar A B`, `fotos pasta [nomes]`, `telas pasta`: leis, divisas, pedágios e fotos da América do Sul
- `node testes/fronteira.js contas`, `ponte`, `terra`, `fotos pasta`, `telas pasta`: regras do Paraguai, travessias dirigindo e fotos
- `node testes/mapa.js [pasta]`: arrastar, pinça, botões e toque no mapa (`livre` = vista mexida pela pessoa)
- `node testes/camera.js` e `node testes/cabine.js pasta besouro,onibus [d]`: troca de câmera e fotos de dentro do carro
- `node testes/noite.js pasta [media|alta|eco]`: fotos da noite e quanto da tela fica estourado
- `node testes/controles.js`: o carro só anda quando se pisa, e a qualidade automática da imagem
- `node testes/amassado.js saida.png velho`: carro inteiro, gasto e destruído
- `node testes/niveis.js saida-`: tempo, desenhos e foto de cada nível de gráfico (`L=estrada:20` muda lugar e hora). Nível `eco` roda sem sombra, sem ambiente (`environment`) e sem relevo; material novo entra em `this.m` para o `simples()` alcançar

## Economia
O dinheiro é difícil de propósito. Trabalho honesto paga pouco (`PAGA`), passeio, radar, carimbo, foto e estado completo dão só experiência, e o lucro grande é vender mercadoria do Paraguai sem declarar. `node testes/fluxo.js carreira` simula o ritmo.
