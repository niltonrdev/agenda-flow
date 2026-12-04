import Capacitor
import UIKit

/// Capacitor 7 não registra plugin local sozinho; o AuthSession entra aqui.
class MainViewController: CAPBridgeViewController {
    private let corFundo = UIColor(red: 28 / 255, green: 42 / 255, blue: 36 / 255, alpha: 1)

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(AuthSessionPlugin())
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = corFundo
        webView?.backgroundColor = corFundo
        webView?.isOpaque = false
        webView?.scrollView.backgroundColor = corFundo
    }
}
