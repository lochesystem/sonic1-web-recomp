# CalcSine: proveniência e limites

ROM suportada: SHA-256 `46160baa06362c711c9f1a5017cb7371026444936c8af5e93a78996cf32ff2a6`.

Entrada da função: `0x29DA`. RTS: `0x29F0`. Tabela de palavras big-endian: `0x29F2` (320 entradas utilizadas, incluindo extensão de cosseno).

A sequência foi localizada de forma única na ROM e desassemblada com Capstone 5.0.9:

| Endereço | Instrução |
|---|---|
| 29DA | andi.w #$ff,d0 |
| 29DE | add.w d0,d0 |
| 29E0 | addi.w #$80,d0 |
| 29E4 | move.w $29f2(pc,d0.w),d1 |
| 29E8 | subi.w #$80,d0 |
| 29EC | move.w $29f2(pc,d0.w),d0 |
| 29F0 | rts |

As operações .w preservam as metades superiores de D0/D1. A interface web apresenta as palavras de saída como inteiros com sinal (escala 256). A implementação lê a tabela da ROM selecionada, sem substituí-la por Math.sin. Isso preserva inclusive os valores peculiares da tabela original.

O disassembly Sonic Retro consultado foi `b98f6637dd691cabcd18de1126a7b13425f32219`, `_inc/Math.asm`. Os endereços e bytes deste experimento foram conferidos na ROM enviada, não inferidos do layout de outra revisão.

O teste usa execução independente das instruções com Unicorn 2.1.4. A comparação cobre saídas de registradores; não prova precisão de todo o hardware nem equivalência do jogo.
