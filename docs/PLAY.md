# Teste de movimento — marco 0.4

Carregue a ROM e use Start na tela inicial ou Iniciar/reiniciar teste. Setas movem, Espaço/Z pulam. Os botões de toque permitem jogar no celular. Segurar o botão de pulo produz um salto maior. Perder foco ou cancelar o toque limpa os botões para evitar movimento preso.

## O que já foi conferido

`groundSpeed` reproduz a saída de inércia das rotinas Sonic_MoveLeft (0x1307E), Sonic_MoveRight (0x130EA) e atrito (0x12FC2 até 0x12FEE). Todas as velocidades iniciais de -1536 a 1536 foram comparadas nas três direções em Unicorn/M68000: 9.219 casos, zero divergências. QueueSound2 foi isolada como RTS. O teste cobre apenas a inércia resultante, ângulo zero e parâmetros padrão: aceleração 12, desaceleração 128, limite 1536 (unidades 8.8). Não prova equivalência do movimento integrado.

Sprites são lidos dos mapas originais em 0x211E2, DPLC em 0x217FE e arte crua em 0x21AFE. A paleta Sonic vem de 0x2388. Os blocos/tabelas foram localizados por correspondência binária com s1disasm. Os dados não são distribuídos no código.

## Movimento integrado — 0.6.0

A comparação independente executa Sonic_MdNormal (0x12E18) e Sonic_MdJump (0x12E3C) da ROM original com terreno nos endereços de RAM originais. Apenas QueueSound2 é isolada como RTS. Foram corrigidos o início do salto antes da aceleração, a ausência de deslocamento no primeiro tick do salto, a manutenção da velocidade Y no chão, a gravidade antes da resolução aérea e a regra de aterrissagem (distância estritamente negativa e transferência de velocidade por ângulo).

`python3 tools/verify-movement.py ROM.bin` compara 17 sequências de 220 ticks (3.740 estados), com caminhada, freada/inversão, desaceleração livre e pulos em sete instantes com toque/segurar. Sem divergências em X/Y 8.8, velocidades X/Y, inércia, ângulo e chão/ar. Não compara câmera, animação, objetos, anéis, loops, limite artificial ou todo o conjunto possível de entradas/estados. Evidência: `evidence/movement-verification.json`.

## Terreno e limites

O layout original da GHZ é limitado aos primeiros 1856 pixels (fim em X=1844), antes de uma parede curva que depende da física de loops. Veja TERRAIN.md. A câmera mantém o centro de Sonic no chão a 136 pixels do topo. Quedas fora do mapa reiniciam a sessão. Uma ponte, Motobug e dano estão disponíveis (OBJECTS.md). Loops e áudio seguem ausentes. Anéis e HUD de estudo estão documentados em RINGS.md.

A seleção/temporização dos quadros de caminhada, freada e salto continuam parciais. Fora dos cenários comparados, física e colisão precisam de mais cobertura. Não chamar o jogo completo de fiel ou 1:1.

Próximo passo: ampliar a cobertura de interações e tratar a parede curva/loops antes de avançar o limite.
