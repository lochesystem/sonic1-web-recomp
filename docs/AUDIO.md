# Áudio original no laboratório — marco 0.8.0

Escopo desta entrega: música da tela inicial e Green Hill, com efeitos de pulo, anel (incluindo recuperação), explosão do Motobug, dano/perda de anéis e morte. Volume, silenciar e opções separadas de música/efeitos. O objetivo permanece o port original; a ideia de um motor para jogo próprio está fora desta entrega.

## Arquitetura e origem do som

O módulo executa o **SMPS 68000 original da ROM** em Musashi, o **programa DAC Z80 original** em chips Z80 e sintetiza FM com Nuked OPN2 no modo YM2612, mais uma implementação local de PSG. Os instrumentos, sequências e amostras vêm da ROM validada. Não há MP3/WAV musical embutido, download de trilhas externas ou upload da ROM. Esta parte usa emulação do subsistema de áudio; não deve ser apresentada como tradução manual/recompilação do driver. Física, terreno e objetos continuam no port JavaScript, sem emular o jogo inteiro.

- SMPS `UpdateMusic`: 0x71B4C, RAM de som em 0xFFF000.
- Programa/amostras Z80: Kosinski em 0x72E7C, descompactado localmente para os 8 KiB de RAM Z80; acesso à janela de ROM por banco.
- YM2612: portas 0xA04000..03; PSG: 0xC00011.
- Músicas: título 0x8A e GHZ 0x81.
- Efeitos: pulo 0xA0, anel 0xB5, explosão 0xC1, recuo/morte 0xA3 e perda de anéis 0xC6. O próprio driver gerencia instrumentos, modulação, canais e sobreposição de efeitos.

`web/audio.js` gerencia ativação/controles/cena. `web/audio/worklet.js` gera amostras estéreo fora da thread principal. `tools/audio/audio_core.c` fornece o mapa de áudio e a síntese. Fonte completa, revisões de dependências, licenças/notices e instruções de reconstrução estão em [tools/audio/THIRD_PARTY.md](../tools/audio/THIRD_PARTY.md). O WASM é acompanhado de manifesto de tamanho/SHA-256 e não contém bytes da ROM.

## Fluxo no navegador

A ROM pode ser restaurada automaticamente, mas o navegador exige gesto do usuário para iniciar som. **Ativar som** toca a música da cena atual; **Start** também ativa o áudio e entra na GHZ. Reiniciar o trecho recomeça sua música; retornar/reiniciar a abertura troca para o título. Pausar a abertura pausa seu áudio. Ocultar a página suspende o contexto; ao voltar tenta retomá-lo, oferecendo botão caso o navegador exija novo toque.

Silenciar/volume zero mantêm o relógio musical. Desligar Música interrompe a música, permitindo novos efeitos; religar recomeça a trilha da cena. Desligar Efeitos ignora novos efeitos (um já iniciado pode terminar). Controles sem ROM ficam desativados. Erro/ausência de AudioWorklet informa o problema e mantém o gameplay disponível sem som. Nova seleção, arquivo inválido ou esquecer a ROM encerram o contexto anterior.

## Validação e limites

`python3 tools/verify-audio.py ROM.bin` executa o driver original também em **Unicorn/M68000**, independentemente do núcleo Musashi usado no navegador. Compara a cada quadro a sequência de escritas YM2612/PSG/comandos DAC e os 4096 bytes de RAM de som. Sem patch das instruções originais. O oráculo modela status de barramento/chip pronto, como a ponte 68000 candidata.

- 3.600 atualizações de reprodução longa da GHZ, 180 de título e 420 de GHZ com pulo, anéis repetidos, explosão, dano, perda de anéis, morte e reinício musical: **4.200 atualizações / 25.746 escritas**, sem divergências.
- Renderização candidata: 6.174.000 amostras de canais finitas e não silenciosas, pico abaixo de 1 e sem clipping nos trechos cobertos. Contadores confirmam que o programa Z80 produz amostras DAC, não apenas FM/PSG.
- Evidência: [audio-verification.json](../evidence/audio-verification.json).

Isso **não compara independentemente o PCM final**, o som analógico de um Mega Drive, todas as músicas/efeitos ou a sincronização audiovisual completa. O relógio do driver segue os 60 Hz do laboratório. Escritas 68000 são enfileiradas e aplicadas ao chip respeitando seu busy; a contenção/temporização exata dos barramentos, resposta analógica e o PSG ainda são aproximações. A renderização OPN2/Z80 usa os núcleos acompanhados, mas este teste não prova toda a fidelidade deles. Não chamar o conjunto de bit-perfect ou ciclo a ciclo com o console.

Não há SEGA falado automático, áudio das futuras zonas/chefes/especiais integrado, fade/transições completos, opções de mix separadas por canal nem matriz de desempenho em celulares concluída. O núcleo pode ler mais IDs da ROM, mas não contamos conteúdo não integrado/verificado como entregue. QA de volume, latência e aparelhos continua aberto.

## Reproduzir

- `npm run audio:build`: reconstrói o módulo a partir dos fontes acompanhados; requer GCC e `tools/audio/requirements-build.txt`, sem ROM.
- `python3 tools/verify-audio.py /caminho/ROM.bin`: compara driver e faz checagens de renderização; requer Node e Unicorn dos requisitos de teste.
- Os arquivos de música/amostras gerados durante pesquisa não são distribuídos ou necessários para o site.
