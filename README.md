# Tela inicial nova para TV LG (sem anúncios)

Troque a tela inicial da sua TV LG (webOS) por uma tela limpa, rápida e sem propaganda, feita com o Claude Code:

- **Seus canais do YouTube** na tela inicial, com os **vídeos novos** de cada um.
- **Devocional do dia** (versículo, palavra, desafio do dia e oração), 365 dias.
- **Clima** da sua cidade e **agenda** do Google Agenda (opcional).
- **Descanso de tela** com relógio grande, clima e compromissos.
- Claro de dia, escuro à noite.

Nada é desbloqueado nem apagado na TV: usa o **Modo Desenvolvedor oficial da LG**, e a tela original da LG continua lá.

## 📄 Guia passo a passo

**[Abra o guia em PDF](GUIA-PASSO-A-PASSO.pdf)**: explica tudo, do zero, para quem não é programador.

Resumo:

1. Na TV: instale o app **Developer Mode** (LG Content Store), entre com uma conta grátis de [desenvolvedor LG](https://webostv.developer.lge.com), ligue **Dev Mode Status** e depois **Key Server**. Anote o IP e a senha.
2. No computador (mesma Wi-Fi), com Python 3: baixe este repositório (botão verde **Code** → **Download ZIP**).
3. Monte e instale:
   ```
   python webos/build.py
   python webos/install.py IP_DA_TV
   ```
   (o primeiro comando cria o `config.properties`: ponha nele sua cidade e seus canais, e rode de novo.)

Com o **Claude Code** é ainda mais fácil: abra esta pasta nele e diga
*"Instale esta tela inicial na minha TV LG no IP 192.168.1.50. Moro em Campinas. Coloque estes canais do YouTube: ..."*.
A senha da TV você mesmo digita quando o instalador pedir.

## Créditos

Esta é uma versão adaptada (em português, com canais, devocional, vídeos novos, agenda e novo descanso de tela) do
projeto open source **[Free My TV](https://github.com/simbasjungles/free-my-tv)**, licença MIT.
O instalador para LG é baseado no **FreeMyTvWebOS** de danielthejoker18 (MIT).
A documentação original, em inglês, com Google TV e Samsung, está em [README.en.md](README.en.md).

Os versículos seguem a tradução Almeida Revista e Corrigida (ARC) e os devocionais foram escritos com ajuda de IA:
confira com a sua Bíblia antes de usar em público.

Licença: [MIT](LICENSE). Use por sua conta e risco; para remover, rode `python webos/install.py IP_DA_TV --uninstall`.
