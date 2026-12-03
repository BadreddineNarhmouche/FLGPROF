package ma.casakauto.service;

import jakarta.annotation.PostConstruct;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;
import jakarta.inject.Inject;

import java.util.logging.Logger;

@Singleton
@Startup
public class AdminBootstrap {

    private static final Logger LOGGER = Logger.getLogger(AdminBootstrap.class.getName());

    @Inject
    AuthService authService;

    @PostConstruct
    public void initialiser() {
        String email = System.getenv("ADMIN_EMAIL");
        String motDePasse = System.getenv("ADMIN_PASSWORD");
        String nom = System.getenv("ADMIN_NAME");
        if (email == null || email.isBlank() || motDePasse == null || motDePasse.isBlank()) {
            LOGGER.warning("Compte admin non initialisé : configurez ADMIN_EMAIL et ADMIN_PASSWORD.");
            return;
        }
        if (nom == null || nom.isBlank()) {
            nom = "Administrateur CASAK AUTO";
        }
        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$") || email.length() > 254) {
            throw new IllegalStateException("ADMIN_EMAIL doit être une adresse e-mail valide.");
        }
        if (motDePasse.length() < 12 || motDePasse.length() > 128) {
            throw new IllegalStateException("ADMIN_PASSWORD doit contenir entre 12 et 128 caractères.");
        }
        authService.creerAdministrateurInitial(email, motDePasse, nom);
    }
}
