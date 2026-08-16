package com.royalsuite.backend.controller;

import com.royalsuite.backend.entity.Rider;
import com.royalsuite.backend.repository.RiderRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
public class RiderController {

    @Autowired
    private RiderRepository riderRepository;

    // Admin endpoints to view all riders
    @GetMapping("/admin/riders")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Rider>> getAllRiders() {
        return ResponseEntity.ok(riderRepository.findAll());
    }

    // Admin endpoint to add a new rider
    @PostMapping("/admin/riders")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addRider(@Valid @RequestBody Rider rider) {
        if (rider.getName() == null || rider.getName().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Rider name is required.");
        }
        if (rider.getPhoneNumber() == null || rider.getPhoneNumber().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Rider phone number is required.");
        }
        rider.setIsActive(true);
        Rider savedRider = riderRepository.save(rider);
        return ResponseEntity.ok(savedRider);
    }

    // Admin endpoint to deactivate a rider
    @PatchMapping("/admin/riders/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deactivateRider(@PathVariable Long id) {
        Rider rider = riderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Rider not found with id: " + id));
        rider.setIsActive(false);
        Rider updatedRider = riderRepository.save(rider);
        return ResponseEntity.ok(updatedRider);
    }

    // Active riders endpoint for staff or admin dropdowns
    @GetMapping("/riders/active")
    @PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
    public ResponseEntity<List<Rider>> getActiveRiders() {
        return ResponseEntity.ok(riderRepository.findByIsActiveTrue());
    }
}
