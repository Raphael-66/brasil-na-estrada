/* Todo o conteúdo do jogo fica aqui: capitais, estradas, biomas, álbum, carros e melhorias. */
/* id: nome, UF, região, lon, lat, bioma, prato, curiosidade, ponto, encomenda típica */
const CIDADES={
poa:{n:'Porto Alegre',uf:'RS',r:'Sul',lon:-51.23,lat:-30.03,b:'pampa',prato:'Churrasco com chimarrão',ponto:'Usina do Gasômetro',fato:'O pôr do sol no Guaíba, ao lado da antiga usina, é programa de fim de tarde na cidade.',carga:'erva-mate'},
flo:{n:'Florianópolis',uf:'SC',r:'Sul',lon:-48.55,lat:-27.6,b:'litoral',prato:'Sequência de camarão',ponto:'Ponte Hercílio Luz',fato:'A ponte pênsil de 1926 foi a primeira ligação fixa entre a ilha e o continente.',carga:'ostras no gelo'},
cwb:{n:'Curitiba',uf:'PR',r:'Sul',lon:-49.27,lat:-25.43,b:'sul',prato:'Barreado',ponto:'Jardim Botânico',fato:'A estufa de ferro e vidro do Jardim Botânico virou cartão-postal da cidade.',carga:'pinhão'},
sao:{n:'São Paulo',uf:'SP',r:'Sudeste',lon:-46.63,lat:-23.55,b:'mata',prato:'Virado à paulista',ponto:'MASP',fato:'O prédio do MASP, de Lina Bo Bardi, tem um vão livre de mais de 70 metros.',carga:'peças de reposição'},
rio:{n:'Rio de Janeiro',uf:'RJ',r:'Sudeste',lon:-43.2,lat:-22.91,b:'litoral',prato:'Biscoito de polvilho com mate',ponto:'Pão de Açúcar',fato:'O bondinho do Pão de Açúcar funciona desde 1912.',carga:'pranchas de surfe'},
vix:{n:'Vitória',uf:'ES',r:'Sudeste',lon:-40.31,lat:-20.32,b:'litoral',prato:'Moqueca capixaba',ponto:'Terceira Ponte',fato:'A moqueca capixaba não leva dendê nem leite de coco, e vai à mesa em panela de barro.',carga:'panelas de barro'},
bhz:{n:'Belo Horizonte',uf:'MG',r:'Sudeste',lon:-43.94,lat:-19.92,b:'cerrado',prato:'Pão de queijo',ponto:'Igrejinha da Pampulha',fato:'A igreja de Oscar Niemeyer tem painel de Candido Portinari.',carga:'queijo minas'},
bsb:{n:'Brasília',uf:'DF',r:'Centro-Oeste',lon:-47.88,lat:-15.79,b:'cerrado',prato:'Galinhada',ponto:'Congresso Nacional',fato:'Brasília foi inaugurada em 21 de abril de 1960 e é Patrimônio Mundial da UNESCO.',carga:'maquetes de arquitetura'},
gyn:{n:'Goiânia',uf:'GO',r:'Centro-Oeste',lon:-49.25,lat:-16.68,b:'cerrado',prato:'Arroz com pequi',ponto:'Torre do Relógio',fato:'O centro de Goiânia guarda um importante conjunto de prédios art déco.',carga:'conserva de pequi'},
cgr:{n:'Campo Grande',uf:'MS',r:'Centro-Oeste',lon:-54.62,lat:-20.45,b:'pantanal',prato:'Sobá',ponto:'Bioparque Pantanal',fato:'O sobá chegou com imigrantes de Okinawa e virou prato típico da cidade.',carga:'cuias de tereré'},
cgb:{n:'Cuiabá',uf:'MT',r:'Centro-Oeste',lon:-56.1,lat:-15.6,b:'pantanal',prato:'Pacu assado',ponto:'Centro Geodésico',fato:'Um obelisco marca em Cuiabá o centro geodésico da América do Sul.',carga:'violas de cocho'},
pvh:{n:'Porto Velho',uf:'RO',r:'Norte',lon:-63.9,lat:-8.76,b:'amazonia',prato:'Caldeirada de tambaqui',ponto:'Três Caixas d’Água',fato:'As três caixas d’água de metal são do tempo da ferrovia Madeira-Mamoré.',carga:'café de Rondônia'},
rbr:{n:'Rio Branco',uf:'AC',r:'Norte',lon:-67.81,lat:-9.97,b:'amazonia',prato:'Baixaria',ponto:'Passarela do Rio Acre',fato:'Baixaria é café da manhã: cuscuz, carne moída, ovo e cheiro-verde.',carga:'artesanato de látex'},
mao:{n:'Manaus',uf:'AM',r:'Norte',lon:-60.02,lat:-3.12,b:'amazonia',prato:'X-caboquinho',ponto:'Teatro Amazonas',fato:'O teatro abriu em 1896, no auge da borracha, com a cúpula nas cores da bandeira.',carga:'rádios da Zona Franca'},
bvb:{n:'Boa Vista',uf:'RR',r:'Norte',lon:-60.67,lat:2.82,b:'lavrado',prato:'Paçoca de carne-seca',ponto:'Monumento ao Garimpeiro',fato:'É a única capital brasileira inteiramente ao norte da linha do Equador.',carga:'farinha de mandioca'},
pmw:{n:'Palmas',uf:'TO',r:'Norte',lon:-48.33,lat:-10.18,b:'cerrado',prato:'Chambari',ponto:'Palácio Araguaia',fato:'Fundada em 1989, é a mais nova capital planejada do Brasil.',carga:'peças de capim dourado'},
bel:{n:'Belém',uf:'PA',r:'Norte',lon:-48.49,lat:-1.45,b:'amazonia',prato:'Açaí com peixe frito',ponto:'Ver-o-Peso',fato:'O nome do mercado vem do antigo posto onde se conferia o peso das mercadorias.',carga:'polpa de açaí'},
mcp:{n:'Macapá',uf:'AP',r:'Norte',lon:-51.07,lat:.03,b:'amazonia',prato:'Camarão no bafo',ponto:'Marco Zero do Equador',fato:'A linha do Equador passa pela cidade. Não há estrada até as outras capitais: só barco ou avião.',carga:'castanha-do-brasil'},
slz:{n:'São Luís',uf:'MA',r:'Nordeste',lon:-44.3,lat:-2.53,b:'cocais',prato:'Arroz de cuxá',ponto:'Casarões de azulejo',fato:'O centro histórico, com fachadas de azulejo, é Patrimônio Mundial da UNESCO.',carga:'azulejos'},
the:{n:'Teresina',uf:'PI',r:'Nordeste',lon:-42.8,lat:-5.09,b:'cocais',prato:'Maria-isabel',ponto:'Ponte Estaiada',fato:'É a única capital do Nordeste que não fica no litoral.',carga:'cajuína'},
for:{n:'Fortaleza',uf:'CE',r:'Nordeste',lon:-38.54,lat:-3.73,b:'litoral',prato:'Baião de dois',ponto:'Jangadas do Mucuripe',fato:'Os jangadeiros ainda saem para pescar em embarcações a vela.',carga:'redes'},
nat:{n:'Natal',uf:'RN',r:'Nordeste',lon:-35.21,lat:-5.79,b:'litoral',prato:'Ginga com tapioca',ponto:'Morro do Careca',fato:'A cidade foi fundada em 25 de dezembro de 1599, daí o nome.',carga:'castanha de caju'},
jpa:{n:'João Pessoa',uf:'PB',r:'Nordeste',lon:-34.86,lat:-7.12,b:'litoral',prato:'Rubacão',ponto:'Farol do Cabo Branco',fato:'Ali perto, a Ponta do Seixas é o ponto mais oriental do continente americano.',carga:'algodão colorido'},
rec:{n:'Recife',uf:'PE',r:'Nordeste',lon:-34.88,lat:-8.05,b:'litoral',prato:'Bolo de rolo',ponto:'Recife Antigo',fato:'O frevo, nascido no Recife, é Patrimônio Imaterial da Humanidade.',carga:'sombrinhas de frevo'},
mcz:{n:'Maceió',uf:'AL',r:'Nordeste',lon:-35.74,lat:-9.65,b:'litoral',prato:'Sururu de capote',ponto:'Gogó da Ema',fato:'O coqueiro torto que virou símbolo da cidade caiu em 1955, mas segue na memória.',carga:'renda filé'},
aju:{n:'Aracaju',uf:'SE',r:'Nordeste',lon:-37.07,lat:-10.91,b:'litoral',prato:'Caranguejo na martelada',ponto:'Arcos da Orla de Atalaia',fato:'Sergipe é o menor estado do Brasil, e Aracaju nasceu planejada, em 1855.',carga:'amendoim cozido'},
ssa:{n:'Salvador',uf:'BA',r:'Nordeste',lon:-38.5,lat:-12.97,b:'litoral',prato:'Acarajé',ponto:'Elevador Lacerda',fato:'Primeira capital do Brasil. O elevador liga a Cidade Alta à Cidade Baixa.',carga:'berimbaus'}
};

