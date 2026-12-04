# Validar o marco 0.3

1. Abra https://lochesystem.github.io/sonic1-web-recomp/ . Confira **MARCO 0.3**.
2. Selecione o mesmo ZIP original ou a ROM .md/.bin/.gen. Ela permanece no navegador.
3. Na tela inicial, Sonic deve aparecer após meio segundo, subir e mover o dedo. A água muda de cor; o cenário permanece parado.
4. Teste **Pausar**, **Continuar** e **Reiniciar abertura**.
5. Clique em **Start / Enter**: a abertura deve pausar e informar que a fase jogável ainda não está implementada. Para Enter, clique primeiro no quadro para dar foco.
6. O logo SEGA do marco anterior e a CalcSine continuam abaixo. Em ângulo 0: seno 0/cosseno 256; em 64: seno 256/cosseno 0.
7. Selecione um arquivo inválido: os dois quadros devem ser limpos e os controles desativados.

Ainda não há música, fase jogável, transição original de Start para GHZ ou scrolling do cenário de título. O texto gráfico PRESS START está ausente como na revisão original 00, sem aplicar o bugfix da comunidade.

## Evidências

- `verify.py`: 66.560 comparações de D0/D1 de CalcSine com o 68000 original.
- `verify-assets.py`: saídas completas de NemDecToRAM (0x1452), EniDec (0x171e) e KosDec (0x189c) em 21 casos: nove blocos SEGA/título/GHZ e bases de tile alternativas. Sem divergências. A composição estática SEGA é conferida com um compositor independente em Python, não um VDP completo.
- `verify-title.py`: 512 ticks de TitleSonic (0xA61C) e AnimateSprite na ROM original, comparando visibilidade, posição Y e quadro. DisplaySprite (0xD604), que submete à fila de desenho, é isolado como RTS no núcleo de teste; sua chamada é registrada. Sem divergências.

Hashes de quadros do título são snapshots de regressão do candidato, **não** uma comparação independente com framebuffer do Mega Drive. A composição teve inspeção visual; não afirmamos precisão integral do VDP, áudio ou temporização de toda a abertura. Cores usam escala digital linear de 3 bits por canal.
