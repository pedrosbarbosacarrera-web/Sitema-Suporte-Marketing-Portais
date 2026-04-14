# Sistema de Gerenciamento de Tickets - TODO

## Design e Branding
- [x] Integrar logo do Grupo Carrera no dashboard
- [x] Aplicar paleta de cores premium e sofisticada
- [x] Design moderno com componentes elegantes
- [x] Interface limpa e bem organizada

## Banco de Dados
- [x] Criar schema da tabela de tickets com campos: id, código, data, quem, problema, tratativa, status
- [x] Criar migração SQL para a tabela de tickets
- [x] Executar migração no banco de dados

## APIs tRPC
- [x] Criar procedure para listar todos os tickets
- [x] Criar procedure para criar novo ticket (com geração automática de código)
- [x] Criar procedure para atualizar ticket (especialmente status)
- [x] Criar procedure para deletar ticket
- [x] Criar procedure para buscar tickets por filtro/busca

## Interface do Usuário - Dashboard
- [x] Criar componente DashboardLayout com sidebar
- [x] Criar componente de tabela de tickets
- [x] Implementar coluna de status com cores (Em andamento, Não visualizado, Concluído)
- [x] Adicionar ícones e indicadores visuais para status

## Formulário de Criação
- [x] Criar modal/formulário para novo ticket
- [x] Implementar preenchimento automático de data
- [x] Implementar geração automática de código (TK-001, TK-002...)
- [x] Validar campos obrigatórios
- [x] Integrar com API de criação de ticket

## Filtros e Busca
- [x] Criar componente de filtro por status
- [x] Criar campo de busca por problema/tratativa
- [x] Implementar lógica de filtro no frontend
- [x] Adicionar botões de reset de filtros

## Testes
- [x] Criar testes unitários para procedures tRPC
- [x] Testar geração automática de códigos
- [x] Testar criação e atualização de tickets
- [x] Testar filtros e busca

## Finalização
- [x] Revisar design e UX
- [x] Testar responsividade (mobile/desktop)
- [ ] Criar checkpoint final
- [ ] Entregar projeto ao usuário

## Sistema de Prioridade (Nova Feature)
- [x] Atualizar schema com coluna de prioridade (Baixa, Média, Alta, Urgente)
- [x] Criar migração SQL para adicionar coluna de prioridade
- [x] Executar migração no banco de dados
- [x] Atualizar APIs tRPC para incluir prioridade
- [x] Adicionar campo de prioridade no formulário de criação
- [x] Implementar filtro por prioridade no dashboard
- [x] Adicionar indicadores visuais coloridos para cada prioridade
- [x] Atualizar tabela para exibir prioridade com cores
- [x] Criar testes para sistema de prioridade

## Edição de Tratativa (Nova Feature)
- [x] Criar modal de edição de tratativa
- [x] Adicionar botão de editar na tabela de tickets
- [x] Implementar API para atualizar tratativa
- [x] Testar edição de tratativa

## Edição de Previsão (Nova Feature)
- [x] Adicionar coluna de previsão no schema
- [x] Criar migração SQL para adicionar coluna de previsão
- [x] Criar modal de edição de previsão
- [x] Adicionar botão de editar previsão na tabela
- [x] Implementar API para atualizar previsão
- [x] Testar edição de previsão

## Remover Tickets (Nova Feature)
- [x] Adicionar botão de remover na tabela
- [x] Criar modal de confirmação de exclusão
- [x] Implementar API de deleção de ticket
- [x] Testar funcionalidade de remoção

## Acesso Público (Nova Feature)
- [x] Remover autenticação obrigatória das rotas de tickets
- [x] Atualizar APIs para aceitar requisições públicas
- [x] Atualizar Dashboard para funcionar sem usuário autenticado
- [x] Testar acesso público

## Correções (Bug Fixes)
- [x] Corrigir erro ao criar ticket
- [x] Atualizar getUserTickets para retornar todos os tickets (não apenas do usuário)
- [x] Testar criação e visualização de tickets
