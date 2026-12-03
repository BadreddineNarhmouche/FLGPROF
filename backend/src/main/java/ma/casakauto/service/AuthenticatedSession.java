package ma.casakauto.service;

import ma.casakauto.entity.Account;

public record AuthenticatedSession(String token, Account account) {
}
