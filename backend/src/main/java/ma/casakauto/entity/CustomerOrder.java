package ma.casakauto.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "customer_order")
public class CustomerOrder extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "account_id", nullable = false)
    private Account account;

    @Column(nullable = false, length = 40)
    private String telephone;

    @Column(name = "delivery_address", nullable = false, length = 500)
    private String adresseLivraison;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", length = 16)
    private PaymentMethod modePaiement;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private OrderStatus status = OrderStatus.NEW;

    @OneToMany(mappedBy = "commande", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> articles = new ArrayList<>();

    public Account getAccount() { return account; }
    public void setAccount(Account account) { this.account = account; }
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    public String getAdresseLivraison() { return adresseLivraison; }
    public void setAdresseLivraison(String adresseLivraison) { this.adresseLivraison = adresseLivraison; }
    public PaymentMethod getModePaiement() { return modePaiement; }
    public void setModePaiement(PaymentMethod modePaiement) { this.modePaiement = modePaiement; }
    public OrderStatus getStatus() { return status; }
    public List<OrderItem> getArticles() { return articles; }

    public void ajouterArticle(OrderItem article) {
        articles.add(article);
        article.setCommande(this);
    }
}
