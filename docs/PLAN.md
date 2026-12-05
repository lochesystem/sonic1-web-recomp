# Plano verificável do port

Repositório: https://github.com/lochesystem/sonic1-web-recomp
Laboratório: https://lochesystem.github.io/sonic1-web-recomp/

| Marco | Estado | O que o usuário valida | Critério técnico |
|---|---|---|---|
| 0 — identidade/CalcSine | Concluído | ZIP/ROM aceito, seno/cosseno e bolinha | SHA-256 exato e 66.560 casos de D0/D1 sem divergência |
| 1 — primeira imagem | Concluído | Logo SEGA original, estático, fundo branco, sem som | Saída completa de Nemesis/Enigma igual ao 68000; compositor independente confere pixels |
| 2 — tela inicial | Parcial concluído (0.3) | Sonic aparece e anima, água muda de cor, Start reconhecido; cenário parado e sem som | 23 casos de codecs e 512 ticks do objeto Sonic iguais ao 68000; composição visual sem comparação independente de framebuffer |
| 3 — movimento | Trecho validado 0.6 | Andar, frear e pular no começo da GHZ; toque e teclado | 9.219 saídas de inércia de chão iguais ao original. 3.740 estados de movimento iguais ao original em 17 replays; animação e cobertura geral ainda parciais; sem rolamento no chão |
| 4 — Green Hill Act 1 | Trecho inicial 0.7 | Câmera, rampas, loops, anéis, inimigos, dano e fim do ato | Completar a fase e comparar estados/eventos; não usar física aproximada |
| 5 — jogo completo | Pendente | Outras fases, água, especiais, chefes, áudio e final | Cobertura registrada por ato e sistema; regressões automatizadas |

## Arquitetura

Este marco usa JavaScript para descompactação e um compositor Canvas de dois planos. Isso permite validar dados e regras antes de decidir a base final do port. Ainda não existe tradução completa da CPU ou runtime completo do Mega Drive. A escolha entre continuar traduzindo lógica, adaptar um port existente ou integrar um recompilador C/WASM permanece pendente de avaliação técnica e de licenças. Não prometemos que os decodificadores implementados equivalem a um port completo.

O disassembly s1disasm é uma referência de pesquisa. s1-port requer REV01 (nossa ROM é REV00). Avaliar diferenças antes de reutilizar código. segagenesisrecomp é outro candidato; documentar eventual fallback interpretado. Um emulador compilado para WASM não deve ser apresentado como recompilação do jogo.

## Análise

Ghidra headless instalado/funcional. Ponte REA→Ghidra bloqueada pelo socket local neste ambiente. Três entradas conhecidas foram inspecionadas diretamente no Ghidra; isso não garante descoberta de todas as funções nem pseudocódigo correto. A validação de traduções continua baseada na execução original em Unicorn.

## Próxima entrega

Trecho ampliado para 1856 pixels, com uma ponte flexível, o primeiro Motobug, ataque pelo pulo, dano, perda/recuperação de anéis e morte/reinício. Mantidos HUD de estudo, extração de sprites e enquadramento. As rotinas isoladas de deformação, movimento do inimigo e estados iniciais de dano têm comparações independentes (OBJECTS.md). A integração ainda é parcial. Próximo: ampliar a cobertura das interações e tratar a parede curva/loops antes de avançar o limite. Outros inimigos, monitores, checkpoints e áudio seguem pendentes.