/* Grandes cidades que não são capitais */
const X=(n,uf,r,lon,lat,b,prato,ponto,fato,carga)=>({n,uf,r,lon,lat,b,prato,ponto,fato,carga,extra:1});
Object.assign(CIDADES,{
pel:X('Pelotas','RS','Sul',-52.34,-31.77,'pampa','Doces de Pelotas','Mercado Central','A tradição doceira da cidade é patrimônio imaterial do Brasil.','caixas de quindim'),
cxs:X('Caxias do Sul','RS','Sul',-51.18,-29.17,'sul','Galeto com polenta','Monumento ao Imigrante','Terra de imigração italiana e da Festa da Uva.','uvas'),
sma:X('Santa Maria','RS','Sul',-53.81,-29.69,'pampa','Xis gaúcho','Vila Belga','A vila foi erguida para os trabalhadores da ferrovia.','livros usados'),
igu:X('Foz do Iguaçu','PR','Sul',-54.58,-25.55,'mata','Pirá de Foz','Cataratas do Iguaçu','As cataratas ficam na fronteira do Brasil com a Argentina.','capas de chuva'),
joi:X('Joinville','SC','Sul',-48.85,-26.3,'mata','Marreco recheado','Rua das Palmeiras','Recebe um dos maiores festivais de dança do mundo.','sapatilhas de balé'),
ldb:X('Londrina','PR','Sul',-51.16,-23.31,'mata','Café passado na hora','Lago Igapó','O nome é uma homenagem a Londres, e o café fez a cidade crescer.','sacas de café'),
mgf:X('Maringá','PR','Sul',-51.94,-23.42,'mata','Cachorro-quente prensado','Catedral de Maringá','A catedral em forma de cone tem 114 metros, sem contar a cruz.','mudas de ipê'),
sts:X('Santos','SP','Sudeste',-46.33,-23.96,'litoral','Meca santista','Jardins da orla','O jardim da praia, com mais de 5 km, está no Guinness.','bolas de futebol'),
cpq:X('Campinas','SP','Sudeste',-47.06,-22.9,'mata','Coxinha','Torre do Castelo','É a terra de Carlos Gomes, autor da ópera O Guarani.','partituras'),
sjk:X('São José dos Campos','SP','Sudeste',-45.88,-23.18,'mata','Bolinho caipira','Memorial Aeroespacial','A cidade é o centro da indústria de aviões do país.','hélices de modelo'),
rao:X('Ribeirão Preto','SP','Sudeste',-47.81,-21.17,'cerrado','Garapa com pastel','Theatro Pedro II','O teatro de ópera foi aberto em 1930, no tempo do café.','rapadura'),
bau:X('Bauru','SP','Sudeste',-49.07,-22.31,'cerrado','Sanduíche bauru','Estação Ferroviária','O sanduíche foi inventado em São Paulo por um estudante de Bauru.','pão francês'),
sjp:X('São José do Rio Preto','SP','Sudeste',-49.38,-20.82,'cerrado','Queima do alho','Represa Municipal','Queima do alho é a comida dos peões de boiadeiro.','chapéus de palha'),
udi:X('Uberlândia','MG','Sudeste',-48.28,-18.92,'cerrado','Pamonha','Mercado Municipal','Fica no Triângulo Mineiro, no cruzamento de grandes rodovias.','doce de leite'),
jdf:X('Juiz de Fora','MG','Sudeste',-43.35,-21.76,'mata','Torresmo','Morro do Cristo','Em 1889 ganhou a primeira grande hidrelétrica da América do Sul.','tecidos'),
gvr:X('Governador Valadares','MG','Sudeste',-41.95,-18.85,'mata','Feijão-tropeiro','Pico da Ibituruna','O pico é famoso no mundo todo entre quem voa de parapente.','parapentes'),
moc:X('Montes Claros','MG','Sudeste',-43.86,-16.73,'cerrado','Arroz com carne de sol','Igrejinha dos Morrinhos','Em agosto, os catopês enchem as ruas de fitas coloridas.','carne de sol'),
cpo:X('Campos dos Goytacazes','RJ','Sudeste',-41.32,-21.75,'litoral','Chuvisco','Ponte do Paraíba do Sul','Em 1883, foi a primeira cidade da América Latina com luz elétrica nas ruas.','goiabada'),
ana:X('Anápolis','GO','Centro-Oeste',-48.95,-16.33,'cerrado','Empadão goiano','Estação Ferroviária','Fica no meio do caminho entre Brasília e Goiânia.','remédios'),
ron:X('Rondonópolis','MT','Centro-Oeste',-54.64,-16.47,'cerrado','Ventrecha de pacu','Casario do Rio Vermelho','O nome homenageia o Marechal Rondon.','algodão'),
sin:X('Sinop','MT','Centro-Oeste',-55.5,-11.86,'amazonia','Matrinxã assada','Catedral de Sinop','O nome vem da sigla da empresa que fundou a cidade.','sementes'),
dou:X('Dourados','MS','Centro-Oeste',-54.8,-22.22,'cerrado','Chipa','Monumento ao Colono','Perto do Paraguai, o tereré gelado passa de mão em mão.','chipa quentinha'),
vca:X('Vitória da Conquista','BA','Nordeste',-40.84,-14.86,'caatinga','Biscoito avoador','Cristo de Mário Cravo','A mais de 900 metros de altitude, é uma das cidades mais frias da Bahia.','café do planalto'),
psg:X('Porto Seguro','BA','Nordeste',-39.06,-16.45,'litoral','Bobó de camarão','Marco do Descobrimento','A frota de Cabral chegou a esta região em abril de 1500.','fitinhas'),
ios:X('Ilhéus','BA','Nordeste',-39.05,-14.79,'litoral','Chocolate de cacau','Catedral de São Sebastião','Cenário de Gabriela, Cravo e Canela, de Jorge Amado.','cacau'),
fsa:X('Feira de Santana','BA','Nordeste',-38.97,-12.27,'caatinga','Pirão de leite','Mercado de Arte Popular','Grande cruzamento de estradas, onde nasceu a micareta.','selas de couro'),
bar:X('Barreiras','BA','Nordeste',-44.99,-12.15,'cerrado','Surubim grelhado','Cachoeira do Acaba Vida','É o polo agrícola do oeste da Bahia.','sacas de soja'),
pnz:X('Petrolina','PE','Nordeste',-40.5,-9.39,'caatinga','Bode assado','Ponte sobre o São Francisco','A ponte leva a Juazeiro, na Bahia. A irrigação faz dar uva no sertão.','mangas e uvas'),
cau:X('Caruaru','PE','Nordeste',-35.97,-8.28,'caatinga','Cuscuz com queijo','Alto do Moura','Terra dos bonecos de barro de Mestre Vitalino.','bonecos de barro'),
jdo:X('Juazeiro do Norte','CE','Nordeste',-39.32,-7.21,'caatinga','Mungunzá salgado','Estátua do Padre Cícero','A estátua, na colina do Horto, tem 27 metros.','xilogravuras de cordel'),
mvf:X('Mossoró','RN','Nordeste',-37.34,-5.19,'caatinga','Carne de sol com macaxeira','Capela de São Vicente','Em 1927, a cidade resistiu ao bando de Lampião.','sal marinho'),
cpv:X('Campina Grande','PB','Nordeste',-35.88,-7.23,'caatinga','Canjica de milho','Açude Velho','Chama a sua festa junina de Maior São João do Mundo.','sanfonas'),
itz:X('Imperatriz','MA','Nordeste',-47.48,-5.53,'cocais','Panelada','Beira-Rio do Tocantins','É a segunda maior cidade do Maranhão.','óleo de babaçu'),
mab:X('Marabá','PA','Norte',-49.12,-5.37,'amazonia','Tucunaré frito','Ponte do Tocantins','Nasceu no encontro dos rios Tocantins e Itacaiúnas.','castanhas'),
stm:X('Santarém','PA','Norte',-54.71,-2.44,'amazonia','Charutinho frito','Encontro das Águas','O azul do Tapajós e o barrento do Amazonas correm lado a lado.','cuias pintadas'),
jpr:X('Ji-Paraná','RO','Norte',-61.95,-10.88,'amazonia','Tambaqui na brasa','Ponte do Rio Machado','É a segunda maior cidade de Rondônia.','café robusta')
});
/* a, b, km aproximados, estrada, tipo (dupla|simples|terra|balsa), biomas do caminho, mar (1 = costeira) */
const ROTAS=[
['pel','poa',260,'BR-116','dupla',['pampa']],['pel','sma',300,'BR-392','simples',['pampa']],['poa','sma',290,'RSC-287','simples',['pampa']],
['poa','cxs',125,'BR-116','simples',['pampa','sul']],['cxs','cwb',550,'BR-116','simples',['sul']],['sma','igu',630,'BR-158 e BR-163','simples',['pampa','sul','mata']],
['poa','flo',460,'BR-101','dupla',['pampa','litoral'],1],['flo','joi',180,'BR-101','dupla',['litoral','mata'],1],['joi','cwb',130,'BR-101 e BR-376','dupla',['mata','sul']],
['cwb','igu',640,'BR-277','simples',['sul','mata']],['cwb','ldb',385,'BR-376','simples',['sul','mata']],['ldb','mgf',100,'BR-369 e BR-376','dupla',['mata']],
['mgf','igu',420,'BR-369 e BR-277','simples',['mata']],['mgf','dou',430,'BR-376','simples',['mata','cerrado']],['igu','dou',450,'BR-163','simples',['mata','cerrado']],
['dou','cgr',230,'BR-163','simples',['cerrado','pantanal']],['cgr','ron',490,'BR-163','simples',['pantanal','cerrado']],['ron','cgb',215,'BR-364','dupla',['cerrado','pantanal']],
['cwb','sao',410,'BR-116','dupla',['sul','mata']],['sao','sts',75,'Rodovia dos Imigrantes','dupla',['mata','litoral']],['sts','rio',480,'BR-101 (Rio-Santos)','simples',['litoral','mata','litoral'],1],
['sao','cpq',100,'Rodovia dos Bandeirantes','dupla',['mata']],['sao','sjk',95,'BR-116 (Dutra)','dupla',['mata']],['sjk','rio',340,'BR-116 (Dutra)','dupla',['mata','litoral']],
['cpq','rao',225,'SP-330 (Anhanguera)','dupla',['mata','cerrado']],['cpq','bau',270,'SP-300','dupla',['mata','cerrado']],['bau','ldb',290,'SP-327 e BR-369','simples',['cerrado','mata']],
['bau','sjp',210,'SP-300 e BR-153','dupla',['cerrado']],['bau','cgr',670,'SP-300 e BR-262','simples',['cerrado','pantanal']],['rao','sjp',210,'SP-322 e SP-310','dupla',['cerrado']],['sjp','gyn',530,'BR-153','dupla',['cerrado']],
['rao','udi',280,'SP-330 e BR-050','dupla',['cerrado']],['udi','gyn',370,'BR-452 e BR-153','dupla',['cerrado']],['udi','bsb',430,'BR-050','dupla',['cerrado']],['udi','bhz',540,'BR-452 e BR-262','simples',['cerrado']],
['sao','bhz',585,'BR-381 (Fernão Dias)','dupla',['mata','cerrado']],['rio','jdf',185,'BR-040','dupla',['litoral','mata']],['jdf','bhz',260,'BR-040','simples',['mata','cerrado']],
['rio','cpo',280,'BR-101','dupla',['litoral']],['cpo','vix',240,'BR-101','simples',['litoral'],1],['vix','bhz',525,'BR-262','simples',['litoral','mata','cerrado']],
['bhz','gvr',315,'BR-381','simples',['cerrado','mata']],['gvr','vca',560,'BR-116 (Rio-Bahia)','simples',['mata','caatinga']],['bhz','moc',425,'BR-040 e BR-135','simples',['cerrado']],['moc','vca',480,'BR-251 e BR-116','simples',['cerrado','caatinga']],
['bhz','bsb',735,'BR-040','simples',['cerrado']],['vix','psg',600,'BR-101','simples',['litoral','mata','litoral']],['psg','ios',310,'BR-101','simples',['litoral','mata','litoral']],['ios','fsa',370,'BR-101','simples',['litoral','mata','caatinga']],
['vca','fsa',405,'BR-116 (Rio-Bahia)','simples',['caatinga']],['fsa','ssa',115,'BR-324','dupla',['caatinga','litoral']],['fsa','aju',325,'BR-101','simples',['caatinga','mata','litoral']],['aju','ssa',330,'BA-099 (Linha Verde)','simples',['litoral'],1],
['fsa','bar',760,'BR-242','simples',['caatinga','cerrado']],['bar','bsb',640,'BR-020','simples',['cerrado']],['fsa','pnz',395,'BR-324 e BR-407','simples',['caatinga']],['pnz','the',650,'BR-407 e BR-316','simples',['caatinga','cocais']],
['pnz','jdo',370,'BR-122','simples',['caatinga']],['pnz','cau',590,'BR-428 e BR-232','simples',['caatinga']],['jdo','for',520,'BR-230 e BR-116','simples',['caatinga','litoral']],['jdo','cpv',460,'BR-230','simples',['caatinga']],
['cpv','jpa',130,'BR-230','dupla',['caatinga','litoral']],['cpv','cau',150,'BR-104','simples',['caatinga']],['cau','rec',135,'BR-232','dupla',['caatinga','litoral']],
['bsb','ana',150,'BR-060','dupla',['cerrado']],['ana','gyn',60,'BR-060','dupla',['cerrado']],['bsb','pmw',845,'BR-010 e TO-050','simples',['cerrado']],['gyn','ron',675,'BR-060 e BR-364','simples',['cerrado']],['gyn','cgr',840,'BR-060','simples',['cerrado','pantanal']],
['cgb','jpr',1085,'BR-364','simples',['pantanal','cerrado','amazonia']],['jpr','pvh',375,'BR-364','simples',['amazonia']],['pvh','rbr',510,'BR-364','simples',['amazonia']],['pvh','mao',890,'BR-319','terra',['amazonia']],['mao','bvb',785,'BR-174','simples',['amazonia','lavrado']],
['cgb','sin',480,'BR-163','simples',['cerrado','amazonia']],['sin','stm',1290,'BR-163','simples',['amazonia']],['mab','stm',1070,'BR-230 (Transamazônica)','terra',['amazonia']],
['pmw','itz',630,'BR-153 e BR-010','simples',['cerrado','cocais']],['itz','bel',600,'BR-010','simples',['cocais','amazonia']],['itz','mab',230,'BR-222','simples',['cocais','amazonia']],['mab','bel',550,'BR-155 e PA-150','simples',['amazonia']],
['itz','slz',630,'BR-010 e BR-222','simples',['cocais']],['pmw','the',1110,'BR-153 e BR-230','simples',['cerrado','cocais']],['bel','slz',800,'BR-316','simples',['amazonia','cocais']],['slz','the',445,'BR-135 e BR-316','simples',['cocais']],
['the','for',600,'BR-343 e BR-222','simples',['cocais','caatinga','litoral']],['for','mvf',245,'BR-304','simples',['litoral','caatinga']],['mvf','nat',280,'BR-304','simples',['caatinga','litoral']],
['nat','jpa',185,'BR-101','dupla',['litoral'],1],['jpa','rec',120,'BR-101','dupla',['litoral'],1],['rec','mcz',260,'BR-101','dupla',['litoral','mata','litoral'],1],['mcz','aju',280,'BR-101','simples',['litoral'],1],
['bel','mcp',0,'Balsa pelo rio Amazonas','balsa',['amazonia']],['bel','stm',0,'Balsa pelo rio Amazonas','balsa',['amazonia']],['stm','mao',0,'Balsa pelo rio Amazonas','balsa',['amazonia']]
].map(r=>({a:r[0],b:r[1],km:r[2],via:r[3],tipo:r[4],bio:r[5],mar:!!r[6]}));
/* chave: as duas pontas em ordem alfabética; horas e preço aproximados para o jogo */
const BALSA={'bel-mcp':{h:26,p:180},'bel-stm':{h:60,p:260},'mao-stm':{h:48,p:240}};
/* Cores: céu [alto, baixo], mato [a,b], serras [longe, perto], acostamento; flora = sprites com pesos pela repetição */
const BIOMAS={
pampa:{n:'Pampa',ceu:['#3f8fd0','#cfe9ef'],chao:['#86a845','#7d9f3e'],serra:['#8fb5a9','#6f9a5c'],borda:'#b59a66',forma:'coxilha',flora:['capim','capim','capim','arbusto','boi','cerca','cerca','catavento','eucalipto'],dens:.34},
sul:{n:'Mata de Araucárias',ceu:['#4a8cc4','#dbe6e2'],chao:['#5c8d3e','#548438'],serra:['#87a8b0','#4d7a5a'],borda:'#a5875c',forma:'serra',flora:['araucaria','araucaria','araucaria','arbusto','capim','arvore','casa'],dens:.5},
mata:{n:'Mata Atlântica',ceu:['#3b93cf','#d5ecdf'],chao:['#4d9440','#458a39'],serra:['#7fb0aa','#3f7d4f'],borda:'#a8754a',forma:'serra',flora:['arvore','arvore','palmito','bananeira','arbusto','ipeRosa','arvore','casa'],dens:.6},
litoral:{n:'Litoral',ceu:['#1f97d6','#ffe9c4'],chao:['#8fb84c','#86ae45'],serra:['#86bcc0','#5a9d6a'],borda:'#e0c48c',forma:'coxilha',flora:['coqueiro','coqueiro','coqueiro','arbusto','capim','barraca','casa','bananeira'],dens:.46},
cerrado:{n:'Cerrado',ceu:['#2f86d0','#ffe2b0'],chao:['#b9a24c','#b19a45'],serra:['#b08f86','#a0704f'],borda:'#b9623a',forma:'chapada',flora:['torta','torta','capim','ipe','cupim','torta','arbusto','buriti','ema'],dens:.42},
pantanal:{n:'Pantanal',ceu:['#3d95cf','#ffdcae'],chao:['#7ea348','#6f9a52'],serra:['#8db0a6','#5e8a5c'],borda:'#a07a4b',forma:'plano',flora:['caranda','caranda','lagoa','capim','ipeRosa','lagoa','boi','arvore','tuiuiu'],dens:.44},
amazonia:{n:'Amazônia',ceu:['#3f8fbe','#dcefd9'],chao:['#3f8a3c','#387f35'],serra:['#5f9a84','#256440'],borda:'#a84f2c',forma:'floresta',flora:['castanheira','arvore','arvore','palmito','castanheira','bananeira','arbusto','arvore'],dens:.85},
lavrado:{n:'Lavrado de Roraima',ceu:['#2f8fd4','#ffeec2'],chao:['#a9ae4f','#a0a647'],serra:['#8ea5b4','#6e8f6e'],borda:'#b5683c',forma:'chapada',flora:['buriti','buriti','capim','capim','torta','cupim','boi'],dens:.34},
cocais:{n:'Mata dos Cocais',ceu:['#3493cf','#fbe7b8'],chao:['#77a043','#6e963c'],serra:['#8fb39a','#4f8550'],borda:'#b5713f',forma:'plano',flora:['babacu','babacu','babacu','arbusto','capim','casa','arvore'],dens:.55},
caatinga:{n:'Caatinga',ceu:['#2a8ad6','#ffdf9f'],chao:['#cf9a58','#c79150'],serra:['#c29a84','#a9684a'],borda:'#c0693c',forma:'inselberg',flora:['mandacaru','mandacaru','seca','seca','pedra','xique','casa','jumento'],dens:.38}
};
/* Álbum: 4 registros por bioma. */
const ALBUM={
pampa:[['Quero-quero','Ave barulhenta que defende o ninho no chão dos campos.'],['Umbu','Árvore de copa larga que dá sombra no campo aberto.'],['Corticeira','Dá flores vermelhas em terrenos úmidos.'],['Graxaim','Canídeo de hábitos noturnos, parente das raposas do campo.']],
sul:[['Gralha-azul','Enterra pinhões e ajuda a plantar araucárias.'],['Araucária','O pinheiro-do-paraná, que dá o pinhão.'],['Erva-mate','A folha do chimarrão e do tereré.'],['Bugio','O ronco do bugio se ouve de muito longe na mata.']],
mata:[['Mico-leão-dourado','Vive só na Mata Atlântica do Rio de Janeiro.'],['Pau-brasil','A árvore que deu nome ao país.'],['Tucano','O bico grande ajuda a soltar calor do corpo.'],['Jequitibá','Está entre as maiores árvores da Mata Atlântica.']],
litoral:[['Tartaruga marinha','A fêmea volta à praia para pôr os ovos na areia.'],['Caju','A castanha é o fruto de verdade; a parte suculenta é o pedúnculo.'],['Guaiamum','Caranguejo azulado que cava toca perto do mangue.'],['Baleia-jubarte','Vem ao litoral da Bahia no inverno para ter os filhotes.']],
cerrado:[['Lobo-guará','O maior canídeo da América do Sul gosta muito de fruta-do-lobo.'],['Ipê-amarelo','Floresce na seca, quase sem folhas.'],['Pequi','Cuidado com os espinhos do caroço!'],['Tamanduá-bandeira','Come milhares de formigas e cupins por dia.']],
pantanal:[['Tuiuiú','Ave-símbolo do Pantanal, de pescoço preto e vermelho.'],['Onça-pintada','O maior felino das Américas nada muito bem.'],['Capivara','O maior roedor do mundo.'],['Arara-azul','Faz ninho em ocos de árvores como o manduvi.']],
amazonia:[['Vitória-régia','A folha pode passar de 2 metros de diâmetro.'],['Boto-cor-de-rosa','Golfinho de água doce, cheio de lendas.'],['Seringueira','Do seu látex se faz a borracha.'],['Preguiça','Desce da árvore mais ou menos uma vez por semana.']],
lavrado:[['Buriti','Palmeira que indica água por perto.'],['Cavalo lavradeiro','Cavalos que vivem soltos nos campos de Roraima.'],['Monte Roraima','Tem topo plano e fica na fronteira de três países.'],['Caimbé','Árvore torta de folha áspera, comum no lavrado.']],
cocais:[['Babaçu','Da palmeira se aproveita quase tudo, do óleo à palha.'],['Guará','Ave vermelha; a cor vem do que ela come.'],['Carnaúba','A cera das folhas é usada até em polimento de carros.'],['Bumba meu boi','Festa que toma as ruas do Maranhão em junho.']],
caatinga:[['Mandacaru','Diz o povo que, quando floresce, a chuva está perto.'],['Asa-branca','A pomba da canção de Luiz Gonzaga.'],['Tatu-bola','Fecha-se numa bola para se proteger.'],['Umbuzeiro','Guarda água nas raízes para atravessar a seca.']]
};
/* A frota: da lata-velha ao ônibus. vagas = encomendas; pass = passageiros; ton = toneladas; nv = nível; c,l = tamanho */
const CARROS={
velho:{mar:4,n:'Besouro velho',d:'Enferrujado, fraco e soltando fumaça',m:'besouro',vmax:68,acel:.5,kml:10,tanque:30,lit:140,kg:120,pass:0,res:.7,giro:.9,freio:.7,barro:.8,c:4,l:1.6,nv:1,p:0},
besouro:{mar:4,n:'Besouro reformado',d:'Econômico e valente, leva três pessoas',m:'besouro',vmax:118,acel:1,kml:13,tanque:45,lit:260,kg:200,pass:3,res:1,giro:1,freio:1,barro:1,c:4,l:1.6,nv:1,p:2500},
minivan:{mar:5,n:'Minivan',d:'Porta-malas grande e seis lugares, a faz-tudo da estrada',m:'minivan',vmax:122,acel:.95,kml:11.5,tanque:55,lit:700,kg:420,pass:6,res:1.15,giro:1,freio:1.05,barro:.95,c:4.5,l:1.8,nv:2,p:5000},
perua:{mar:4,n:'Perua',d:'Oito lugares para lotação',m:'perua',vmax:106,acel:.85,kml:11,tanque:52,lit:950,kg:500,pass:8,res:1.1,giro:.95,freio:1,barro:1,c:4.3,l:1.75,nv:2,p:7500},
picape:{mar:5,n:'Picape',d:'Uma tonelada na caçamba, e encara o barro',m:'picape',vmax:128,acel:1.05,kml:9.5,tanque:65,lit:1200,kg:1000,pass:1,res:1.5,giro:1,freio:1.05,barro:1.9,c:4.8,l:1.8,nv:3,p:12000},
caminhao:{mar:6,n:'Caminhão baú',d:'Oito toneladas de carga fechada',m:'caminhao',vmax:104,acel:.62,kml:4.6,tanque:190,lit:42000,kg:8000,pass:0,res:2.2,giro:.78,freio:.85,barro:1.1,c:9,l:2.4,nv:4,p:28000},
boiadeiro:{mar:6,n:'Caminhão boiadeiro',d:'Catorze toneladas, o rei do frete',m:'boiadeiro',vmax:100,acel:.58,kml:4,tanque:230,lit:70000,kg:14000,pass:0,res:2.4,giro:.75,freio:.85,barro:1.2,c:9,l:2.4,nv:5,p:45000},
onibus:{mar:6,n:'Ônibus de viagem',d:'Quarenta e dois passageiros para levar com carinho',m:'onibus',vmax:112,acel:.66,kml:4.2,tanque:250,lit:6500,kg:2500,pass:42,res:2,giro:.74,freio:.95,barro:.8,c:10.5,l:2.4,nv:6,p:60000}
};
/* pontos para chegar a cada nível de motorista */
/* peso vazio de cada veículo, em kg: é o que decide quem empurra quem na batida */
const MASSA={velho:780,besouro:800,minivan:1350,perua:1150,picape:1300,caminhao:7800,boiadeiro:8600,onibus:11500,carroA:1050,carroB:1050,carroC:1050,moto:230};
const NIVEIS=[0,0,60,170,340,580,900,1300,1800,2400,3200];
const TITULOS=['','Novato do volante','Motorista de bairro','Estradeiro','Caminhoneiro','Rei do frete','Comandante','Lenda da BR','Lenda da BR','Lenda da BR','Lenda da BR'];
const CORES=['#f2b705','#1f6fc4','#d8402f','#2f9a57','#f4efe2'];
const MELHORIAS={
tanque:{n:'Tanque maior',d:'Cabe 40% mais gasolina',p:450},
susp:{n:'Suspensão reforçada',d:'Buraco machuca metade',p:400},
motor:{n:'Motor revisado',d:'Mais força e mais 12 km/h',p:650},
farol:{n:'Farol de milha',d:'Enxerga longe à noite e na neblina',p:300},
bagageiro:{n:'Bagageiro de teto',d:'Mais 150 litros e 50 kg no teto',p:500}
};
const GAS=6, MULTA=130, MULTA2=195, GUINCHO=160;
const DIAS_FASE=[[0,'Madrugada'],[6,'Manhã'],[12,'Tarde'],[18,'Noite']];
