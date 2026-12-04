# Tela inicial — marco 0.3

Todos os dados são lidos da ROM REV00 qualificada. Nenhuma imagem, tile, mapa ou paleta extraída é distribuída.

| Dado | Offset ROM |
|---|---|
| Paleta título | 0x2288 |
| Padrões GHZ | 0x3C692 |
| Blocos GHZ Enigma | 0x3BCF2 |
| Chunks GHZ Kosinski | 0x3F09A |
| Layout fundo | 0x68F62 |
| Padrões emblema | 0x1E26E |
| Padrões Sonic | 0x1F27A |
| Padrões TM | 0x20C48 |
| Mapa emblema | 0x1E15A |
| Tabela sprites Sonic | 0xA888 |
| Tabela sprites PSBTM | 0xA7C4 |
| Ciclo paleta água | 0x1B66 |

Blocos comprimidos localizados por correspondência binária completa com s1disasm b98f6637dd691cabcd18de1126a7b13425f32219. Tabelas de sprites localizadas por correspondência dos registros binários das declarações spritePiece. O runtime lê as tabelas diretamente da ROM.

Composição: índices, flips, paletas e prioridade dos planos; fundo na posição inicial, sem scrolling. Emblema preserva o deslocamento original REV00 (destino FG+$206). Sonic usa oito quadros e o agendamento observado em TitleSonic/AnimateSprite. A máscara PSBTM é representada por corte de Sonic a partir da linha 104, não uma implementação geral do limite de sprites por linha do VDP. PRESS START não foi acrescentado artificialmente, pois a REV00 tem o bug que deixa esse texto invisível.

Start/Enter são controles do laboratório: pausam e informam o limite atual. Não executam a transição original para GHZ. Não há áudio. O estado do objeto Sonic e os codecs foram comparados à execução 68000; a composição ainda não tem comparação de framebuffer com emulador independente.
