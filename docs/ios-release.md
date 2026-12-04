# Publicar a Agenda Inteligente na App Store (iOS)

Guia para o Nilton no Mac de trabalho. Este repositório **não** assina o app nem envia nada à Apple. A web na Vercel continua igual: o binário iOS só embute um WKWebView apontando para a produção.

## Por que `server.url` e não export estático

O Next.js desta app **não** pode ser exportado como pasta estática sem quebrar o produto:

- Login Google (`/api/auth/google` e `/api/auth/google/callback`) troca código por tokens no servidor e grava cookie httpOnly cifrado.
- A Conversa fala com `/api/conversa` (POST).
- A sessão **não** cabe num `index.html` local.

Por isso `capacitor.config.ts` usa:

- `server.url` = `https://agendainteligente.net.br` (origem canônica na Vercel)
- `webDir` = `public` só para o fallback `offline.html` quando não há rede

O comportamento no navegador e na Vercel **não muda**.

Bundle ID (confirmado): **`com.niltonrdev.agendainteligente`**. Nome na tela: **Agenda Inteligente**. Esquema de login: **`com.niltonrdev.agendainteligente://`** (o mesmo identificador).

## Pré-requisitos no Mac

1. Copie ou clone o projeto para `/Users/indigo/Documents/agenda-flow`.
2. **Xcode** recente (16+, inclusive 27) com os Command Line Tools (`xcode-select --install`) e o SDK de iOS. O app exige **iOS 15 ou superior** (`IPHONEOS_DEPLOYMENT_TARGET = 15.0`).
3. Conta **Apple Developer** paga, com um **Team** visível em Xcode → Settings → Accounts.
4. **CocoaPods** (`sudo gem install cocoapods` ou `brew install cocoapods`). O `npx cap sync ios` roda `pod install`.
5. **Node.js 20** (o mesmo da Vercel / `.nvmrc`). Confira: `node -v` (precisa ser ≥ 20.9).
6. Acesso ao [Google Cloud](https://console.cloud.google.com/) do projeto **`agenda-inteligente-512919`** (já aprovado). Este repositório **não** tem acesso ao Console.

## 1. Instalar e abrir no Xcode

```bash
cd /Users/indigo/Documents/agenda-flow
git checkout main   # ou a branch deste PR, depois do merge
npm install
npx cap sync ios
npx cap open ios
```

Não é necessário `npm run build` para o binário iOS: o WebView carrega o site publicado. O `sync` copia `public/` (incluindo `offline.html`) e atualiza os plugins nativos.

Se o Xcode reclamar de pods: `cd ios/App && pod install && cd ../..`.

## 2. Assinatura, Team e bundle ID

Ordem importante: **primeiro o Xcode registra o ID na conta Apple; só depois o app existe no App Store Connect.**

No Xcode, alvo **App**:

1. Signing & Capabilities → marque **Automatically manage signing**.
2. Team: a conta Developer do Nilton.
3. Bundle Identifier: **`com.niltonrdev.agendainteligente`** (já preenchido em `capacitor.config.ts`, no `project.pbxproj`, no Info.plist, no AASA e neste guia). Não invente outro.
4. Com a assinatura automática, no **primeiro Archive/build** o Xcode **cria/registra esse App ID** em Certificates, Identifiers & Profiles da conta. Não é preciso cadastrar o bundle ID à mão no portal antes disso, a menos que o Xcode reclame.
5. Capability **Associated Domains** já está em `ios/App/App/App.entitlements` (`applinks:agendainteligente.net.br`). Se o Xcode pedir para repetir, use o mesmo valor.
6. Versão (`MARKETING_VERSION`, ex.: 1.0) e build (`CURRENT_PROJECT_VERSION`, inteiro que sobe a cada envio). Primeiro envio: 1.0 / 1.

**Só depois** que o ID aparecer no portal (ou o Xcode tiver assinado com sucesso), o Nilton cria o registro da ficha em App Store Connect e **escolhe** `com.niltonrdev.agendainteligente` na lista — não digita um ID novo.

O Team ID (10 caracteres) aparece em [developer.apple.com/account](https://developer.apple.com/account) → Membership. Cole na variável de ambiente da Vercel **`APPLE_TEAM_ID`**. Sem isso, o arquivo `/.well-known/apple-app-site-association` sai com o placeholder `TEAM_ID` (`TEAM_ID.com.niltonrdev.agendainteligente`) e o Universal Link não valida.

## 3. Login do Google no iOS (decisão: janela do sistema, sem SDK)

**Decisão do Nilton:** manter a janela de login do sistema. **Não** usar o SDK nativo do Google (`GoogleSignIn`). **Não** usar `SFSafariViewController` nem `@capacitor/browser` (isso manda o Dono para uma aba estilo Safari e não fecha sozinho no callback).

O que o binário faz:

1. O Dono toca em **Continuar com Google** (só interceptado quando `Capacitor.isNativePlatform()`).
2. O plugin pequeno `ios/App/App/AuthSessionPlugin.swift` abre **`ASWebAuthenticationSession`**: uma folha **por cima do app**, com user-agent de Safari (o Google aceita; a WebView seria `disallowed_useragent`). O Capacitor 7 **não** descobre plugin local sozinho: `MainViewController` registra a instância em `capacitorDidLoad()`.
3. O `redirect_uri` do Google **continua o da web**: `https://agendainteligente.net.br/api/auth/google/callback`. Não cadastre `com.niltonrdev.agendainteligente://` como URI OAuth no cliente web.
4. O servidor emite um **ticket de troca** (blob AES-256-GCM, TTL 90 s, uso único neste isolado) e responde 302 para `com.niltonrdev.agendainteligente://oauth?ticket=…`.
5. O iOS vê o esquema passado em `callbackURLScheme` (`com.niltonrdev.agendainteligente`), **fecha a folha sozinho** e devolve a URL ao plugin. O Dono **não sai para o app Safari**.
6. O JavaScript POST `/api/auth/google/troca` na WebView e grava o cookie httpOnly **lá**. Tokens e client secret **nunca** vão para o cliente.

Na web, o `<a href="/api/auth/google">` segue igual (navegação normal).

Universal Link `https://agendainteligente.net.br/app/oauth-nativo` é só reserva (AASA). O caminho feliz do login nativo é o esquema customizado, para a folha fechar sozinha.

### O que fazer no Google Cloud (manual)

Projeto: **`agenda-inteligente-512919`**. Cliente OAuth **Web** já usado na Vercel.

1. APIs e serviços → Credenciais → o Client ID web.
2. **Origens JavaScript autorizadas**: já deve ter `https://agendainteligente.net.br`. Não acrescente esquema de app.
3. **URIs de redirecionamento autorizados**: precisa existir exatamente  
   `https://agendainteligente.net.br/api/auth/google/callback`  
   Não cadastre `com.niltonrdev.agendainteligente://…` neste cliente web.
4. **Não é obrigatório** criar um client ID do tipo iOS. Só crie se a Apple/Google no futuro exigirem um cliente nativo; neste desenho o fluxo usa o cliente web + sessão do sistema.
5. Tela de consentimento: homepage, privacidade e termos já são os da web (`/`, `/privacidade`, `/termos`).

Nada disto entra no git (sem client secret).

## 4. Ícones e splash

Gerados a partir de `public/icon-512.png` (marca do repo) via `@capacitor/assets`, gravados em `ios/App/App/Assets.xcassets`.

Para trocar:

1. Substitua `assets/icon.png` (1024×1024) e, se quiser, `assets/splash.png` (2732×2732).
2. No Mac: `npx capacitor-assets generate --ios --iconBackgroundColor '#1c2a24' --splashBackgroundColor '#1c2a24'`
3. Confira AppIcon no Xcode.

## 5. Archive e envio

1. No Xcode, destino **Any iOS Device (arm64)** (não o simulador).
2. Product → **Archive**.
3. Organizer → Distribute App → **App Store Connect** → Upload (assinatura automática).
4. Espere o processamento em [App Store Connect](https://appstoreconnect.apple.com/).

## 6. Criar o app no App Store Connect

Faça isto **depois** da seção 2 (o ID já registrado pelo Xcode). Se a lista de Bundle ID estiver vazia, volte ao Xcode, assine uma vez e atualize a página.

1. Meus apps → (+) → Novo app.
2. Plataforma iOS. Nome: **Agenda Inteligente**. Idioma principal: Português (Brasil).
3. Bundle ID: escolha **`com.niltonrdev.agendainteligente`** na lista (não crie outro).
4. SKU: por exemplo `agenda-inteligente-ios` (interno, não aparece na loja).
5. Categoria: **Produtividade**.
6. URL de política de privacidade: `https://agendainteligente.net.br/privacidade`  
   Termos: `https://agendainteligente.net.br/termos`
7. **App Privacy** (rótulos): alinhado ao `PrivacyInfo.xcprivacy`:
   - Endereço de e-mail — vinculado ao Dono, não usado para rastreamento, finalidade funcionalidade do app (mostrar quem está conectado).
   - Conteúdo do usuário (títulos/datas de compromissos) — processado para consultar/marcar no Google Agenda; o app **não** tem banco próprio.
   - Sem rastreamento, sem publicidade.
8. Classificação etária: 4+ (sem conteúdo objetável; agenda pessoal).
9. Conta de demonstração para a revisão: um Google **de teste** com alguns compromissos visíveis. Coloque e-mail e senha em **Notas para o revisor** (não commitar senha neste repo).
10. Screenshots: iPhone 6.7" e 6.5" (obrigatórios). Pode gravar o simulador depois do `npx cap open ios`.
11. Notas para o revisor (cole isto, ajustando a conta demo):

> Este app é um WebView Capacitor da Agenda Inteligente (https://agendainteligente.net.br), bundle ID com.niltonrdev.agendainteligente. O login “Continuar com Google” abre ASWebAuthenticationSession (folha do sistema por cima do app, sem sair para o Safari e sem SDK do Google), não a WKWebView, porque o Google bloqueia OAuth em WebView. A folha fecha sozinha ao receber com.niltonrdev.agendainteligente://. O Dono autoriza só o Google Calendar da própria conta (escopos calendar.events e calendar.calendarlist.readonly). Depois do login, um ticket de uso único estabelece o cookie na WebView. Recursos nativos: notificações locais 15 min antes de um compromisso marcado no app, háptico na Confirmação, compartilhar, calshow: para abrir o Calendário do iOS, tela offline. Não há feed, timeline nem conteúdo gerado por terceiros.

## 7. Diretriz 4.2 (funcionalidade mínima)

O binário não é só um atalho de site. No iOS nativo (`Capacitor.isNativePlatform()`):

- Login em ASWebAuthenticationSession (folha do sistema) + esquema `com.niltonrdev.agendainteligente://`
- `calshow:` via `AuthSession.abrirUrl` (o ícone de calendário na Conversa)
- Notificação local após marcar/alterar um compromisso futuro
- Háptico em Sim/Não
- Compartilhar nativo no painel da conta
- Barra de status / safe areas
- Tela cheia quando não há rede (`Network` + `offline.html`)

## 8. Diretriz 4.8 — Sign in with Apple

A Apple exige Sign in with Apple quando o app oferece login social de terceiros (Google, Facebook etc.) **como cadastro genérico de conta**.

Aqui o Google **não** é “login genérico”: é a autorização OAuth dos escopos do **Google Calendar da conta do Dono**. Sem essa conta não existe o produto (a fonte da verdade é o Calendar). Isso costuma se enquadrar na **exceção** da 4.8 (acesso a serviços do próprio provedor, equivalente a um cliente do Google Agenda).

Mesmo assim a revisão pode exigir o botão da Apple. Se exigirem:

1. Responda na Resolution Center explicando o parágrafo acima e os escopos.
2. Se ainda assim recusarem: será preciso um ticket novo para Sign in with Apple **além** do Google — a Apple não substitui o Calendar. Não implemente SIWA “de mentira”.

## 9. Solução de problemas

| Sintoma | O que checar |
| --- | --- |
| `disallowed_useragent` / 403 no Google | O clique ainda está indo na WebView. Confirme `MainViewController` no storyboard (customClass + módulo App) e que `AuthSessionPlugin` está no alvo. Toque no botão **dentro do app**. |
| A folha não fecha sozinha / abre o Safari | Não use `@capacitor/browser`. O callback do servidor tem de ser **302 para `com.niltonrdev.agendainteligente://oauth?…`** (o mesmo `callbackURLScheme` do plugin). Universal Link HTTPS não fecha a `ASWebAuthenticationSession`. |
| Login cancela e o app não volta | Esquema `com.niltonrdev.agendainteligente` no Info.plist; o plugin precisa estar no target. |
| Volta ao app mas continua desconectado | POST `/api/auth/google/troca` precisa ser same-origin (`https://agendainteligente.net.br`). Ticket vale 90 s e é de uso único. |
| Universal Link não abre o app | `APPLE_TEAM_ID` na Vercel; AASA em `https://agendainteligente.net.br/.well-known/apple-app-site-association` (JSON, sem redirect); Associated Domains; aguarde o cache da Apple (às vezes horas). |
| `calshow:` não abre o Calendário | `LSApplicationQueriesSchemes` tem `calshow`; no nativo o clique passa por `AuthSession.abrirUrl`. Na web o `<a href="calshow:…">` permanece. |
| CocoaPods / `pod install` falhou | Ruby, `cocoapods`, `cd ios/App && pod install`. |
| `IPHONEOS_DEPLOYMENT_TARGET` is set to 14.0, but the range of supported deployment target versions is 15.0 to 27.0.x (Xcode 27, todos os targets) | O Podfile e o `project.pbxproj` já pedem 15.0. No Mac: `git pull`, `npx cap sync ios`, no Xcode **Product > Clean Build Folder**, depois compile de novo. |
| Tela preta / `UIScene life cycle is required` / EXC_BREAKPOINT em `@UIApplicationMain` (Xcode 27, iOS 27) | O SDK 27 **exige** o ciclo de vida por cenas (`_UIApplicationEvaluateRuntimeIssueForNoSceneLifecycleAdoption`). Tem de existir `SceneDelegate.swift` no alvo, `UIApplicationSceneManifest` no Info.plist (`UIApplicationSupportsMultipleScenes` = false, `UISceneDelegateClassName` = `$(PRODUCT_MODULE_NAME).SceneDelegate`, `UISceneStoryboardFile` = Main) e **não** `UIMainStoryboardFile`. O `AppDelegate` implementa `configurationForConnecting`. Deep links (`com.niltonrdev.agendainteligente://` e Universal Links) passam pela cena para `ApplicationDelegateProxy` (Capacitor 7 ainda não tem `SceneDelegateProxy`; isso chega no 8.5). Fundo da launch screen, da janela e do `backgroundColor` do Capacitor é `#1c2a24` para não parecer tela preta enquanto o `server.url` carrega. Depois: `git pull`, `npx cap sync ios`, **Product > Clean Build Folder**. |
| Assinatura / bundle ID | Team no alvo App; Automatic signing. O Xcode registra `com.niltonrdev.agendainteligente`; o App Store Connect só deixa escolher o ID **depois** disso. |
| Archive cinza | Destino Any iOS Device, não simulador. |
| App Review 4.2 | As notas do revisor acima; conta demo com Calendar real. |
| Ícone genérico | Rode de novo `npx capacitor-assets generate --ios` com `assets/icon.png` 1024². |

## 10. O que este repo não faz

- Não altera o projeto Vercel.
- Não contém client secret, `GOOGLE_TOKEN_SECRET` nem Team ID real.
- Não envia o binário à Apple (não há Mac nesta esteira).
