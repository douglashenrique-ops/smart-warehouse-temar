# LogTower Warehouse – Revenda TEMAR

Painel de ocupação de estoque com login (Supabase) publicado no Vercel.

- `index.html`: o site (gerado por `tools/make_sw.py` a partir do painel original).
- Dados e usuários ficam no Supabase, protegidos por login e RLS.

- `validacao-cameras/index.html`: Validação de câmeras (divergência na entrega). Usa o mesmo login do LogTower; dados na tabela `validacoes_cameras` e fotos no bucket privado `validacoes-cameras`. Aparece no menu do LogTower em Prejuízo › Validação de câmeras. Papéis: admin (tudo), consulta (vê o LogTower e as validações), cam_registro (só a página de câmeras, cadastra) e cam_consulta (só a página de câmeras, consulta). Usuários cam_* são redirecionados para /validacao-cameras/ e não leem os dados do LogTower (RLS via is_logtower()).
