# Plano do port

1. **Identidade e primeira rotina:** validar ROM, traduzir CalcSine e testar contra M68000. Implementado.
2. **Análise com REA:** instalar um provedor compatível, importar como binário Motorola 68000 big-endian no endereço 0 e confirmar vetores/reset e funções. Documentar evidências e limitações. Pendente.
3. **Escolher arquitetura:** avaliar compilação do código traduzido para WebAssembly via Emscripten, preservando RAM, larguras inteiras, registradores e acesso ao barramento. Avaliar segagenesisrecomp e s1-port, suas dependências/licenças e diferenças de revisão antes de adotar. Pendente.
4. **Runtime mínimo web:** VDP, plano de fundo, sprites, controles, interrupções e agendamento. Primeiro marco visual: tela SEGA/título fiel. Pendente.
5. **Green Hill Act 1:** física, colisões, objetos e câmera. Replays determinísticos comparados com execução original. Pendente.
6. **Áudio e restante do jogo:** Z80/YM2612/PSG, fases, chefes, especiais e final. Pendente.

O port do jogo inteiro é um projeto progressivo. Não chamar um emulador compilado para WASM de recompilação do jogo. Manter contadores explícitos de fallback caso a arquitetura escolhida use interpretação.

## Repositório pretendido

Repositório: https://github.com/lochesystem/sonic1-web-recomp. Criado em 4 de dezembro de 2026. A base web, ferramentas e evidências ficam versionadas nele; a ROM é uma entrada local e não faz parte do repositório.

## Validação futura

Capturar entradas, estado inicial, RNG, RAM relevante e hashes de quadros. Comparar o port e uma referência independente no mesmo tick; investigar a primeira divergência. Testes visuais isolados não estabelecem equivalência de física.
