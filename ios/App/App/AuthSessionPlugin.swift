import AuthenticationServices
import Capacitor
import Foundation
import UIKit

/// Login OAuth do Google na janela do sistema (ASWebAuthenticationSession).
/// Não usa SDK do Google, SFSafariViewController nem @capacitor/browser:
/// a folha abre por cima do app e some sozinha quando o servidor redireciona
/// para o esquema `com.niltonrdev.agendainteligente://` (callbackURLScheme).
@objc(AuthSessionPlugin)
public class AuthSessionPlugin: CAPPlugin, CAPBridgedPlugin, ASWebAuthenticationPresentationContextProviding {
    public let identifier = "AuthSessionPlugin"
    public let jsName = "AuthSession"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "abrirUrl", returnType: CAPPluginReturnPromise),
    ]

    private var session: ASWebAuthenticationSession?

    @objc func start(_ call: CAPPluginCall) {
        guard let urlString = call.getString("url"), let url = URL(string: urlString) else {
            call.reject("URL inválida")
            return
        }
        let scheme = call.getString("callbackScheme") ?? "com.niltonrdev.agendainteligente"

        DispatchQueue.main.async {
            let session = ASWebAuthenticationSession(url: url, callbackURLScheme: scheme) { callbackURL, error in
                if let error = error as? ASWebAuthenticationSessionError,
                   error.code == .canceledLogin {
                    call.reject("cancelado")
                    return
                }
                if let error = error {
                    call.reject(error.localizedDescription)
                    return
                }
                guard let callbackURL = callbackURL else {
                    call.reject("sem callback")
                    return
                }
                call.resolve(["callbackUrl": callbackURL.absoluteString])
            }
            session.presentationContextProvider = self
            session.prefersEphemeralWebBrowserSession = false
            self.session = session
            if !session.start() {
                call.reject("não foi possível abrir a sessão de autenticação")
            }
        }
    }

    /// Abre `calshow:` (e qualquer URL) fora da WebView.
    @objc func abrirUrl(_ call: CAPPluginCall) {
        guard let urlString = call.getString("url"), let url = URL(string: urlString) else {
            call.reject("URL inválida")
            return
        }
        DispatchQueue.main.async {
            UIApplication.shared.open(url, options: [:]) { ok in
                if ok {
                    call.resolve()
                } else {
                    call.reject("não foi possível abrir a URL")
                }
            }
        }
    }

    public func presentationAnchor(for session: ASWebAuthenticationSession) -> ASPresentationAnchor {
        if let window = self.bridge?.webView?.window {
            return window
        }
        let cenas = UIApplication.shared.connectedScenes
            .compactMap { $0 as? UIWindowScene }
            .filter { $0.activationState == .foregroundActive }
        if let janela = cenas.first?.windows.first(where: \.isKeyWindow)
            ?? cenas.first?.windows.first {
            return janela
        }
        return ASPresentationAnchor()
    }
}
