package ma.casakauto.api;

import java.util.List;

public record OrderRequest(String telephone, String adresseLivraison, List<ArticleDemande> articles) {

    public record ArticleDemande(String referenceCasak, Integer quantite) {
    }
}
