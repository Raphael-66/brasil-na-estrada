# Brasil na Estrada

**Jogar: https://raphael-66.github.io/brasil-na-estrada/**

Jogo 3D de mundo aberto no navegador: você começa com um carro velho, faz entregas, leva passageiros e evolui viajando pelo Brasil.

- 301 cidades e estradas em escala reduzida, com relevo real e população do IBGE
- América do Sul: 67 cidades de 12 países vizinhos, com fronteiras, Andes, Atacama e Patagônia. Limite de velocidade, multa, pedágio e gasolina mudam em cada país
- Ciudad del Este, no Paraguai: compra de importados, aduana na Ponte da Amizade e venda pelo Brasil
- 31 veículos, com paródias de carros conhecidos que também rodam no trânsito
- Lombadas nas cidades: devagar passa macio, correndo estraga o carro
- Polícia que persegue: dá para despistar, mas quem é pego perde o carro para o pátio
- 40 pontos turísticos para visitar e fotografar
- Cartela de cada estado, prêmio por região e carro especial pelas 27 capitais
- Oficina, concessionária, posto, banco, documentos, multas, radares e polícia
- Carreira salva no próprio navegador

## Jogar

Abra `jogo/index.html` no navegador. Não precisa instalar nada.

## Pastas

| Pasta | O que tem |
|---|---|
| `jogo/` | O jogo completo |
| `testes/` | Testes automáticos, com Node e Playwright |
| `ferramentas/` | Scripts que geraram o mapa; precisam dos dados originais, que não estão aqui |

Os arquivos do jogo e as regras para mexer nele estão em [`CLAUDE.md`](CLAUDE.md).

Praças de pedágio: lugares da base aberta do [Sem Parar](https://github.com/Sem-Parar/sem-parar-pedagios) (CC BY 4.0), feita com dados da ANTT e da ARTESP. As tarifas do jogo são inventadas.

## América do Sul: de onde vêm os números

- Limites de velocidade: leis de trânsito de cada país. Venezuela, Guiana e Suriname vêm de tabelas internacionais, sem o texto da lei.
- Pedágio, gasolina e multa: valores aproximados de 2026, passados para reais. Não achei a multa oficial da Bolívia, da Venezuela, do Paraguai, da Guiana, do Suriname e da Guiana Francesa: nesses, o valor é estimado.
- As praças de pedágio de fora do Brasil ficam em pontos aproximados.
- Na vida real se dirige pela esquerda na Guiana e no Suriname, e o Estreito de Magalhães se cruza de balsa. No jogo, a mão é sempre a direita e há uma ponte.
- Contornos, rios e estradas: Natural Earth (domínio público). Relevo: Terrain Tiles.
