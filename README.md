# The North Face — Virtual Store

Projeto conceitual não oficial desenvolvido pela MGL Growth. A versão de apresentação funciona ao abrir index.html em um navegador. Os arquivos de assets, scripts e estilos precisam permanecer junto dele.

Para servir via HTTP local, execute na pasta do projeto:

```sh
python3 -m http.server 4873 --bind 127.0.0.1
```

Acesse http://127.0.0.1:4873/. Para gerar uma cópia de apresentação, execute `node build.mjs`. O resultado em dist contém os arquivos necessários para execução. O build valida o catálogo, as imagens e a sintaxe JavaScript.

Arraste o cabideiro, use as setas ou o gesto horizontal do trackpad. Clique em uma lateral para centralizar a peça. Clique na peça central ou no nome para abrir o detalhe. Os botões da base alternam os ambientes. A sacola é demonstrativa e persiste localmente.

A auditoria de referência e as decisões de catálogo estão em docs/REFERENCE_AUDIT.md. As fontes de cada foto e os links oficiais estão em products.js.
