package ma.casakauto.service;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.mail.MessagingException;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import ma.casakauto.entity.Account;
import ma.casakauto.entity.AccountActivationToken;
import ma.casakauto.entity.AccountRole;
import ma.casakauto.entity.AccountSession;
import ma.casakauto.entity.CustomerOrder;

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
import java.util.UUID;

@ApplicationScoped
public class AuthService {

    private static final int SESSION_DAYS = 7;
    private static final int ACTIVATION_HOURS = 24;
    private static final SecureRandom RANDOM = new SecureRandom();

    @PersistenceContext
    private EntityManager entityManager;

    @Inject
    ContactMailService mailService;

    @Transactional
    public List<Account> listerComptes() {
        return entityManager.createQuery(
                        "select a from Account a order by a.createdAt desc",
                        Account.class)
                .getResultList();
    }

    @Transactional
    public AccountDeletionResult supprimerCompteClient(UUID accountId) {
        Account account = entityManager.find(
                Account.class, accountId, LockModeType.PESSIMISTIC_WRITE
        );
        if (account == null || account.getRole() != AccountRole.CUSTOMER) {
            return AccountDeletionResult.NOT_FOUND;
        }

        Long commandes = entityManager.createQuery(
                        "select count(c) from CustomerOrder c where c.account.id = :accountId",
                        Long.class)
                .setParameter("accountId", accountId)
                .getSingleResult();
        if (commandes > 0) {
            return AccountDeletionResult.HAS_ORDERS;
        }

        entityManager.remove(account);
        return AccountDeletionResult.DELETED;
    }

    @Transactional(rollbackOn = Exception.class)
    public Account creerCompteClient(String nom, String email)
            throws ContactMailService.ConfigurationException, MessagingException {
        String emailNormalise = normaliserEmail(email);
        if (trouverParEmail(emailNormalise) != null) {
            throw new AccountAlreadyExistsException();
        }

        Account account = new Account();
        account.setFullName(nom.trim());
        account.setEmail(emailNormalise);
        account.setPasswordHash(PasswordHasher.hash(genererJeton()));
        account.setRole(AccountRole.CUSTOMER);
        account.setActivatedAt(null);
        entityManager.persist(account);
        envoyerLienActivation(account);
        return account;
    }

    @Transactional
    public Optional<AuthenticatedSession> connecter(String email, String motDePasse) {
        Account account = trouverParEmail(normaliserEmail(email));
        if (account == null) {
            return Optional.empty();
        }

        account = entityManager.find(Account.class, account.getId(), LockModeType.PESSIMISTIC_WRITE);
        if (account.getActivatedAt() == null
                || !PasswordHasher.matches(motDePasse, account.getPasswordHash())) {
            return Optional.empty();
        }
        return Optional.of(creerSession(account));
    }

    @Transactional(rollbackOn = Exception.class)
    public boolean renvoyerLienActivation(UUID accountId)
            throws ContactMailService.ConfigurationException, MessagingException {
        Account account = entityManager.find(Account.class, accountId);
        if (account == null || account.getRole() != AccountRole.CUSTOMER
                || account.getActivatedAt() != null) {
            return false;
        }
        envoyerLienActivation(account);
        return true;
    }

    @Transactional
    public Optional<AuthenticatedSession> activerCompte(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }

        String hash = sha256(token);
        Optional<AccountActivationToken> optionalToken = entityManager.createQuery(
                        "select t from AccountActivationToken t join fetch t.account "
                                + "where t.tokenHash = :tokenHash",
                        AccountActivationToken.class)
                .setParameter("tokenHash", hash)
                        .setLockMode(LockModeType.PESSIMISTIC_WRITE)
                .getResultStream()
                .findFirst();
        if (optionalToken.isEmpty()) {
            return Optional.empty();
        }

        AccountActivationToken activation = optionalToken.get();
        if (!activation.getExpiresAt().isAfter(Instant.now())
                || activation.getAccount().getActivatedAt() != null) {
            entityManager.remove(activation);
            return Optional.empty();
        }

        Account account = activation.getAccount();
        account = entityManager.find(Account.class, account.getId(), LockModeType.PESSIMISTIC_WRITE);
        if (account.getActivatedAt() != null) {
            entityManager.remove(activation);
            return Optional.empty();
        }
        account.setActivatedAt(Instant.now());
        entityManager.remove(activation);
        return Optional.of(creerSession(account));
    }

    @Transactional
    public boolean definirMotDePasse(String token, String motDePasse) {
        if (token == null || token.isBlank()) {
            return false;
        }

        Optional<Account> account = entityManager.createQuery(
                        "select s.account from AccountSession s "
                                + "where s.tokenHash = :tokenHash and s.expiresAt > :now",
                        Account.class)
                .setParameter("tokenHash", sha256(token))
                .setParameter("now", Instant.now())
                .getResultStream()
                .findFirst();
        if (account.isEmpty()) {
            return false;
        }

        account.get().setPasswordHash(PasswordHasher.hash(motDePasse));
        return true;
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
        admin.setActivatedAt(Instant.now());
        entityManager.persist(admin);
    }

    private void envoyerLienActivation(Account account)
            throws ContactMailService.ConfigurationException, MessagingException {
        entityManager.createQuery(
                        "delete from AccountActivationToken t where t.account.id = :accountId")
                .setParameter("accountId", account.getId())
                .executeUpdate();

        String token = genererJeton();
        AccountActivationToken activation = new AccountActivationToken();
        activation.setAccount(account);
        activation.setTokenHash(sha256(token));
        activation.setExpiresAt(Instant.now().plus(ACTIVATION_HOURS, ChronoUnit.HOURS));
        entityManager.persist(activation);

        mailService.envoyerActivation(account.getFullName(), account.getEmail(), token);
    }

    private String genererJeton() {
        byte[] aleatoire = new byte[32];
        RANDOM.nextBytes(aleatoire);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(aleatoire);
    }

    private AuthenticatedSession creerSession(Account account) {
        Instant maintenant = Instant.now();
        entityManager.createQuery("delete from AccountSession s where s.account.id = :accountId")
                .setParameter("accountId", account.getId())
                .executeUpdate();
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
