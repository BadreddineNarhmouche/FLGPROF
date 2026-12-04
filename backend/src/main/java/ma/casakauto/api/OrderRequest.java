package ma.casakauto.api;

import ma.casakauto.entity.PaymentMethod;

import java.util.List;

public record OrderRequest(
        String telephone,
        String adresseLivraison,
        PaymentMethod modePaiement,
        List<ArticleDemande> articles
) {

    public record ArticleDemande(String referenceCasak, Integer quantite) {
    }
}
