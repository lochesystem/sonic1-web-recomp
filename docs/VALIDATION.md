# O que você pode conferir agora

1. Abra https://lochesystem.github.io/sonic1-web-recomp/ . O topo deve mostrar **MARCO 0.2**.
2. Selecione o ZIP original enviado ou a ROM .md/.bin/.gen. O arquivo permanece no navegador.
3. Confira o **logo SEGA azul em fundo branco**, com o TM, formado a partir da ROM. O status deve indicar **123 tiles · 1312 entradas de mapa** e descompactação conferida.
4. Mexa no controle de ângulo. Em 0: seno 0, cosseno 256. Em 64: seno 256, cosseno 0. Em 128: seno 0, cosseno -256. Clique em Animar rotina e depois Pausar.
5. Selecione um arquivo diferente. Uma revisão não qualificada deve ser recusada; a imagem anterior deve ser limpa e os controles desativados.

A abertura ainda é **estática e sem som**. Não há tela inicial, Start ou Sonic jogável. Esses comportamentos não fazem parte do marco 0.2.

## Evidências automatizadas

- `tools/verify.py`: executa as seis instruções CalcSine da ROM em Unicorn/M68000 e compara D0/D1 completos com o JavaScript em 66.560 entradas.
- `tools/verify-assets.py`: executa NemDecToRAM em 0x1452 e EniDec em 0x171e sobre seis blocos do logo/título; compara os bytes completos em 14 casos, incluindo bases de tile alternativas para Enigma.
- O mesmo teste compõe o quadro estático em Python a partir das saídas 68000, paleta final, flips e prioridades e compara todos os bytes RGBA com o compositor JavaScript.

Limites: o compositor Python não é um emulador independente do VDP. A comparação confirma nossa composição estática; não prova timing, fidelidade analógica de cor, sequência da animação, áudio ou gameplay. As cores usam uma escala digital linear de 3 bits por canal. Os decodificadores foram verificados nesses blocos; não afirmamos cobertura de toda combinação possível de formato.
