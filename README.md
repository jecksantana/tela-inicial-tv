# Tela inicial nova para a sua TV (sem anúncios)

Troque a tela inicial da sua TV por uma tela limpa, rápida e sem propaganda, feita com o Claude Code.
Funciona em **Google TV e Android TV** (TCL, Sony, Philips, Philco, Hisense, Xiaomi, Multilaser, Chromecast…),
**LG**, **Samsung**, **Fire TV** e em qualquer TV com um aparelho Google TV ligado no HDMI.

- **Sem anúncios**, com os seus apps na frente, clima e dicas de filmes e séries em alta.
- **Descanso de tela** com relógio grande.
- **Na LG e na Samsung**, também: seus **canais do YouTube** com os **vídeos novos**, o **devocional do dia**
  (versículo, palavra, desafio e oração, 365 dias) e a sua **agenda do Google**.

Nada é desbloqueado (sem root) e nada é desinstalado: usa o modo desenvolvedor oficial de cada marca, e sempre dá para
voltar à tela original.

## 📄 Guia passo a passo

**[Abra o guia em PDF](GUIA-PASSO-A-PASSO.pdf)**: explica tudo, do zero, para quem não é programador, com os passos de
cada marca de TV.

## O jeito mais fácil

1. Baixe este repositório (botão verde **Code** → **Download ZIP**) e extraia.
2. Abra a pasta no **Claude Code** e diga, com os seus dados:
   *"Instale esta tela inicial na minha TV TCL Google TV (ou LG, ou Samsung) no IP 192.168.1.50. Moro em Campinas."*
3. Ele explica o que fazer na TV, instala as ferramentas e monta o app. Senhas da TV você mesmo digita.

| TV | Resumo |
|---|---|
| Google TV / Android TV | Na TV: Opções do desenvolvedor → Depuração USB. `adb install -r FreeMyTV.apk`, depois *Free My TV* → *Início* → *Free My TV*. |
| LG | App **Developer Mode** → Dev Mode Status e Key Server. `python webos/build.py` e `python webos/install.py IP_DA_TV`. |
| Samsung | Apps → `1 2 3 4 5` → Developer mode com o IP do computador. `python tizen/install.py IP_DA_TV` (o Claude cria o certificado). |

## Créditos

Baseado no projeto open source **[Free My TV](https://github.com/simbasjungles/free-my-tv)** (licença MIT), que traz o
app para Google TV, LG e Samsung. Esta versão em português acrescenta, para LG e Samsung, os canais do YouTube com vídeos
novos, o devocional do dia, a agenda e o novo descanso de tela. O instalador para LG é baseado no **FreeMyTvWebOS** de
danielthejoker18 (MIT). A documentação original completa, em inglês, está em [README.en.md](README.en.md).

Os versículos seguem a tradução Almeida Revista e Corrigida (ARC) e os devocionais foram escritos com ajuda de IA:
confira com a sua Bíblia antes de usar em público.

Licença: [MIT](LICENSE). Use por sua conta e risco.
