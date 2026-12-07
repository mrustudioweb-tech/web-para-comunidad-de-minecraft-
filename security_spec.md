# Security Specification — Bastión Obsidiana

## 1. Data Invariants
1. **Default-Deny Catch-All**: Any path not explicitly matched is denied for both read and write.
2. **Admin Bootstrap & Verified Email**: `isAdmin()` requires `request.auth != null && request.auth.token.email_verified == true` and either an explicit `/admins/{uid}` document or the bootstrapped owner email (`maruanesyar@gmail.com`).
3. **Master Gate on Subcollections**: `/tournaments/{tournamentId}/registrations/{registrationId}` verifies `exists(/databases/$(database)/documents/tournaments/$(tournamentId))` and checks that the parent tournament status is not `'Finalizado'`.
4. **No Self-Assigned Roles**: In `/members/{memberId}`, non-admin users can only write their own `memberId == request.auth.uid` with `role == 'Vanguardia'` and cannot escalate to `'Comandante'` or `'Oficial'`.
5. **Strict PII Isolation**: Contact details (`discord`, `email`) are stored strictly in `/users/{userId}/private/{docId}` readable/writable only by `isOwner(userId) || isAdmin()`.
6. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` must equal `request.time`; `ownerUid` / `authorUid` / `tournamentId` are immutable on update.
7. **Strict Schema & Key Whitelisting**: Every create checks `hasAll(...) && hasOnly(...)`, and every update wraps `isValid[Entity](incoming())` and uses `affectedKeys().hasOnly(...)` per action.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Tournament Creation**: `POST /tournaments/t1` with `auth == null`.
2. **Spoofed Unverified Admin Email**: `PATCH /clanConfig/main` with `auth.token.email == 'maruanesyar@gmail.com'` and `email_verified: false`.
3. **Shadow Ghost Field Injection**: `POST /forumPosts/p1` adding `"isPinned": true` or `"isAdmin": true`.
4. **Author UID Spoofing**: `POST /forumPosts/p1` with `authorUid: "victim_uid"` while `auth.uid == "attacker_uid"`.
5. **Self-Role Escalation in Members**: `POST /members/attacker_uid` with `role: "Comandante"` by a non-admin user.
6. **Orphaned Registration**: `POST /tournaments/non_existent/registrations/r1` where parent tournament does not exist.
7. **Oversized ID Poisoning**: `POST /forumPosts/<150-char-id>` violating `isValidId(id)` (`<= 128` chars + regex).
8. **Invalid Minecraft IGN Regex**: `POST /tournaments/t1/registrations/r1` with `captainIgn: "bad name!@#"`.
9. **Client-Forged Timestamp**: `POST /forumPosts/p1` with `createdAt: Timestamp(2020-01-01)` instead of `request.time`.
10. **PII Snooping on Private User Info**: `GET /users/victim_uid/private/contact` by `auth.uid == "other_user"`.
11. **Non-Admin Rule/Mod Tampering**: `PATCH /mods/xray` changing `verdict` from `"Prohibido"` to `"Permitido"` by non-admin.
12. **Terminal State Bypass on Finalized Tournament**: Non-admin attempting `POST /tournaments/closed_tourney/registrations/r9` when parent `status == "Finalizado"`.
