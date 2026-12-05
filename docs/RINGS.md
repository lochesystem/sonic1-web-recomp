# Anéis e HUD de estudo — 0.6.0

`web/rings.js` lê grupos de objetos GHZ1 na ROM (0x6B096), identifica ID 0x25 e expande a quantidade/orientação/subtipo usando Ring_PosData original em 0x9B3E. Lê arte Nemesis em 0x39564 e mapas em 0x9F92. O codec deste bloco foi comparado com o descompactador 68000 original.

Dentro de X<1024 existem 9 anéis: três em Y=864, alcançáveis com um pulo em movimento, e seis numa rota superior em Y=556..676 que ainda não é acessível no trecho implementado. Não movemos esses anéis para fabricar um percurso. Os anéis giram em quatro quadros, com avanço a cada oito ticks; a coleta mostra quatro quadros de brilho a cada seis ticks.

A coleta usa sobreposição de caixas com larguras e alturas derivadas da rotina ReactToItem (Sonic com meia largura 8 e altura menos 3; anel com raios 6×6). Cada anel conta uma vez por sessão. O compositor e a ordem de objetos não reproduzem todo o pipeline original. O HUD é de estudo (contagem e tempo a 60 ticks/s), não a arte/rotina original do HUD. O tempo para ao alcançar o limite; reiniciar ou cair fora do mapa restaura anéis, contagem e tempo.

`node tools/verify-rings.mjs ROM.bin` confere as nove posições, simula coleta dos três primeiros, evita duplicação, confere reinício/tempo e exercita o ZIP. Testes de regressão da implementação candidata; não equivalência do motor de objetos inteiro. O marco 0.7 acrescenta dano e anéis perdidos recuperáveis (OBJECTS.md). O leitor do jogo usa agora o limite de 1856 pixels; a checagem histórica deste teste continua focada em X<1024. Não há som de coleta, vidas extras ou persistência de progresso.
