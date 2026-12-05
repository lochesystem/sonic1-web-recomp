"""Generate the public scope tracker from docs/progress.json; no ROM required."""
from pathlib import Path
import argparse,json,re,sys
ROOT=Path(__file__).resolve().parents[1]
START='<!-- PORT_PROGRESS_START -->';END='<!-- PORT_PROGRESS_END -->'
def build():
 data=json.loads((ROOT/'docs/progress.json').read_text());cats=data['categories'];tasks=[t for c in cats for t in c['tasks']];by_id={t['id']:t for t in tasks}
 if len(by_id)!=len(tasks):raise ValueError('Duplicate task ID')
 if sum(c['weight']for c in cats)!=100:raise ValueError('Category weights must sum to 100')
 for c in cats:
  if sum(t['weight']for t in c['tasks'])!=c['weight']:raise ValueError('Task weights do not match '+c['id'])
  for t in c['tasks']:
   if not isinstance(t['weight'],int)or t['weight']<=0:raise ValueError('Invalid weight '+t['id'])
   if t['status']not in ('done','pending','in_progress','blocked'):raise ValueError('Invalid status '+t['id'])
   if not t['acceptance']:raise ValueError('Missing acceptance '+t['id'])
   if t['status']=='done'and not t['evidence']:raise ValueError('Done task without evidence '+t['id'])
   for path in t['evidence']:
    if not (ROOT/path).is_file():raise ValueError('Missing evidence '+path)
   for d in t['depends_on']:
    if d not in by_id:raise ValueError('Unknown dependency '+d)
    if t['status']=='done'and by_id[d]['status']!='done':raise ValueError('Done task depends on unfinished work '+t['id'])
 def visit(id,stack):
  if id in stack:raise ValueError('Dependency cycle '+id)
  for d in by_id[id]['depends_on']:visit(d,stack|{id})
 for id in by_id:visit(id,set())
 done=sum(t['weight']for t in tasks if t['status']=='done');count=sum(t['status']=='done'for t in tasks)
 summary=f'**Estimativa de escopo: {done}% concluído · {100-done}% restante.** Base: marco {data["baseline_version"]}, {data["updated"]}. Não representa prazo, horas ou fidelidade integral. [Progresso e tarefas](docs/PROGRESS.md) · [Plano de entregas](docs/PLAN.md) · [Histórico desde o início](docs/HISTORY.md).'
 lines=['# Acompanhamento do port','',f'Base: **{data["baseline_version"]}**, atualizada em **{data["updated"]}**. Runtime de referência: [`{data["baseline_commit"][:7]}`](https://github.com/lochesystem/sonic1-web-recomp/commit/{data["baseline_commit"]}).','',f'**{done}% do escopo concluído · {100-done}% restante · {count}/{len(tasks)} pacotes concluídos.**','', '## Como interpretar o percentual','', 'É uma estimativa inicial de planejamento baseada em **100 pontos de escopo**, escolhidos editorialmente por complexidade/abrangência. Não é medição de horas, linhas de código, tamanho do mapa, quantidade de testes ou probabilidade de terminar. Os pesos ainda não foram calibrados com histórico de esforço. Não há previsão de data nesta métrica.','', 'Cada pacote recebe todos os seus pontos apenas em `done`, com o critério atendido e evidência vinculada. `pending`, `in_progress` e `blocked` recebem zero; não se inventa crédito por “quase pronto”. Alguns pacotes concluídos são **protótipos com limites explícitos**: isso não conclui o sistema inteiro. A quantidade de pacotes não determina o percentual, pois os pesos são diferentes.','', 'A soma dos pesos deve continuar em 100. Alterações de peso/escopo precisam de justificativa no commit e no histórico; podem reduzir o percentual mesmo sem regressão. Novos trabalhos dentro de um pacote não devem ganhar pontos duplicados em outra categoria. A pontuação de uma zona exige o ato completo; os protótipos de motor são contados em suas categorias próprias.','', 'A base de 20% em 0.7.0 foi estabelecida após a implementação: **não existem percentuais retroativos medidos para 0.1–0.6**. Os testes são evidência dos limites descritos, não prova de equivalência do jogo completo.','', '## Visão por área','', '| Área | Peso no total | Pontos concluídos | Conclusão da área | Estado |','|---|---:|---:|---:|---|']
 for c in cats:
  points=sum(t['weight']for t in c['tasks']if t['status']=='done');pct=points/c['weight']*100;state='Concluída'if points==c['weight']else'Parcial'if points else'Pendente'
  lines.append(f'| {c["title"]} | {c["weight"]} | {points} | {pct:.1f}% | {state} |')
 lines+=['',f'**Cálculo:** {" + ".join(str(sum(t["weight"]for t in c["tasks"]if t["status"]=="done"))for c in cats)} = **{done}/100 pontos**. Restante: **{100-done}/100**.','', '## Pacotes, dependências e aceite','', 'Os IDs servem para commits e issues. Dependências são pré-requisitos mínimos, não uma ordem rígida entre todos os pacotes. Trabalho pode começar antes para pesquisa; a conclusão depende do aceite. `done` é representado por `[x]`.','']
 labels={'done':'Concluído','pending':'Pendente','in_progress':'Em andamento','blocked':'Bloqueado'}
 for c in cats:
  lines +=[f'### {c["id"]} — {c["title"]}','']
  for t in c['tasks']:
   lines +=[f'- [{"x"if t["status"]=="done"else" "}] **{t["id"]} — {t["title"]}** ({t["weight"]} pontos; {labels[t["status"]]}).',f'  - **Aceite:** {t["acceptance"]}',f'  - **Depende de:** {", ".join(t["depends_on"])or"—"}.']
   if t['evidence']:lines.append('  - **Evidência/contexto:** '+', '.join(f'[{p}](../{p})'for p in t['evidence'])+'.')
  lines.append('')
 lines+=['## Como atualizar','', '1. Abra uma issue com os IDs e o critério de aceite do pacote; registre o cenário que o usuário poderá testar.','2. Atualize `docs/progress.json`: use `in_progress` ao iniciar e `blocked` quando houver um impedimento concreto.','3. Implemente e registre evidências, distinguindo comparação independente de regressão/inspeção visual.','4. Marque `done` somente no escopo explicitamente definido. Para trabalho parcial, mantenha o estado ou divida o pacote preservando seus pontos, com justificativa.','5. Atualize a versão/data/commit de referência quando houver nova entrega de runtime e acrescente o marco em HISTORY.md.','6. Execute `npm run progress` e `npm run progress:check`. Inclua JSON, documentos gerados e histórico no mesmo commit.','', 'Este documento e o resumo do README são gerados por `tools/update-progress.py`. A fonte de tarefas/pontos é [progress.json](progress.json); não edite os números aqui manualmente. A CI verifica consistência e arquivos gerados. Os testes do jogo continuam separados e exigem a ROM local qualificada.','']
 return '\n'.join(lines),summary,done,count,len(tasks)
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');args=ap.parse_args();doc,summary,done,count,total=build();readme=ROOT/'README.md';current=readme.read_text()
 if current.count(START)!=1 or current.count(END)!=1:raise ValueError('README requires one progress marker pair')
 updated=re.sub(re.escape(START)+r'.*?'+re.escape(END),lambda _:START+'\n'+summary+'\n'+END,current,flags=re.S);path=ROOT/'docs/PROGRESS.md'
 if args.check:
  if not path.exists()or path.read_text()!=doc or current!=updated:raise ValueError('Generated progress is stale. Run npm run progress.')
 else:path.write_text(doc);readme.write_text(updated)
 print(f'Scope tracker valid: {done}/100 points, {100-done}% remaining; {count}/{total} packages done.')
if __name__=='__main__':
 try:main()
 except (ValueError,KeyError,json.JSONDecodeError)as e:sys.exit(str(e))
