---
name: adicionar-treino
description: Adiciona ou atualiza exercícios no plano do gpTreino, encontra uma demonstração adequada no YouTube e integra o conteúdo ao PWA quando necessário.
---

# Adicionar treino

Use esta skill quando o pedido for incluir ou alterar um exercício ou um treino no gpTreino.

## Plano e identidade

- Leia `workout-config.js`, `workout-tips.js` e os pontos relevantes de `app.js` antes de editar.
- Cadastre exercícios em `basePlan` no dia solicitado. Preserve a estrutura e os tipos existentes (`push`, `pull`, `pike`, `plank`, `band`, `hang`, `hold`, `neck`); se precisar de outro tipo, confira também a demonstração SVG e os tipos aceitos em `app.js` e `storage.js`.
- Dê ao exercício um identificador estável novo em `exerciseIds`, usando UUID. Reutilize o ID apenas quando for o mesmo exercício já existente; não renumere nem troque IDs existentes, pois histórico e registros dependem deles.
- Considere `preDumbbellPlan`, suas substituições de equipamento e `equipmentTransitionDate`. Inclua ou adapte a variante antiga quando o exercício também deve aparecer no plano anterior à transição; não deixe a cópia derivada com equipamento ou instruções incompatíveis.
- Confira duplicatas no plano, IDs repetidos e se séries, alvo (`reps`) e instrução (`cue`) combinam com o exercício. Respeite o equipamento e as restrições que o usuário informar.

## Demonstração do YouTube

- Pesquise o nome exato do exercício e variantes que correspondam ao equipamento e à execução prescritos. Prefira um YouTube Short claro e tecnicamente pertinente; se não encontrar um Short adequado, use uma demonstração normal confiável.
- Abra e confira o vídeo escolhido, o movimento mostrado e o ID real do vídeo. Não invente IDs, não use apenas um link de busca e não escolha uma variante que contradiga o plano.
- Registre o ID em `videoGuides`, indexado pelo ID do exercício. Se for Short, inclua o ID em `shortVideoIds`; isso determina o rótulo “Assistir Short” na interface. Evite IDs duplicados e não classifique vídeo normal como Short.
- Para vídeo que não seja Short, identifique o instante em que começa a demonstração daquele exercício e salve-o com o ID em `videoGuides` (por exemplo, `{ id: 'ID_DO_VIDEO', start: 243 }`, em segundos). O player embutido e o link externo do YouTube devem abrir nesse mesmo instante; mostre a minutagem no modal. Se a demonstração começar imediatamente, registre `start: 0`.
- Se não houver demonstração adequada verificável, deixe o exercício sem guia: o PWA já mostra uma animação SVG local como alternativa.

## Interface, dicas e PWA

- O PWA monta os cartões, o registro de séries e o modal de vídeo a partir do plano e de `videoGuides`. Verifique `app.js` e `index.html` antes de mudar a interface; só altere-os se o novo exercício exigir comportamento ou apresentação que o fluxo existente não suporte.
- Acrescente conteúdo a `workout-tips.js` somente quando uma dica geral útil e diretamente relacionada não estiver coberta. Não duplique dicas nem use o carrossel para instruções específicas de execução, que pertencem ao `cue` do exercício.
- `sw.js` pré-armazena `workout-config.js` e os demais arquivos do app. Ao alterar conteúdo de arquivo pré-armazenado, incremente o identificador `CACHE` para que instalações existentes recebam os dados novos.

## Conferência

- Preserve UTF-8. Revise as strings adicionadas em busca de mojibake ou caracteres corrompidos e não modifique sequências intencionais como `??` ou `\uXXXX`.
- Confira sintaxe dos arquivos JavaScript alterados, referências e IDs de vídeo, ausência de duplicatas introduzidas e o diff final. Não altere arquivos fora do escopo do pedido.
