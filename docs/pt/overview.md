# Lista do Catálogo de Produtos

O widget apresenta uma seleção de códigos V com uma breve descrição, vantagens para o cliente,
descrição, dados técnicos e notas do catálogo de produtos da MAN. No
editor, apenas os códigos são selecionados; as designações e os conteúdos são obtidos
do catálogo no momento do carregamento. Desta forma, a página mantém-se atualizada,
sem que seja necessário copiar textos.

Até à ligação direta ao catálogo de produtos, o widget lê uma exportação
que se encontra na biblioteca da Staffbase (coleção com `meta.json` e, para cada código e
língua, um ficheiro).

## O que os leitores veem

Dependendo do design:

- **Navegador do catálogo**: à esquerda, uma lista de códigos pesquisável; à direita, o conteúdo
  do código selecionado. Acima do conteúdo, é possível filtrar por categoria.
- **Lista expansível**: uma linha por código; ao expandir, o conteúdo é apresentado.
  A pesquisa e o filtro por categoria encontram-se acima. Após as primeiras entradas
  (por predefinição, 5), a opção **Mostrar mais n entradas** revela o restante.

Os conteúdos aparecem no idioma que os leitores tiverem definido
na aplicação. Acima de cada conteúdo, à direita, encontra-se sempre o link **Abrir no portfólio de produtos**;
este remete para o mesmo tópico no portal Sales Truck (é necessário iniciar sessão).

No canto superior direito, selecione o tipo de propulsão (Todos, Diesel, Elétrico). O filtro
aplica-se antes da categoria e da pesquisa e mostra, para cada código, a versão adequada do
catálogo. As imagens do catálogo ainda não aparecem; os downloads em PDF abrem o
Portal Sales Truck e exigem um registo nesse portal.

## O que vê no editor CMS

O mesmo que os leitores, além de indicações sobre códigos que o catálogo não
reconhece. A edição é feita na janela em ecrã inteiro **Códigos de produto**; a sua pré-visualização
carrega dados reais do catálogo.
