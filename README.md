# LogTower Warehouse – Revenda TEMAR

Painel de ocupação de estoque com login (Supabase) publicado no Vercel.

- `index.html`: o site (gerado por `tools/make_sw.py` a partir do painel original).
- Dados e usuários ficam no Supabase, protegidos por login e RLS.

- `validacao-cameras/index.html`: Validação de câmeras (divergência na entrega). Usa o mesmo login do LogTower; dados na tabela `validacoes_cameras` e fotos no bucket privado `validacoes-cameras`. Aparece no menu do LogTower em Prejuízo › Validação de câmeras. Papéis: admin (tudo), consulta (vê o LogTower e as validações), cam_registro (só a página de câmeras, cadastra) e cam_consulta (só a página de câmeras, consulta). Usuários cam_* são redirecionados para /validacao-cameras/ e não leem os dados do LogTower (RLS via is_logtower()).

- `formando/index.html`: Formando Motorista (formação prática de 80h para operador de empilhadeira, motorista entregador e carreteiro). Mesmo login do LogTower. O papel `formando` vê só o app do celular (iniciar/encerrar treino com foto do KM/horímetro, GPS e hora carimbada pelo servidor, placar, histórico e premissas) e é redirecionado para /formando/. Admin e consulta acessam a gestão em Gestão de Pessoas › Formando Motorista (painel, lançamentos e validação, formandos, instrutores, premissas). Dados nas tabelas `fm_formandos`, `fm_instrutores`, `fm_treinos` (RLS; o trigger `fm_treino_guard` impede o formando de alterar horários ou validação) e fotos no bucket privado `formando-fotos`.
