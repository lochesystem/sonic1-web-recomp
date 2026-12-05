# Ponte, Motobug e dano — marco 0.7.0

O trecho passa de 1024 para **1856 pixels** (limite artificial em X=1844). A primeira ponte usa 12 segmentos, centro X=1192/Y=904. O primeiro Motobug nasce em X=832/Y=940. Posições e subtipos vêm do layout GHZ1 da ROM (0x6B096). O limite evita a parede curva perto de X=1895, que depende de física de loops ainda ausente. Outros objetos do layout não são implicitamente implementados: monitores, Buzz Bomber, Chopper e outras plataformas seguem ausentes.

## Dados e implementação

| Dado da ROM REV00 | Offset |
|---|---|
| Arte / mapas da ponte | 0x2F582 / 0x7934 |
| Profundidades / alinhamento da deformação | 0x76CC / 0x77DC |
| Arte / mapas do Motobug | 0x37582 / 0xF7A0 |
| Arte / mapas da explosão | 0x39AB8 / 0x8EC6 |

`objects.js` lê as tabelas e calcula a deformação com CalcSine, posição do segmento e carga de 0 a 64, em passos de 4. A ponte sustenta Sonic por cima, acompanha o segmento sob seus pés e relaxa quando ele sai ou pula. Troncos e apoios usam arte e mapas da ROM.

O Motobug cai até encontrar chão, patrulha a 1 pixel/tick, para em desníveis fora de -8..11 pixels, aguarda 60 ticks e troca de direção. A arte, três quadros principais, fumaça e explosão são da ROM. Sua ativação por câmera é simplificada; não reproduz o carregador de objetos original inteiro.

Sonic ataca em forma de bola no pulo. Contato sem atacar e sem proteção temporária causa dano: velocidade de recuo X=±0x200, Y=-0x400, inércia zero, estado de ferido e timer de proteção 120. Contato sem anéis inicia morte com Y=-0x700. O reinício automático após 120 ticks de morte restaura o trecho completo, sem sistema de vidas ou checkpoint. A rotina de ferido bloqueia controle aéreo até aterrissar, usa gravidade 48 e mantém a proteção, que começa a contar ao voltar ao estado normal.

Até 32 anéis são espalhados com velocidades derivadas de CalcSine/espalhamento 0x288. Têm gravidade 24, quique amortecido, vida de 255 ticks e podem ser recuperados quando o timer de proteção estiver abaixo de 90. A distribuição das checagens de chão, temporizador e ordem de execução são parciais. Não há promessa de equivalência de todo o sistema original de anéis perdidos.

`game.js` coordena o estado da sessão sem DOM, compartilhado pelo jogo e pelos testes. `player.js` contém o movimento; `play.js` mantém controles e composição. A câmera conserva o enquadramento do marco 0.5.1. O HUD é de estudo: anéis, tempo e Motobugs derrotados. Não há áudio, vidas, pontuação, libertação de animais, rolamento no chão ou física de loops.

## Evidência independente e seus limites

- `verify-objects.py`: 204 configurações de Bri_Bend original (0x7620), cobrindo todos os 12 segmentos pisados e carga 0..64 em passos de 4. **2448 posições de segmentos sem divergências**.
- Mesmo teste: **550 ticks** executando MotoBug original (0xF61A) em Unicorn/M68000. X/Y, velocidades, modo, direção e espera relevante iguais. A câmera do oráculo acompanha o inimigo para mantê-lo carregado. Não prova ordem/ativação de objetos nem a temporização visual completa.
- `verify-damage.py`: quatro estados iniciais comparados com HurtSonic (0x1AFF4), incluindo ramo de morte: com/sem anéis e colisão dos dois lados. Velocidades, inércia, ângulo, ar, rotina e timer iguais. Só QueueSound2 é isolada como RTS. Não compara o combate inteiro ou a recuperação subsequente.
- Os três novos blocos Nemesis passaram na comparação com o descompactador original (26 casos de codecs no total).
- `verify-game.mjs`: regressões da integração candidata: percurso até X=1844 derrotando Motobug e atravessando a ponte; parar/pular/retornar na ponte; ponte por cima; dano após coletar três anéis, recuperação de ao menos um; invulnerabilidade; morte/reinício completo; expiração de anéis; virada do Motobug no desnível; repetibilidade. Não é um replay independente do motor de objetos completo.

As 17 sequências de movimento do marco 0.6 continuam sem divergências nos 3740 estados, com os objetos ausentes do oráculo nesses cenários. A nova integração de pontes e combate não deve ser chamada de 1:1 com o jogo completo.
