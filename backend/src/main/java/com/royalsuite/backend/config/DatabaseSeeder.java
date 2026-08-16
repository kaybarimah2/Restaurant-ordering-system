package com.royalsuite.backend.config;

import com.royalsuite.backend.entity.Role;
import com.royalsuite.backend.entity.User;
import com.royalsuite.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Seed Admin User
        if (!userRepository.existsByUsername("admin")) {
            User admin = User.builder()
                    .username("admin")
                    .email("admin@royalsuite.com")
                    .password(passwordEncoder.encode("adminpassword"))
                    .role(Role.ADMIN)
                    .build();
            userRepository.save(admin);
            System.out.println("Admin user seeded successfully!");
        }

        // Seed Specific Admin User kaybarimah2
        if (!userRepository.existsByUsername("kaybarimah2")) {
            User admin2 = User.builder()
                    .username("kaybarimah2")
                    .email("kaybarimah2@gmail.com")
                    .password(passwordEncoder.encode("Presec@2022"))
                    .role(Role.ADMIN)
                    .build();
            userRepository.save(admin2);
            System.out.println("Admin user kaybarimah2 seeded successfully!");
        }

        // Seed Staff User
        if (!userRepository.existsByUsername("staff")) {
            User staff = User.builder()
                    .username("staff")
                    .email("staff@royalsuite.com")
                    .password(passwordEncoder.encode("staffpassword"))
                    .role(Role.STAFF)
                    .build();
            userRepository.save(staff);
            System.out.println("Staff user seeded successfully!");
        }

        // Seed Customer User
        if (!userRepository.existsByUsername("customer")) {
            User customer = User.builder()
                    .username("customer")
                    .email("customer@royalsuite.com")
                    .password(passwordEncoder.encode("customerpassword"))
                    .role(Role.CUSTOMER)
                    .build();
            userRepository.save(customer);
            System.out.println("Customer user seeded successfully!");
        }
    }
}
