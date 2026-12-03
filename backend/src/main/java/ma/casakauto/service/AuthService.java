package ma.casakauto.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import ma.casakauto.entity.Account;
import ma.casakauto.entity.AccountRole;
import ma.casakauto.entity.AccountSession;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@ApplicationScoped
public class AuthService {

    private static final int SESSION_DAYS = 7;
    private static final SecureRandom RANDOM = new SecureRandom();

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public List<Account> listerComptes() {
        return entityManager.createQuery(
                        "select a from Account a order by a.createdAt desc",
                        Account.class)
                .getResultList();
    }

    @Transactional
    public Account creerCompteClient(String nom, String email, String motDePasse) {
        String emailNormalise = normaliserEmail(email);
        if (trouverParEmail(emailNormalise) != null) {
            throw new AccountAlreadyExistsException();
        }

        Account account = new Account();
        account.setFullName(nom.trim());
        account.setEmail(emailNormalise);
        account.setPasswordHash(PasswordHasher.hash(motDePasse));
        account.setRole(AccountRole.CUSTOMER);
        entityManager.persist(account);
        return account;
    }

    @Transactional
    public Optional<AuthenticatedSession> connecter(String email, String motDePasse) {
        Account account = trouverParEmail(normaliserEmail(email));
        if (account == null || !PasswordHasher.matches(motDePasse, account.getPasswordHash())) {
            return Optional.empty();
        }
        return Optional.of(creerSession(account));
    }

    @Transactional
    public Optional<Account> trouverCompteActif(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        return entityManager.createQuery(
                        "select s from AccountSession s join fetch s.account "
                                + "where s.tokenHash = :tokenHash and s.expiresAt > :now",
                        AccountSession.class)
                .setParameter("tokenHash", sha256(token))
                .setParameter("now", Instant.now())
                .getResultStream()
                .map(AccountSession::getAccount)
                .findFirst();
    }

    @Transactional
    public void deconnecter(String token) {
        if (token == null || token.isBlank()) {
            return;
        }
        entityManager.createQuery("delete from AccountSession s where s.tokenHash = :tokenHash")
                .setParameter("tokenHash", sha256(token))
                .executeUpdate();
    }

    @Transactional
    public void creerAdministrateurInitial(String email, String motDePasse, String nom) {
        String emailNormalise = normaliserEmail(email);
        Account existant = trouverParEmail(emailNormalise);
        if (existant != null) {
            if (existant.getRole() != AccountRole.ADMIN) {
                throw new IllegalStateException(
                        "L’adresse ADMIN_EMAIL existe déjà avec un rôle client."
                );
            }
            return;
        }

        Account admin = new Account();
        admin.setFullName(nom.trim());
        admin.setEmail(emailNormalise);
        admin.setPasswordHash(PasswordHasher.hash(motDePasse));
        admin.setRole(AccountRole.ADMIN);
        entityManager.persist(admin);
    }

    private AuthenticatedSession creerSession(Account account) {
        Instant maintenant = Instant.now();
        entityManager.createQuery("delete from AccountSession s where s.expiresAt <= :now")
                .setParameter("now", maintenant)
                .executeUpdate();

        byte[] aleatoire = new byte[32];
        RANDOM.nextBytes(aleatoire);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(aleatoire);

        AccountSession session = new AccountSession();
        session.setAccount(account);
        session.setTokenHash(sha256(token));
        session.setExpiresAt(maintenant.plus(SESSION_DAYS, ChronoUnit.DAYS));
        entityManager.persist(session);
        return new AuthenticatedSession(token, account);
    }

    private Account trouverParEmail(String email) {
        return entityManager.createQuery(
                        "select a from Account a where a.email = :email",
                        Account.class)
                .setParameter("email", email)
                .getResultStream()
                .findFirst()
                .orElse(null);
    }

    private String normaliserEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String sha256(String value) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 n’est pas disponible.", exception);
        }
    }
}
