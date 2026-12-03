# Fonte da trilha de Ciências do 6º ano

Pasta com o código-fonte usado para gerar as 40 semanas em ciencias-6ano/semana-NN/index.html.
A pasta começa com sublinhado para o GitHub Pages não publicá-la.

- bio/: motores compartilhados (bio.js e bibliotecas de desenho) e, para cada semana a partir da 11, o código das fases (sNN.js) e os textos (sNN.json).
- semanas/sNN/: arquivos de montagem de cada semana (comum.js, fases_p.js, corpo.js, build.py e outros).
- ferramentas/: nova.py monta uma semana a partir de bio/sNN.json; mk.sh de cada semana gera o index.html; rob.py e tNN.py são os testes automáticos; pub.sh publica.

Os caminhos dos scripts apontam para /home/claude/s6. Para reconstruir, copie as pastas de volta para esse local.
