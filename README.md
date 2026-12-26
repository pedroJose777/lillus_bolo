# Doce Encanto – site + back-end da boleira

Site com catálogo (bolos por kg, kits, salgados e doces por unidade), carrinho e pedido direto para o WhatsApp da dona, com painel para ela gerenciar tudo.

## Como rodar
1. Instale o Node.js 18 ou mais novo (nodejs.org).
2. Na pasta do projeto: `npm install`
3. Copie `.env.example` para `.env` e preencha:
   - `ADMIN_PASSWORD`: senha do painel (mínimo 8 caracteres)
   - `SESSION_SECRET`: um texto longo e aleatório
   - `WHATSAPP`: número da dona (55 + DDD + número, só dígitos)
4. `npm start` e abra http://localhost:3000

## Painel da dona: /admin
- **Produtos:** criar, editar, ocultar e excluir. Cada produto tem categoria, nome, sabor (aparece ao tocar na foto), descrição, preço, foto e, nos kits, a lista do que vem.
- **Pedidos:** todos os pedidos recebidos, com status (novo, confirmado, entregue, cancelado).
- **Configurações:** número do WhatsApp e nome da loja.
- Sem foto, o site mostra a ilustração do produto.

## Como o pedido funciona
O cliente monta o carrinho e toca em "Finalizar no WhatsApp". O servidor confere os itens, recalcula o total com os preços cadastrados, salva o pedido e devolve o link do WhatsApp com a mensagem pronta. O navegador abre o WhatsApp direto.

## Segurança
- Preços são sempre recalculados no servidor.
- Painel protegido por senha, com limite de tentativas e sessão de 12 horas.
- Upload só aceita JPG, PNG e WEBP (o conteúdo do arquivo é verificado), até 3 MB.

## Publicar na internet
Use uma hospedagem que rode Node.js (Render, Railway, Fly.io ou um VPS). Defina as variáveis do `.env` no painel da hospedagem e `NODE_ENV=production`. O cliente informa nome, data e horário desejados (obrigatórios) e isso vai na mensagem do WhatsApp. Os pedidos ficam em `data/db.json` e as fotos em `uploads/`, então a hospedagem precisa de disco persistente. Faça backup dessas duas pastas.

## Estrutura
- `server.js`: API e painel
- `seed.json`: produtos iniciais (usado só na primeira execução)
- `public/`: site (`index.html`, `style.css`, `script.js`) e painel (`admin.html`, `admin.js`)
