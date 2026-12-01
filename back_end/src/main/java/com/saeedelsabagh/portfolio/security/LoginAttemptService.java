package com.saeedelsabagh.portfolio.security;


import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LoginAttemptService {

    private static final int MAX_ATTEMPTS = 5;
    private static final long LOCK_TIME = 15 * 60 * 1000;

    private final Map<String, Integer> attempts = new ConcurrentHashMap<>();
    private final Map<String, Long> lockTimes = new ConcurrentHashMap<>();

    public boolean isBlocked(String email) {
        Long lockTime = lockTimes.get(email);

        if (lockTime == null) {
            return false;
        }

        if (System.currentTimeMillis() - lockTime >= LOCK_TIME) {
            resetAttempts(email);
            return false;
        }

        return true;
    }

    public void loginFailed(String email) {
        int count = attempts.merge(email, 1, Integer::sum);

        if (count >= MAX_ATTEMPTS) {
            lockTimes.put(email, System.currentTimeMillis());
        }
    }

    public void loginSucceeded(String email) {
        resetAttempts(email);
    }

    private void resetAttempts(String email) {
        attempts.remove(email);
        lockTimes.remove(email);
    }
}

