# Fases especiais antecipadas — 0.14.0

Acompanhamento: [#15](https://github.com/lochesystem/sonic1-web-recomp/issues/15).

Por pedido de Adriano, ESP-01/02 e a coleção de ESP-03 foram antecipados antes de Marble Zone. Esta versão inclui os seis labirintos REV00, entrada pelo Giant Ring, física própria, itens, esmeraldas, bônus e retorno ao ato seguinte. Finais/créditos do jogo inteiro continuam dependendo de ZON-06: não foram substituídos pela conclusão da Green Hill.

## Como jogar

No percurso original ou no experimento, termine Act 1/2 com **50 anéis ou mais** e menos de seis esmeraldas. Pule dentro do anel gigante antes de começar a contagem dos resultados. Durante o giro da placa o controle permanece disponível por três segundos para esse salto. Sem entrar, os bônus/ato seguinte continuam normalmente. O acesso é por contato, não apenas por cumprir a quantidade de anéis.

No especial, **←/→** controlam o movimento e **pulo** funciona quando apoiado nos blocos. O labirinto gira e a gravidade acompanha esse giro. Não há limite de tempo. O item GOAL **encerra a tentativa sem esmeralda** e sem tirar vida. A esmeralda é coletada ao contato, após atravessar os vidros que a protegem. As fases com esmeralda já obtida são ignoradas na seleção seguinte.

| Bloco | Efeito |
|---|---|
| Anel | Coleta; bônus de 100 pontos por anel nos resultados |
| 1UP | Uma vida, sem duplicar a coleta |
| Bumper | Rebater Sonic para longe do centro |
| GOAL | Sair do especial sem recompensa de esmeralda |
| UP / DOWN | Alternar rotação entre velocidade normal e dobrada, com intervalo entre ativações |
| R | Inverter o sentido, com intervalo entre ativações |
| Vidro azul/verde/amarelo/rosa | Quatro resistências sucessivas; piscar e trocar para a seguinte ou desaparecer |
| Fantasma e gatilho invisível | Passagem inicial e posterior transformação em parede sólida |
| Esmeralda | Guardar sua cor na partida, girar para sair e apresentar resultados |

50 anéis no especial concedem um **continue por tentativa**; 100/200 concedem vidas conforme a contagem. O contador é preservado, mas a tela/sistema de uso de continue após game over ainda não está implementada. Depois do bônus, a partida segue para o próximo ato com vidas, pontos, esmeraldas, cursor de seleção e histórico preservados. Anéis/tempo/checkpoint do próximo ato reiniciam. Morrer depois não apaga esmeraldas. Reiniciar a partida apaga a sessão: o IndexedDB guarda ROM, não savegame.

Para testar sem atravessar a Green Hill, há opções **Fase especial 1–6 — teste direto** nas duas seções. Elas iniciam uma sessão isolada. Após os resultados, aperte pulo para o próximo labirinto ainda não vencido; é possível reunir as seis nessa sessão. Start/reiniciar começa outra sessão do cenário selecionado. GameSir, toque, pausa e tela cheia usam a mesma superfície. A aparência dourada permanece visual nesse modo; invencibilidade/Spin Dash não alteram suas regras nem impedem a saída por GOAL.

## Implementação

Layouts Enigma: `$65432`, `$656AC`, `$65ABE`, `$65E1A`, `$662F4`, `$667C6`. São 64×64 células de 24 px, copiadas para matriz 128×128 com padding de 32 células, como SS_Load. As posições iniciais e tabela SS_MapIndex `$1B738` são da REV00. Os endereços completos de arte/paleta estão em `web/special-data.js`; só descritores são distribuídos, sem ROM ou assets extraídos.

Movimento mantém coordenadas 16.16, velocidades/inércia 8.8, aceleração 12, reversão 64, limite 2048, impulso 1664 e gravidade 42. O ângulo acumulado usa 16 bits; renderização/gravidade usam o byte alto ajustado a múltiplos de quatro. Sensores consultam as quatro células e a mesma classificação de solidez. A gravidade muda nos eixos do labirinto; o desenho gira ao redor de Sonic. Bumper usa CalcAngle/CalcSine com tabelas da ROM. Esmeraldas são IDs distintos, sem duplicação. Animação de saída/resultados é uma integração Canvas.

Música especial `$89`, esmeralda `$93`, entrada `$CA`, GOAL `$A8`, bloco `$A9`, vidro `$BA`, bumper `$B4`, continue `$BF`, usando o subsistema original de áudio já presente.

## Evidências reproduzíveis

```sh
npm run check
npm run progress:check
node tools/verify-special.mjs /caminho/sonic1.bin
python3 tools/verify-special-primitives.py /caminho/sonic1.bin
node tools/verify-ghz1.mjs /caminho/sonic1.bin
node tools/verify-ghz2.mjs /caminho/sonic1.bin
node tools/verify-ghz3.mjs /caminho/sonic1.bin
node tools/verify-practice.mjs /caminho/sonic1.bin
node tools/verify-gamepad.mjs /caminho/sonic1.bin
```

- [Integração](../evidence/special-integration.json): os seis labirintos vencidos desde os inícios originais por sequências determinísticas de direção/pulo. Uma sessão contínua de teste reúne as seis esmeraldas sem injeção de posição, poderes, vidas ou itens. Outra sequência normal completa Act 1 com 51 anéis, entra no anel por contato, vence especial 1, conta bônus e inicia Act 2 conservando a esmeralda. Não representam todas as rotas nem jogador automatizado no produto.
- Fixtures separadas injetam contatos/estados para verificar GOAL sem perda de vida, limite 49/50, vidros, fantasma, UP/DOWN/R, bumper, bônus/continues/vidas sem duplicação, seis esmeraldas e morte subsequente. Todos os tipos presentes nos seis mapas são carregados e desenhados.
- [Oráculo independente](../evidence/special-primitives.json): **768 casos**, seis layouts × 64 ângulos × estados apoiado/no ar, contra `SonicSS_Jump@$1BB56`, `SonicSS_Move@$1BA60` e `SonicSS_Fall@$1BC56` em Unicorn/M68000. Zero divergências em posição após inércia, velocidades, inércia e flag aérea antes de SpeedToPos/itens. Apenas QueueSound2 isolado como RTS. Não prova o especial inteiro.
- Regressões dos três atos, controlador/gamepad e experimentos passam. O piloto de teste gera somente comandos; não é incluído no runtime.

## Limites / aceite

A geometria e os gráficos dos blocos vêm da ROM. O fundo é simplificado e não reproduz a coreografia original de pássaros/peixes/nuvens ou ciclo completo de paletas. Animações de contato, sincronismo, limite de sprites/prioridades do VDP, resultados/saída e detalhes da colisão de item ainda precisam de comparação ampliada; a saída de segurança ao escapar dos limites da matriz é uma proteção do laboratório. Não há comparação integral de framebuffer, áudio temporal ou agendador. O aceite no celular/GameSir permanece aberto.

ESP-01/02 e ESP-03 ficam **em andamento**; apenas a coleção de esmeraldas foi antecipada de ESP-03. Sem alteração dos pesos nem pontos concedidos automaticamente. Após esta entrega, o próximo conteúdo segue sendo Marble Zone. Finais bom/incompleto, créditos, uso de continues e savegame permanecem futuros.
