# Plano de entregas do Sonic 1 Web Recomp Lab

Objetivo: jogar Sonic 1 de Mega Drive do começo ao fim no navegador, usando a ROM local qualificada e comportamento comparado ao original. O gameplay atual é uma tradução manual em JavaScript com composição Canvas. O áudio, desde 0.8.0, executa apenas o subsistema de som original em WASM. Não é um emulador completo nem uma recompilação automática de todo o jogo.

- [Progresso, pontos e critérios de cada pacote](PROGRESS.md)
- [Histórico desde o início e evidências](HISTORY.md)
- [Roteiro de validação no navegador](VALIDATION.md)
- [Fonte de tarefas e estados](progress.json)

## Entrega atual

P1 **0.10.0** implementada/publicada, com aceite ampliado de fidelidade aberto. P2 **0.11.0** implementou o Act 1; **0.12.0** acrescentou o Act 2. O incremento P3 **0.13.0** inclui Act 3 jogável, chefe, cápsula/animais/resultados e sequência contínua dos três atos. [Escopo e limites](ACT3.md).

A versão termina na conclusão da Green Hill. O próximo conteúdo é **Marble Zone (P4)**; a passagem à próxima zona depende dessa implementação. P3 mantém pendências de comparação/aceite de câmera, objetos, combate, apresentação e áudio. Por pedido de Adriano, as fases especiais de P5 foram antecipadas em **0.14.0**, antes de Marble: seis labirintos, entrada/retorno e coleção de esmeraldas. Finais/créditos seguem dependentes do jogo completo. [Escopo e aceite restante](SPECIAL.md). GameSir foi confirmado pelo usuário no celular; o aceite ampliado de dispositivos/opções continua aberto. Pacotes globais não ganham pontos por tamanho de mapa ou quantidade de testes.

## Ponto de partida

Base **0.9.0**: trecho de **2.112 pixels** da GHZ, ponte, Motobug, anéis/dano/morte/reinício, áudio, extração de sprites e primeira parede curva. Limite artificial em X=2100. P1 está **em andamento**: sensores de apoio nos quatro quadrantes, obstáculos no chão e queda por velocidade foram traduzidos; quatro replays da primeira curva foram comparados. Loops completos, rolamento, salto orientado/colisão aérea geral e animação/câmera completas ainda não estão encerrados. Veja [CURVES.md](CURVES.md). A ideia de motor para um jogo novo permanece isolada.

A base inicial de 0.7.0 foi **20% concluído / 80% restante**; após dividir o pacote de áudio, o protótipo 0.8.0 acrescenta 1 ponto: **21% / 79%**, segundo os 100 pontos definidos em progress.json. É escopo planejado, não horas ou data de término. Os números atualizados são gerados em PROGRESS.md e no README; ao alterar pesos, justifique no histórico. Um protótipo concluído não fecha a área inteira.

## Entregas em ordem

Os códigos P1–P6 identificam entregas futuras, não promessas de números de versão. As versões de runtime serão atribuídas quando cada entrega tiver seu escopo efetivamente validado.

| Entrega | O que implementar | Pré-requisitos e pacotes | O que Adriano poderá validar | Critério para encerrar |
|---|---|---|---|---|
| P1 — curvas, loops e controle completo | Aderência nos quatro quadrantes, queda/escorregamento por velocidade, salto em qualquer orientação, rolamento/posturas, poses e câmera por ângulo | Partir de FIS-03; trabalhar FIS-04, FIS-05, FIS-06 e VIS-05. Melhorias de composição VIS-04 conforme os cenários | Subir uma curva, completar loop rápido, falhar devagar, voltar e pular de paredes/teto | Novos replays independentes nos quadrantes/transições; cenários rápido/devagar/ambos os sentidos; nenhuma ampliação além de obstáculo ainda não suportado |
| P2 — Green Hill Act 1 completa | Expandir o mapa sem barreiras artificiais, objetos e inimigos do ato, monitores/molas/perigos, pontuação/vidas/checkpoint, placa/resultados | OBJ-03..05, COM-03..05 conforme o ato, SIS-01..04, GHZ-01; dependências detalhadas no rastreador | Jogar do início à placa, morrer/retomar, usar objetos e passar ao Act 2 | Partida normal completa e cenários de rotas/objetos críticos; bugs bloqueantes resolvidos; cobertura/limites registrados |
| P3 — Green Hill inteira e experiência de áudio | Acts 2/3, chefe, cápsula, transições e áudio da zona/telas | GHZ-02..04, AUD-01..03 conforme cobertura; BASE-05 para decisão técnica de áudio | Completar os três atos, derrotar chefe, libertar animais e ouvir ações/música | Sequência completa da zona com vida/progressão preservadas; chefe, cápsula e áudio conferidos. Os pacotes globais só fecham com toda sua cobertura |
| P4 — demais zonas | Marble, Spring Yard, Labyrinth, Star Light, Scrap Brain e Final Zone, incluindo todos os atos/mecanismos/chefes | ZON-01..06 e FIS-07; estender OBJ/COM/VIS/AUD onde necessário | Jogar cada zona e seguir até o chefe final | Cada zona fechada por ato e sistema, incluindo mortes/transições e particularidades. A ordem de implementação pode mudar; a partida deve manter a ordem original |
| P5 — especiais, Esmeraldas e finais | Giant Rings, Special Stages, retorno à partida, Esmeraldas, finais e créditos | ESP-01..03, SIS-02, ZON-06 | Entrar nos especiais, obter Esmeraldas e conferir os finais | Caminhos com/sem Esmeraldas completos, sem perder o estado ao entrar/sair dos especiais |
| P6 — compatibilidade e entrega completa | Gamepad/opções, toque refinado, desempenho, retomada de foco, regressão e partidas completas | WEB-02..03, QA-01..02 e pacotes restantes | Jogar em desktop/celular com controles consistentes, sem travamentos | Matriz de aparelhos/navegadores definida, partidas com/sem especiais/mortes/continue, limitações publicadas e nenhum bloqueio crítico conhecido |

