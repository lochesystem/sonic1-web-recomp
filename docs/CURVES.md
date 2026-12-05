# Primeira curva — marco 0.9.0 (histórico)

Para a implementação dos cinco sistemas no candidato 0.10.0, veja [P1.md](P1.md). As limitações abaixo descrevem o marco 0.9.0.

O trecho jogável passa de 1.856 para 2.112 pixels, com limite em X=2100. Depois da ponte, Sonic pode subir a primeira parede curva, sair em arco e aterrissar no patamar seguinte. Esse trecho é uma rampa de lançamento; não demonstra um loop completo.

## Implementado

- `Sonic_AnglePos`: dois sensores voltados para o apoio de cada quadrante, escolha do menor valor e desempate, arredondamento assimétrico do ângulo, correção de até 14 pixels e desprendimento. Penetração maior que 14 conserva o comportamento original.
- `Sonic_WallSpeedAdjust`: previsão da próxima posição e sensor na direção do movimento; substitui a barreira horizontal aproximada enquanto apoiado. No ar, ainda há verificações parciais.
- `Sonic_SlopeRepel`: abaixo de 640 unidades de inércia (2,5 px/quadro), solta da parede/teto e bloqueia aceleração de chão por 30 ticks. O bloqueio segue a ordem original.
- Cair de uma borda/curva sem pular mantém a altura de 19 pixels; o pulo usa 14 e retorna ao tamanho normal ao pousar. Corrigido o retorno do ângulo aéreo exatamente em 128.
- Famílias de quadros de caminhada/corrida e flips X/Y conforme o ângulo original. A cadência das animações e a câmera continuam aproximadas.

## Validação reproduzível

Com a cópia local qualificada de Sonic 1 REV00, Node e Python com `unicorn==2.1.4`:

```sh
python3 tools/verify-surface.py /caminho/sonic1.bin
python3 tools/verify-curves.py /caminho/sonic1.bin
python3 tools/verify-movement.py /caminho/sonic1.bin
node tools/verify-section.mjs /caminho/sonic1.bin
node tools/verify-game.mjs /caminho/sonic1.bin
npm run check
npm run progress:check
```

O primeiro teste executa as rotinas originais no Unicorn: 7.536 configurações de apoio, 8.448 de desprendimento/bloqueio e 3.000 de obstáculos. Zero diferenças nos campos cobertos. O segundo compara posição fracionária, velocidades, inércia, ângulo e apoio em quatro replays de 90 ticks a partir de X=1728: rápido, aproximação mais lenta, sem acelerar e frenagem/retorno. Os estados iniciais são artificiais; não há objetos nesses replays. Evidências: [sensores/movimento](../evidence/surface-verification.json), [curva](../evidence/curve-verification.json).

Os 17 replays iniciais continuam sem diferenças. As regressões candidatas verificam o percurso ampliado com ponte, Motobug, anéis, dano e reinício. A antiga asserção de apoio sempre abaixo dos pés fica restrita ao trecho anterior à curva; a orientação na curva tem comparação independente com o original.

No site, confira **MARCO 0.9.0**, inicie e atravesse o trecho. Pule para atacar o primeiro Motobug; depois da ponte, mantenha direita até a curva. Confira a subida, saída em arco, aterrissagem e fim em X=2100. Reinicie e experimente aproximar mais devagar/frear. O indicador de posição mostra também o ângulo (0–255) e se está apoiado/no ar.

## O que falta para encerrar P1

FIS-04 continua em andamento, sem pontos adicionais: máscaras/frente e fundo dos loops, travessias completas nos dois sentidos, transições de quadrantes em velocidade e queda lenta em cenários integrados. FIS-05/FIS-06/VIS-05 seguem abertos: rolamento e posturas, salto com teste de espaço orientado, colisão aérea geral, animação/câmera completas. Saltos de parede/teto ainda usam o teste de espaço simplificado; não são considerados validados.

A comparação isolada de sensores no teto não significa que já seja possível jogar um loop completo. Não se amplia o trecho até os próximos objetos ainda não suportados. Nenhum dado da ROM foi incluído no repositório público.
