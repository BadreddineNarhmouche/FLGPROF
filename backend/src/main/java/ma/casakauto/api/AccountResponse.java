package ma.casakauto.api;

import ma.casakauto.entity.Account;
import ma.casakauto.entity.AccountRole;

import java.util.UUID;

public record AccountResponse(UUID id, String nom, String email, AccountRole role, boolean active) {

    public static AccountResponse depuis(Account account) {
        return new AccountResponse(
                account.getId(),
                account.getFullName(),
                account.getEmail(),
                account.getRole(),
                account.getActivatedAt() != null
        );
    }
}
