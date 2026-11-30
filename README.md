# LogTower Warehouse – Revenda TEMAR

Painel de ocupação de estoque com login (Supabase) publicado no Vercel.

- `index.html`: o site (gerado por `tools/make_sw.py` a partir do painel original).
- Dados e usuários ficam no Supabase, protegidos por login e RLS.

- `validacao-cameras/index.html`: Validação de câmeras (divergência na entrega). Usa o mesmo login do LogTower; dados na tabela `validacoes_cameras` e fotos no bucket privado `validacoes-cameras`. Papéis: admin (tudo), operador (cadastra/edita), consulta (só vê).