Áudio, ferramentas, opções e pesquisa podem avançar antes de sua entrega principal. Isso não elimina dependências de aceite nem autoriza marcar uma zona como completa com mecanismos ausentes. Uma feature de um ato pode ser liberada parcialmente e registrada como tal, mantendo aberto o pacote global.

## Prioridade incorporada: áudio do laboratório

Por pedido do usuário, a integração original de som do laboratório foi antecipada antes de P1, sem iniciar o motor para jogo próprio. AUD-00 cobre o protótipo título/GHZ/efeitos; AUD-01 continua aberto para a base completa, AUD-02/03 para toda a cobertura. O ponto foi separado do peso anterior de AUD-01, sem alterar o total de 100. Veja AUDIO.md e o histórico.

## Agrupamento histórico da P1 — cinco itens juntos

Escopo confirmado por Adriano em 2026-12-05: os cinco itens abaixo compõem a mesma entrega. A primeira curva de 0.9.0 é uma base parcial. Incrementos de implementação podem ser registrados separadamente, mas a entrega P1 só será encerrada após implementar e validar os cinco itens em conjunto.

| Item | Pacotes | Aceite na entrega |
|---|---|---|
| 1. Loops completos | FIS-04; VIS-04 conforme necessário | Percorrer chão, paredes e teto, transitar entre quadrantes e tratar caminhos diante/atrás e oclusão do loop nos dois sentidos. |
| 2. Aderência por velocidade | FIS-04 | Completar o loop em alta velocidade e perder aderência/escorregar em baixa velocidade; comparar entrada, saída e retorno nos dois sentidos. |
| 3. Rolamento e posturas | FIS-05 | Rolar no chão com redução/restauração da hitbox, abaixar, olhar para cima, empurrar e equilibrar nas bordas; conferir entrada, saída e transições. |
| 4. Saltos orientados | FIS-06 | Pular de rampas, paredes e teto com teste de espaço orientado, colisões aéreas, quique e transferência de velocidade na aterrissagem. |
| 5. Animação e câmera | VIS-05 | Seleção e temporização dos quadros, orientação nas superfícies, câmera/parallax/limites e olhar acima/abaixo conferidos nos cenários da entrega. |

### Ordem de implementação e validação

1. Completar contato por quadrante, caminhos diante/atrás e composição do loop, aproveitando os sensores já comparados.
2. Criar replays independentes do original para entrada/saída, paredes, teto, baixa/alta velocidade, perda de aderência e ambos os sentidos.
3. Integrar rolamento/posturas e salto/aterrissagem por orientação, incluindo estados e hitboxes.
4. Ajustar seleção/temporização dos sprites e câmera nos mesmos cenários.
5. Executar regressões do trecho existente com ponte, Motobug, anéis, dano, morte, reinício e áudio; publicar instruções para testar os cinco itens juntos.

Ampliar o trecho somente até onde terreno e objetos estiverem suportados. A conclusão exige as evidências dos pacotes FIS-04, FIS-05, FIS-06 e VIS-05, com os limites de VIS-04 registrados. Código, evidências, instruções e histórico devem acompanhar a entrega.

Esta confirmação altera o agrupamento da entrega, sem conceder pontos ou alterar pesos. FIS-04 continua em andamento; os demais pacotes permanecem pendentes até o início de sua implementação. A estimativa atual segue em 21% concluído / 79% restante. A versão da entrega será definida após a validação. Esse agrupamento foi implementado em 0.10.0; P2 e o incremento de Act 2 da P3 já têm implementação jogável. As pendências de aceite dos pacotes globais continuam explícitas no rastreador.

## Regras de acompanhamento

- Uma tarefa recebe pontos apenas ao cumprir o aceite explícito e ter evidência vinculada. Estados e pesos vivem em progress.json; não editar totais manualmente.
- Abrir uma issue por incremento usando o modelo de etapa, com IDs, cenário verificável e dependências. Não é necessário abrir automaticamente 52 issues de uma vez.
- Distinguir teste contra o 68000 original, teste de regressão do candidato e inspeção visual. Registrar stubs, campos cobertos e exclusões.
- Uma entrega inclui código, instruções do que testar, evidências pertinentes, atualização do histórico e do progresso.
- Rodar `npm run progress` e `npm run progress:check`; a CI verifica cálculos, dependências e documentos gerados. Não precisa de ROM para conferir a documentação.
- Mudanças de escopo/peso exigem justificativa no histórico. Uma nova descoberta pode aumentar o restante; não esconder isso alterando o denominador sem registro.

## Arquitetura e limites conhecidos

A arquitetura atual permite verificar rotinas e dados separadamente, mas ainda exige decidir/documentar a base final do port e as condições de reutilização de componentes (BASE-05). s1disasm é referência de pesquisa; diferenças entre revisões precisam ser verificadas antes de qualquer adaptação. Integrar um emulador WASM não deve ser apresentado como recompilar o jogo.

A ponte REA→Ghidra falhou por restrição de socket no host da pesquisa inicial. Isso bloqueia aquela rota de ferramenta, não toda a evolução do projeto: a análise direta e o oráculo em Unicorn foram usados. Consulte GHIDRA.md para os limites; instalação passada não implica instalação em todo ambiente futuro.

O escopo atual usa a ROM REV00 qualificada. Suporte a outras revisões/plataformas não está incluído nos 100 pontos. ROM e assets extraídos não entram no repositório público; o site continua lendo a cópia local do usuário. O cache da ROM não persiste progresso de partida.
