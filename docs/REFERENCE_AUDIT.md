# Auditoria do showroom

## Material encontrado

O kit TNF_Virtual_Store_Codex_Kit contém PROMPT_MASTER_CODEX.txt, uma captura da referência TALUS, um catálogo CSV, um manifesto e dois guias. O briefing adicional foi fornecido como Pasted text.txt. O arquivo denominado PROMPT_ASTRA_FINAL.txt e o texto original do botão Copy Prompt não foram localizados. As imagens conceituais anexadas orientaram a direção de arte. O logotipo veio da imagem de marca fornecida separadamente.

## Referência observada

A página pública apresentou o vídeo “Virtual Store” e uma oferta Go Unlimited. A inspeção com Chromium identificou a prévia talus-store-tour.mp4. O vídeo foi examinado em quadros sequenciais. O screenshot do kit confirma a altura do varão, o alinhamento da marca, o destaque central, a legenda abaixo da peça e o menu em cápsula. O vídeo mostra a câmera apontando para paredes diferentes, bonés sobre um painel, malas em nichos de madeira e calçados em prateleiras escuras. Mostra também a mudança da peça central, o detalhe ampliado à esquerda, um painel branco à direita e a ação de adicionar. [MotionSites Virtual Store](https://motionsites.ai/?prompt=virtual-store)

A prévia pública é uma gravação. Ela permite comparar estados visuais. As constantes de mola, a relação entre velocidade de soltura e distância percorrida, o comportamento de teclado, os estados vazios, o tour automático, o enquadramento mobile e os tempos exatos foram definidos na implementação. A página Store oferece acesso direto às quatro exposições.

## Implementação do movimento

O cabideiro acompanha o deslocamento horizontal do ponteiro. A soltura usa a velocidade recente para projetar o destino e uma mola amortecida para assentar na peça mais próxima. Cada cabide recebe transformação individual de posição, escala, inclinação e perspectiva. A seleção por clique lateral usa a mesma mola. Abertura de detalhe desloca a peça ativa e reduz a opacidade das vizinhas. As mudanças de ambiente coordenam rotação, translação e escala. Movimento reduzido mantém a seleção e desabilita o passeio automático.

A implementação usa camadas CSS 3D, fotografias com transparência e requestAnimationFrame. O cenário, o varão, cada cabide, os produtos e a interface são elementos independentes. O aplicativo funciona localmente com os arquivos do pacote.

## Identidade e catálogo

Os 18 registros em products.js incluem o nome oficial, a cor, os tamanhos, a disponibilidade consultada, preço, URL brasileira, fotos e data de consulta. O catálogo público brasileiro VTEX forneceu esses dados em 27/11/2026. A disponibilidade corresponde à consulta registrada. A sacola guarda IDs, tamanhos e quantidades no navegador. [Nuptse Summit Navy na The North Face Brasil](https://www.thenorthface.com.br/jaqueta-masculina-1996-retro-nuptse-summit-navy-tnf-black-3c8d-gob/p?skuId=70974)

A tipografia usa Helvetica Neue, Helvetica e Arial como alternativas compatíveis com a referência visual. Não foi possível confirmar a família proprietária usada pelo site brasileiro. O símbolo exibido mantém as proporções da imagem de marca fornecida. O cenário utiliza superfícies claras, metal escuro e neutros para os controles.

## Escolha das peças

Oito jaquetas, três bonés, quatro mochilas/malas e três calçados têm fotos individuais. As imagens das Nuptse Summit Navy e Summit Gold e das Antora verde e Desert Stone vieram do acervo oficial europeu, com códigos correspondentes ao catálogo brasileiro. A Nuptse azul e a Antora verde usam máscaras sobre fotos oficiais vestidas. As demais fotos principais vieram do catálogo brasileiro. Os endereços originais constam de cada registro em products.js.

A URL da Antora Burnt Umber do kit retornou uma lista vazia no catálogo público. A Aconcágua 3 Burnt Umber ocupa sua posição com identidade e preço próprios. A Nuptse preta usa a referência 3C8D-4G3, para a qual havia foto frontal isolada, em lugar da 3C8D-GOE do CSV. A seleção inicial é a Summit Navy solicitada. Cores e modelos têm fotografias independentes.

A validação em dispositivos móveis foi realizada por emulação de viewport, toque no Chromium e motor WebKit em macOS. Ensaios em aparelhos físicos, medição de desempenho em GPU móvel e comparação por interação direta com uma instância executável do TALUS ficam fora da evidência disponível.
