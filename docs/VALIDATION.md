# Validar o marco 0.6.0

1. Abra https://lochesystem.github.io/sonic1-web-recomp/ . Confira **MARCO 0.6.0**.
2. Selecione o mesmo ZIP original ou a ROM .md/.bin/.gen. Ela permanece no navegador.
3. Na tela inicial, Sonic deve aparecer após meio segundo, subir e mover o dedo. A água muda de cor; o cenário permanece parado.
4. Teste **Pausar**, **Continuar** e **Reiniciar abertura**.
5. Clique em **Start / Enter**: a abertura deve pausar e abrir o trecho de teste. Use ←/→ e Espaço/Z ou os botões de toque para andar e pular. Teste frear invertendo a direção e compare um toque curto no pulo com segurar o botão. Para Enter, clique primeiro no quadro para dar foco.
6. O logo SEGA do marco anterior e a CalcSine continuam abaixo. Em ângulo 0: seno 0/cosseno 256; em 64: seno 256/cosseno 0.
7. Selecione um arquivo inválido: os dois quadros devem ser limpos e os controles desativados.

O teste agora usa o terreno original da GHZ, limitado aos primeiros 1024 pixels. Ande até o fim: a câmera deve acompanhar e o Sonic deve subir as pequenas inclinações. Confira X=1012 e a mensagem de fim do trecho; reinicie e teste pulos curtos e longos. Ainda não há música, pontes, objetos de plataforma, loops, inimigos, transição original de Start para GHZ ou scrolling do título. O texto gráfico PRESS START está ausente como na revisão original 00, sem aplicar o bugfix da comunidade.

## Evidências

- `verify.py`: 66.560 comparações de D0/D1 de CalcSine com o 68000 original.
- `verify-assets.py`: saídas completas de NemDecToRAM (0x1452), EniDec (0x171e) e KosDec (0x189c) em 23 casos: onze blocos SEGA/título/GHZ e bases de tile alternativas. Sem divergências. A composição estática SEGA é conferida com um compositor independente em Python, não um VDP completo.
- `verify-title.py`: 512 ticks de TitleSonic (0xA61C) e AnimateSprite na ROM original, comparando visibilidade, posição Y e quadro. DisplaySprite (0xD604), que submete à fila de desenho, é isolado como RTS no núcleo de teste; sua chamada é registrada. Sem divergências.

Hashes de quadros do título são snapshots de regressão do candidato, **não** uma comparação independente com framebuffer do Mega Drive. A composição teve inspeção visual; não afirmamos precisão integral do VDP, áudio ou temporização de toda a abertura. Cores usam escala digital linear de 3 bits por canal.

- `verify-ground.py`: 9.219 saídas de inércia de chão iguais às rotinas originais; detalhes e limites em PLAY.md.


## Carregamento automático (0.6.0)

- Na primeira visita, selecione o ZIP/ROM validado. Aguarde a mensagem de ROM guardada neste navegador.
- Recarregue: a abertura deve aparecer automaticamente, com a mensagem de ROM carregada automaticamente, sem selecionar arquivo.
- Selecionar um arquivo inválido não deve substituir a cópia válida guardada. Ao recarregar, a cópia anterior continua funcionando.
- Clique em Esquecer ROM salva: a cópia local é removida e os controles são desativados. Recarregar não deve restaurar o jogo até uma nova seleção válida.
- Se o navegador não permitir guardar a ROM, o jogo ainda deve funcionar naquela sessão e informar que a seleção será necessária novamente.

O IndexedDB guarda somente a ROM qualificada, após validação de identidade e carregamento. O armazenamento é local ao aparelho/perfil/origem e pode ser limpo pelo usuário ou navegador. Não há envio da ROM para GitHub ou outro servidor. Não confundir este armazenamento de ROM com savegame: progresso do jogo não é persistido por esta mudança.

## Terreno (0.6.0)

- `python3 tools/verify-terrain.py CAMINHO_ROM`: 26.939 consultas de chão/parede normais e invertidas, comparando distância e ângulo com o 68000 original. Zero divergências; detalhes em TERRAIN.md.
- `node tools/verify-section.mjs CAMINHO_ROM_BIN`: percurso de 600 ticks, aterrissagem, contato dos pés, limite do trecho, pulos de altura variável e repetibilidade. É regressão da integração candidata, não prova independente da física completa.
- Evidências: `evidence/terrain-verification.json` e `evidence/section-verification.json`.

## Anéis, reinício e extração (0.6.0)

1. Inicie o trecho e corra para a direita. Os três primeiros anéis ficam acima do caminho: pule em movimento para coletá-los. O contador deve subir uma vez por anel e o brilho deve desaparecer.
2. Reinicie: tempo/contagem voltam a zero, Sonic retorna a X=80 e os anéis reaparecem.
3. Na seção Sprites do Sonic, escolha quadros 0–87 e prévias; pause para inspecionar. Quadro 0 é vazio.
4. Baixe PNG individual, spritesheet, JSON e Extrair tudo (.zip). O ZIP deve conter 90 arquivos: 88 quadros, spritesheet e JSON. Confirme transparência e alinhamento pelas origens do JSON.
5. Confira `evidence/movement-verification.json`: 17 replays, 3.740 estados sem divergências contra os modos originais. `evidence/sprite-verification.json`: 88 quadros sem divergências contra DPLC original + compositor independente. `evidence/ring-verification.json`: posições e regressões de coleta/reinício.

As prévias usam tempo fixo, o HUD é de estudo e não há áudio de coleta. Downloads são gerados localmente. Estes testes não demonstram equivalência de toda a fase ou do motor completo.
