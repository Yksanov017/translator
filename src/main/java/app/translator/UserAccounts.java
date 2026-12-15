package app.translator;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
class UserAccounts {
    @Bean
    UserDetailsService userDetailsService(JdbcClient database) {
        return username -> database.sql("""
                        SELECT username, password_hash FROM app_users WHERE username = :username
                        """)
                .param("username", username)
                .query((result, row) -> User.withUsername(result.getString("username"))
                        .password(result.getString("password_hash"))
                        .roles("USER")
                        .build())
                .optional()
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }

    @Bean
    ApplicationRunner createDemoAccount(
            JdbcClient database,
            PasswordEncoder passwordEncoder,
            @Value("${app.demo.username}") String username,
            @Value("${app.demo.password}") String password) {
        return args -> {
            if (password.isEmpty()) {
                return;
            }

            database.sql("""
                            INSERT INTO app_users (username, password_hash)
                            VALUES (:username, :password_hash)
                            ON CONFLICT (username) DO NOTHING
                            """)
                    .param("username", username)
                    .param("password_hash", passwordEncoder.encode(password))
                    .update();
        };
    }
}
