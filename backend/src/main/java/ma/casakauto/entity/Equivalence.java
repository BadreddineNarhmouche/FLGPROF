package ma.casakauto.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/** Référence concurrente ou OEM équivalente à une référence FLG. */
@Entity
@Table(name = "equivalence")
public class Equivalence extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "produit_id", nullable = false)
    private Produit produit;
    @Column(name = "marque_externe", nullable = false, length = 120)
    private String marqueExterne;
    @Column(name = "reference_externe", nullable = false, length = 120)
    private String referenceExterne;
    public Produit getProduit() { return produit; }
    public String getMarqueExterne() { return marqueExterne; }
    public String getReferenceExterne() { return referenceExterne; }
}
