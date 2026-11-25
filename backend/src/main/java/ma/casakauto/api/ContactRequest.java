package ma.casakauto.api;

/** Données acceptées depuis le formulaire public. */
public record ContactRequest(
        String nom,
        String email,
        String telephone,
        String entreprise,
        String sujet,
        String message,
        String siteWeb
) {
}
