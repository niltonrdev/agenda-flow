import { ContatoPublico } from "@/app/contato-publico";
import { RodapeLegal } from "@/app/legal";
import { MarcaCartao } from "@/app/marca";
import { ESCOPOS_OAUTH, ESCOPOS_OAUTH_USO } from "@/lib/google-oauth";
import {
  CAMINHO_INICIO,
  DATA_VIGENCIA_LEGAL,
  DECLARACAO_LIMITED_USE,
  NOME_DO_APP,
  URL_POLITICA_DADOS_GOOGLE,
  URL_REVOGAR_ACESSO_GOOGLE,
} from "@/lib/urls-app";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: `Política de privacidade — ${NOME_DO_APP}`,
  description: `Como o ${NOME_DO_APP} trata os dados da conta Google e do Calendário do Dono.`,
};

export default function PaginaPrivacidade() {
  return (
    <article className="pagina-legal">
      <MarcaCartao />
      <p className="pagina-legal-voltar">
        <Link href={CAMINHO_INICIO}>Voltar à página inicial</Link>
      </p>
      <h1 className="pagina-legal-titulo">Política de privacidade</h1>
      <p className="pagina-legal-meta">
        Última atualização: {DATA_VIGENCIA_LEGAL}.
      </p>

      <section>
        <h2>1. Quem é o controlador</h2>
        <p>
          O {NOME_DO_APP} é uma ferramenta pessoal do Dono do calendário. O
          controlador dos dados pessoais é o responsável pela instância
          publicada. Contato: <ContatoPublico />.
        </p>
      </section>

      <section>
        <h2>2. O que o aplicativo faz</h2>
        <p>
          O {NOME_DO_APP} oferece uma conversa em português do Brasil para
          consultar disponibilidade e, depois de uma Confirmação com «Sim»,
          marcar, alterar ou cancelar compromissos no Google Agenda do Dono.
          Não há turma, convidados nem contas de terceiros no produto.
        </p>
      </section>

      <section>
        <h2>3. Dados lidos e gravados no Google Agenda</h2>
        <p>
          Com a conta Google conectada, o aplicativo pede exatamente estes
          escopos — nenhum além destes:
        </p>
        <ul>
          {ESCOPOS_OAUTH.map((escopo) => (
            <li key={escopo}>
              <code>{escopo}</code> — {ESCOPOS_OAUTH_USO[escopo]}
            </li>
          ))}
        </ul>
        <p>
          A Consulta lê as agendas visíveis. A Marcação grava só na agenda
          principal, após a Confirmação. O aplicativo não administra
          compartilhamento, ACLs nem o ciclo de vida das agendas.
        </p>
        <p>
          Os dados tratados incluem títulos, datas, horários e identificadores
          dos compromissos visíveis. A descrição dos eventos é lida só em
          memória, no servidor, para casar buscas por termo; não é armazenada,
          não vai para cookie nem log, não aparece na conversa e não é enviada
          a outros serviços. O histórico da conversa não é guardado pelo
          servidor: só a proposta pendente da Confirmação fica, por no máximo
          15 minutos, num cookie HttpOnly cifrado.
        </p>
      </section>

      <section>
        <h2>4. Tokens, cookies e retenção</h2>
        <p>
          O acesso e o refresh token do Google ficam num cookie HttpOnly,
          Secure em produção, SameSite=Lax, cifrado com AES-256-GCM. A sessão
          vale no máximo 7 dias e cai após 24 horas sem uso, validados no
          servidor. Tokens antigos só assinados deixam de ser aceitos.
        </p>
        <p>
          Quando a sessão expira ou o Dono desconecta, os cookies são apagados.
          Não há banco de dados de conversas nem arquivo de eventos fora do
          Google Agenda.
        </p>
      </section>

      <section>
        <h2>5. Exclusão e revogação de acesso</h2>
        <p>
          O Dono pode desconectar no próprio aplicativo: o cookie é apagado e
          o token é revogado no Google quando possível. Também é possível
          revogar o acesso em{" "}
          <a href={URL_REVOGAR_ACESSO_GOOGLE} rel="noopener noreferrer">
            {URL_REVOGAR_ACESSO_GOOGLE}
          </a>
          . Para apagar os compromissos, use o próprio Google Agenda — o{" "}
          {NOME_DO_APP} não guarda cópia deles.
        </p>
        <p>
          Pedidos de acesso, correção, exclusão ou portabilidade: fale com{" "}
          <ContatoPublico />.
        </p>
      </section>

      <section>
        <h2>6. Modo demonstração</h2>
        <p>
          Sem sessão Google, a conversa usa um calendário de exemplo recriado
          a cada pedido. Consultas e o fluxo de Confirmação (incluindo
          alterar e renomear) usam só esse seed: o «Sim» simula o resultado
          e nada é gravado no Google nem persiste no servidor. Não use a
          demonstração para dados reais.
        </p>
      </section>

      <section>
        <h2>7. Voz (ditado)</h2>
        <p>
          O microfone usa a Web Speech API do navegador. O reconhecimento
          pode ocorrer no aparelho ou em serviço do navegador/sistema — em
          alguns navegadores o áudio sai do aparelho. O {NOME_DO_APP} não
          envia áudio a um modelo de linguagem próprio e não guarda a
          transcrição em log. O texto ditado entra na conversa como qualquer
          outra mensagem e pode ser enviado ao servidor para interpretar o
          pedido.
        </p>
      </section>

      <section>
        <h2>8. Operadores e transferências</h2>
        <p>
          Google (OAuth e Calendar) e o provedor de hospedagem (Vercel, se a
          instância estiver lá) tratam dados como operadores/fornecedores.
          Isso pode implicar transferência internacional. Não há venda de
          dados, anúncios nem treinamento de inteligência artificial com o
          conteúdo da agenda.
        </p>
      </section>

      <section>
        <h2>9. Conformidade com a política de dados das APIs do Google</h2>
        <p>
          {DECLARACAO_LIMITED_USE}. Política:{" "}
          <a href={URL_POLITICA_DADOS_GOOGLE} rel="noopener noreferrer">
            {URL_POLITICA_DADOS_GOOGLE}
          </a>
          .
        </p>
        <p>
          O tratamento se apoia no consentimento do Dono ao conectar a conta
          Google e no uso exclusivo para as funções visíveis do aplicativo
          (consulta e mutação de compromissos após Confirmação). Os dados do
          Google são usados só para fornecer e melhorar essas funções, sem
          venda, sem anúncios e sem transferência que permita uso independente
          desses dados.
        </p>
      </section>

      <section>
        <h2>10. Mecanismos de proteção de dados sensíveis</h2>
        <p>
          Esta seção descreve as proteções que o código do {NOME_DO_APP}{" "}
          aplica hoje aos dados da conta Google e do Google Agenda.
        </p>
        <h3>Comunicação cifrada em trânsito (HTTPS/TLS)</h3>
        <p>
          As chamadas às APIs do Google no servidor usam apenas URLs HTTPS:
          autorização em{" "}
          <code>https://accounts.google.com/o/oauth2/v2/auth</code>, troca de
          tokens em <code>https://oauth2.googleapis.com/token</code>,
          revogação em <code>https://oauth2.googleapis.com/revoke</code>,
          identidade em{" "}
          <code>https://openidconnect.googleapis.com/v1/userinfo</code> e
          Calendar em <code>https://www.googleapis.com/calendar/v3</code>. Em
          produção (<code>NODE_ENV === &quot;production&quot;</code>), os
          cookies de sessão, de proposta pendente e de state OAuth levam o
          atributo <code>Secure</code>, de modo que o navegador não os envia
          em HTTP. A origem canônica de produção é{" "}
          <code>https://agendainteligente.net.br</code>.
        </p>
        <h3>Armazenamento de sessão e tokens OAuth</h3>
        <p>
          O access token e o refresh token ficam só no cookie HttpOnly da
          sessão, cifrado no servidor com AES-256-GCM (
          <code>aes-256-gcm</code>, IV de 12 bytes, tag de autenticação;
          formato <code>v1.iv.ciphertext.tag</code> em Base64URL). Tokens só
          assinados, sem essa cifra, não são aceitos. Os três cookies
          (sessão, proposta de Confirmação e state OAuth) usam{" "}
          <code>HttpOnly</code>, <code>SameSite=Lax</code>,{" "}
          <code>Path=/</code> e, em produção, <code>Secure</code>. Prazos:
          sessão com Max-Age de 7 dias (604&nbsp;800 segundos), invalidada
          também após 24 horas sem uso no servidor; proposta pendente da
          Confirmação com Max-Age de 15 minutos (900 segundos); state OAuth
          com Max-Age de 10 minutos. Não há armazenamento de tokens em banco.
        </p>
        <h3>Ausência de banco de dados persistente para o Google Agenda</h3>
        <p>
          O projeto não usa banco de dados. Os eventos são lidos sob demanda
          na API do Google Calendar e tratados em memória durante a
          requisição. A descrição do evento serve só para casar buscas
          localmente e é retirada antes de qualquer resposta, cookie ou log.
          O histórico da conversa não é guardado no servidor.
        </p>
        <h3>Privacidade de logs e ausência de IA de terceiros</h3>
        <p>
          O código da aplicação não registra o conteúdo de eventos nem das
          mensagens da conversa. A interpretação das frases é um motor de
          regras local (português do Brasil), sem envio a provedores de
          inteligência artificial de terceiros e sem uso dos dados do Google
          para treinar modelos. O ditado usa a Web Speech API do navegador; o
          aplicativo não envia áudio a um modelo próprio. {DECLARACAO_LIMITED_USE}.
        </p>
        <h3>Princípio de menor privilégio e revogação</h3>
        <p>
          O login pede exatamente os escopos listados na seção 3, com{" "}
          <code>include_granted_scopes=false</code> (não acumula escopos
          extras). Ao sair no aplicativo, o servidor chama a revogação no
          Google (<code>https://oauth2.googleapis.com/revoke</code>) com o
          refresh token ou, na falta dele, o access token, e apaga os cookies
          de sessão, proposta e state — mesmo se a revogação no Google
          falhar. O Dono também pode revogar o acesso em{" "}
          <a href={URL_REVOGAR_ACESSO_GOOGLE} rel="noopener noreferrer">
            {URL_REVOGAR_ACESSO_GOOGLE}
          </a>
          .
        </p>
        <p>
          Há ainda limite de frequência nas APIs, verificação de origem nas
          escritas, cabeçalhos de defesa do navegador e revalidação da
          Confirmação no servidor. Nenhum controle elimina todo o risco.
        </p>
      </section>

      <RodapeLegal />
    </article>
  );
}
