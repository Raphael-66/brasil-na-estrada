# cidades de fora: id, nome, pais, lon, lat, pop (aprox. da cidade)
C=[l.split('|') for l in '''CHY|Chuy|UY|-53.46|-33.69|12000
PDE|Punta del Este|UY|-54.95|-34.88|110000
MVD|Montevidéu|UY|-56.16|-34.82|1300000
COL|Colonia del Sacramento|UY|-57.84|-34.42|30000
STO|Salto|UY|-57.93|-31.39|108000
BUE|Buenos Aires|AR|-58.42|-34.62|3120000
CND|Concordia|AR|-58.2|-31.45|170000
POS|Posadas|AR|-55.93|-27.4|360000
CRR|Corrientes|AR|-58.8|-27.48|390000
SFN|Santa Fe|AR|-60.7|-31.63|430000
ROS|Rosário|AR|-60.67|-32.95|1030000
COR|Córdoba|AR|-64.19|-31.42|1500000
TUC|Tucumán|AR|-65.22|-26.82|600000
SLA|Salta|AR|-65.41|-24.79|620000
JUY|Jujuy|AR|-65.3|-24.19|310000
SLU|San Luis|AR|-66.34|-33.3|180000
MZA|Mendoza|AR|-68.84|-32.89|115000
MDQ|Mar del Plata|AR|-57.56|-38|680000
BHI|Bahía Blanca|AR|-62.27|-38.72|335000
NQN|Neuquén|AR|-68.06|-38.95|285000
BRC|Bariloche|AR|-71.31|-41.13|135000
PMY|Puerto Madryn|AR|-65.05|-42.77|100000
CRD|Comodoro Rivadavia|AR|-67.5|-45.86|200000
RGL|Río Gallegos|AR|-69.22|-51.62|115000
USH|Ushuaia|AR|-68.3|-54.8|82000
ASU|Assunção|PY|-57.6|-25.29|460000
ENC|Encarnación|PY|-56.08|-27.17|105000
PJC|Pedro Juan Caballero|PY|-55.74|-22.56|120000
SCZ|Santa Cruz de la Sierra|BO|-63.18|-17.79|1600000
CBB|Cochabamba|BO|-66.16|-17.39|660000
ORU|Oruro|BO|-67.11|-17.96|290000
LPZ|La Paz|BO|-68.13|-16.5|755000
UYU|Uyuni|BO|-66.83|-20.46|30000
SRE|Sucre|BO|-65.26|-19.04|300000
SCL|Santiago|CL|-70.65|-33.45|5400000
VAP|Valparaíso|CL|-71.6|-33.05|300000
LSC|La Serena|CL|-71.25|-29.9|250000
ANF|Antofagasta|CL|-70.39|-23.65|400000
SPA|San Pedro de Atacama|CL|-68.2|-22.91|11000
ARI|Arica|CL|-70.3|-18.48|240000
CCP|Concepción|CL|-73.05|-36.83|230000
PMT|Puerto Montt|CL|-72.94|-41.47|250000
PUQ|Punta Arenas|CL|-70.92|-53.16|130000
LIM|Lima|PE|-77.03|-12.05|10000000
CUZ|Cusco|PE|-71.97|-13.53|430000
AQP|Arequipa|PE|-71.54|-16.4|1000000
PUN|Puno|PE|-70.02|-15.84|130000
NZC|Nazca|PE|-74.94|-14.83|27000
PEM|Puerto Maldonado|PE|-69.19|-12.6|85000
TRU|Trujillo|PE|-79.03|-8.11|920000
PIU|Piura|PE|-80.63|-5.19|480000
UIO|Quito|EC|-78.49|-.2|1780000
GYE|Guayaquil|EC|-79.9|-2.17|2600000
CUE|Cuenca|EC|-79|-2.9|360000
BOG|Bogotá|CO|-74.08|4.65|7400000
MDE|Medellín|CO|-75.57|6.25|2500000
CLO|Cali|CO|-76.53|3.44|2250000
CTG|Cartagena|CO|-75.5|10.4|900000
CUC|Cúcuta|CO|-72.5|7.89|750000
CCS|Caracas|VE|-66.9|10.48|1950000
VLN|Valência|VE|-68|10.17|830000
MAR|Maracaibo|VE|-71.63|10.64|1600000
PZO|Ciudad Guayana|VE|-62.65|8.3|700000
SEV|Santa Elena de Uairén|VE|-61.11|4.6|30000
GTY|Georgetown|GY|-58.15|6.8|120000
PBM|Paramaribo|SR|-55.17|5.84|240000
CAY|Caiena|GF|-52.32|4.92|63000'''.split('\n')]
# estradas: a b tipo nome [pontos de passagem]
E=[l.split('|') for l in '''x07|CHY|s|BR-471, Estrada do Chuí|
CHY|PDE|s|Ruta 9|
PDE|MVD|d|Ruta Interbalnearia|
MVD|COL|d|Ruta 1|
COL|STO|s|Ruta 21 e Ruta 3|-58.0,-33.1
STO|CND|s|Ponte de Salto Grande|
MVD|x08|s|Ruta 5|-56.2,-33.4;-55.98,-31.75
x00|STO|s|Ruta 3, por Bella Unión|-57.55,-30.3
CND|BUE|d|Ruta Nacional 14|-58.5,-32.8;-59.0,-34.1
x00|CND|s|Ruta Nacional 14|-57.9,-30.6
x00|CRR|s|Ruta Nacional 123|-58.1,-29.2
c061|POS|s|Ruta Nacional 14|-56.05,-28.55
igu|POS|s|Ruta Nacional 12|-54.65,-26.4
POS|CRR|s|Ruta Nacional 12|
CRR|SFN|s|Ruta Nacional 11|-59.65,-29.15
CRR|SLA|s|Ruta Nacional 16|-60.45,-26.8;-64.2,-25.1
SFN|ROS|d|Autopista Rosario-Santa Fe|
ROS|BUE|d|Ruta Nacional 9|
SFN|COR|d|Ruta Nacional 19|
ROS|COR|d|Ruta Nacional 9|-63.2,-32.4
TUC|COR|s|Ruta Nacional 9|-64.27,-27.8
SLA|TUC|s|Ruta Nacional 9|
SLA|JUY|d|Ruta Nacional 9|
JUY|SPA|s|Paso de Jama|-65.9,-23.65;-67.0,-23.25
JUY|UYU|s|Ruta Nacional 9|-65.35,-23.2;-65.6,-22.1;-65.72,-21.45
BUE|SLU|d|Ruta Nacional 7|-60.95,-34.6;-65.46,-33.67
COR|SLU|d|Autopista de las Serranías|-64.9,-33.0
SLU|MZA|d|Ruta Nacional 7|
BUE|MDQ|d|Autovía 2|
MDQ|BHI|s|Ruta Nacional 228|-60.2,-38.35
BUE|BHI|s|Ruta Nacional 3|-59.85,-36.78
BHI|NQN|s|Ruta Nacional 22|
NQN|BRC|s|Ruta Nacional 237|
NQN|MZA|s|Ruta Nacional 40|-69.6,-35.5
BHI|PMY|s|Ruta Nacional 3|-63.0,-40.8;-65.0,-40.75
PMY|CRD|s|Ruta Nacional 3|
CRD|RGL|s|Ruta Nacional 3|-67.7,-49.3
RGL|USH|s|Ruta Nacional 3|-69.5,-52.45;-68.7,-53.4;-67.7,-53.8
RGL|PUQ|s|Ruta 255|-70.3,-52.2
BRC|CRD|s|Ruta Nacional 40|-71.3,-42.9;-70.4,-44.6
BRC|PMT|s|Paso Cardenal Samoré|-71.65,-40.75;-73.1,-40.55
MZA|SCL|s|Paso Los Libertadores|-70.0,-32.83
cde|ASU|d|Ruta PY02|
ASU|ENC|s|Ruta PY01|
ENC|POS|s|Ponte San Roque González|
cde|ENC|s|Ruta PY06|
dou|PJC|s|BR-463|
PJC|ASU|s|Ruta PY05|-56.45,-23.4
ASU|CRR|s|Ruta Nacional 11|-58.15,-26.2
ASU|SCZ|s|Ruta Transchaco PY09|-60.0,-22.35;-63.5,-20.0
x24|SCZ|s|Ruta 4, Bioceánica|-60.75,-17.85
SCZ|CBB|s|Ruta 4|
SCZ|SRE|s|Ruta 7|-64.15,-18.2
CBB|ORU|d|Ruta 4|
ORU|LPZ|d|Ruta 1|
ORU|UYU|s|Ruta 30|-66.9,-18.9
SRE|UYU|s|Ruta 5|-65.75,-19.58
SRE|CBB|s|Ruta 6|-65.3,-18.1
LPZ|PUN|s|Ruta 1, pelo Titicaca|-69.0,-16.55
LPZ|ARI|s|Paso Chungará|-68.2,-17.25;-69.2,-18.25
SCL|VAP|d|Ruta 68|
SCL|LSC|d|Ruta 5 Norte|
LSC|ANF|d|Ruta 5 Norte|-70.33,-27.37
ANF|SPA|s|Ruta 25|-68.93,-22.46
ANF|ARI|s|Ruta 5 Norte|-69.65,-20.3
SCL|CCP|d|Ruta 5 Sur|-71.65,-35.43
CCP|PMT|d|Ruta 5 Sur|-72.6,-38.74
ARI|AQP|s|Panamericana Sur|-70.25,-18.0
AQP|PUN|s|Ruta 30B|
PUN|CUZ|s|Ruta 3S|
CUZ|PEM|s|Interoceánica Sur|
PEM|rbr|s|Estrada do Pacífico, BR-317|-69.55,-10.95
AQP|NZC|s|Panamericana Sur|-72.7,-16.6
NZC|CUZ|s|Ruta 30A|-72.9,-13.65
NZC|LIM|d|Panamericana Sur|
LIM|TRU|d|Panamericana Norte|
TRU|PIU|d|Panamericana Norte|
PIU|GYE|s|Panamericana, por Tumbes|-80.45,-3.55;-79.95,-3.27
GYE|CUE|s|Ruta E582|
GYE|UIO|s|Ruta E25|-79.47,-1.0
CUE|UIO|s|Ruta E35|-78.65,-1.67
UIO|CLO|s|Panamericana|-77.28,1.21
CLO|BOG|s|Ruta Nacional 40|-75.7,4.5
CLO|MDE|s|Ruta Nacional 25|-75.85,4.9
MDE|BOG|d|Autopista Medellín-Bogotá|
MDE|CTG|s|Troncal de Occidente|-75.4,9.3
BOG|CUC|s|Ruta Nacional 55|-73.1,7.1
CUC|MAR|s|Troncal 6|
CTG|MAR|s|Troncal del Caribe|-74.2,11.2;-72.3,11.35
MAR|VLN|s|Troncal 17|-69.35,10.07
CUC|VLN|s|Troncal 5|-70.2,8.6
VLN|CCS|d|Autopista Regional del Centro|
CCS|PZO|s|Troncal 9|-64.6,10.2;-63.55,8.1
PZO|SEV|s|Troncal 10, pela Gran Sabana|
SEV|bvb|s|BR-174|
bvb|GTY|t|Trilha de Lethem|-59.8,3.38;-58.6,5.0
GTY|PBM|s|Estrada da Costa|-57.5,6.28;-57.0,5.95
PBM|CAY|s|Route Nationale 1|-54.05,5.5
CAY|mcp|s|BR-156|-51.83,3.84'''.split('\n')]
