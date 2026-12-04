# Teste de movimento — marco 0.4

Carregue a ROM e use Start na tela inicial ou Iniciar/reiniciar teste. Setas movem, Espaço/Z pulam. Os botões de toque permitem jogar no celular. Segurar o botão de pulo produz um salto maior. Perder foco ou cancelar o toque limpa os botões para evitar movimento preso.

## O que já foi conferido

`groundSpeed` reproduz a saída de inércia das rotinas Sonic_MoveLeft (0x1307E), Sonic_MoveRight (0x130EA) e atrito (0x12FC2 até 0x12FEE). Todas as velocidades iniciais de -1536 a 1536 foram comparadas nas três direções em Unicorn/M68000: 9.219 casos, zero divergências. QueueSound2 foi isolada como RTS. O teste cobre apenas a inércia resultante, ângulo zero e parâmetros padrão: aceleração 12, desaceleração 128, limite 1536 (unidades 8.8). Não prova equivalência do movimento integrado.

Sprites são lidos dos mapas originais em 0x211E2, DPLC em 0x217FE e arte crua em 0x21AFE. A paleta Sonic vem de 0x2388. Os blocos/tabelas foram localizados por correspondência binária com s1disasm. Os dados não são distribuídos no código.

## Limites explícitos

O piso é uma plataforma sintética desenhada no laboratório. Não há sensores de colisão originais, rampas, loops, câmera, anéis, inimigos ou áudio. O backdrop usa os dados já carregados da GHZ, mas isto não é o layout jogável da GHZ.

O pulo usa constantes observadas (impulso 0x680, gravidade 0x38, corte ao soltar -0x400, aceleração aérea 0x18), com integração de estudo e colisão simplificada no piso. Não foi validado integralmente contra o original. Seleção/tempo de quadros da corrida e do salto são provisórios. Não chamar esse movimento completo de fiel ou 1:1.

Próximo passo: substituir a plataforma e a colisão por terreno/sensores originais e comparar replays de estado no mesmo tick.
