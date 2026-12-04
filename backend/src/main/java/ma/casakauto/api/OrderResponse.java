package ma.casakauto.api;

import ma.casakauto.entity.CustomerOrder;
import ma.casakauto.entity.OrderItem;
import ma.casakauto.entity.OrderStatus;
import ma.casakauto.entity.PaymentMethod;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderResponse(
        UUID id,
        String customerName,
        String customerEmail,
        String telephone,
        String adresseLivraison,
        PaymentMethod modePaiement,
        OrderStatus status,
        Instant createdAt,
        List<ArticleResponse> articles
) {

    public static OrderResponse depuis(CustomerOrder commande) {
        return new OrderResponse(
                commande.getId(),
                commande.getAccount().getFullName(),
                commande.getAccount().getEmail(),
                commande.getTelephone(),
                commande.getAdresseLivraison(),
                commande.getModePaiement(),
                commande.getStatus(),
                commande.getCreatedAt(),
                commande.getArticles().stream().map(ArticleResponse::depuis).toList()
        );
    }

    public record ArticleResponse(String referenceCasak, int quantite) {
        private static ArticleResponse depuis(OrderItem article) {
            return new ArticleResponse(article.getReferenceCasak(), article.getQuantity());
        }
    }
}
