package ma.casakauto.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import ma.casakauto.api.OrderRequest;
import ma.casakauto.api.OrderResponse;
import ma.casakauto.entity.Account;
import ma.casakauto.entity.CustomerOrder;
import ma.casakauto.entity.OrderItem;

import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class OrderService {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public OrderResponse creer(UUID accountId, OrderRequest demande) {
        Account account = entityManager.find(Account.class, accountId);
        if (account == null) {
            throw new IllegalStateException("Le compte client de la commande n’existe plus.");
        }

        CustomerOrder commande = new CustomerOrder();
        commande.setAccount(account);
        commande.setTelephone(demande.telephone().trim());
        commande.setAdresseLivraison(demande.adresseLivraison().trim());
        commande.setModePaiement(demande.modePaiement());
        for (OrderRequest.ArticleDemande articleDemande : demande.articles()) {
            OrderItem article = new OrderItem();
            article.setReferenceCasak(articleDemande.referenceCasak().trim());
            article.setQuantity(articleDemande.quantite());
            commande.ajouterArticle(article);
        }
        entityManager.persist(commande);
        entityManager.flush();
        return OrderResponse.depuis(commande);
    }

    @Transactional
    public List<OrderResponse> lister() {
        return entityManager.createQuery(
                        "select distinct c from CustomerOrder c "
                                + "join fetch c.account left join fetch c.articles "
                                + "order by c.createdAt desc",
                        CustomerOrder.class)
                .getResultList()
                .stream()
                .map(OrderResponse::depuis)
                .toList();
    }

    @Transactional
    public List<OrderResponse> listerParCompte(UUID accountId) {
        return entityManager.createQuery(
                        "select distinct c from CustomerOrder c "
                                + "join fetch c.account left join fetch c.articles "
                                + "where c.account.id = :accountId order by c.createdAt desc",
                        CustomerOrder.class)
                .setParameter("accountId", accountId)
                .getResultList()
                .stream()
                .map(OrderResponse::depuis)
                .toList();
    }
}
