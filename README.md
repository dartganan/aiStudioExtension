# AI Studio Task Monitor Extension

Esta extensão monitora o botão "Send" no Google AI Studio e emite um som quando a IA termina de gerar uma resposta (ou seja, quando o botão volta a ficar habilitado).

## Como Instalar

1. Abra o Google Chrome.
2. Digite `chrome://extensions/` na barra de endereços e pressione Enter.
3. No canto superior direito, ative o botão **"Modo do desenvolvedor"** (Developer mode).
4. Clique no botão **"Carregar sem compactação"** (Load unpacked) que apareceu no canto superior esquerdo.
5. Selecione a pasta deste projeto:
   `c:\Users\DartPC2023\Documents\Projetos\aiStudioExtension`
6. A extensão "AI Studio Task Monitor" deve aparecer na lista.

## Como Usar

1. Acesse [https://aistudio.google.com/](https://aistudio.google.com/).
2. Faça uma pergunta para a IA.
3. O botão de enviar ficará desabilitado enquanto a IA processa.
4. Assim que a IA terminar e o botão for habilitado novamente, você ouvirá um som de notificação ("ding").

## Observações

- Se o site do AI Studio for atualizado e a classe do botão mudar, a extensão pode precisar de ajustes.
- O som é gerado pelo navegador, verifique se o volume do seu computador está ligado.
