package ma.casakauto.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "order_item")
public class OrderItem extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private CustomerOrder commande;

    @Column(name = "reference_casak", nullable = false, length = 80)
    private String referenceCasak;

    @Column(nullable = false)
    private int quantity;

    public CustomerOrder getCommande() { return commande; }
    public void setCommande(CustomerOrder commande) { this.commande = commande; }
    public String getReferenceCasak() { return referenceCasak; }
    public void setReferenceCasak(String referenceCasak) { this.referenceCasak = referenceCasak; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
}
