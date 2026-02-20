package com.example.controller;

import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import java.util.List;

import com.example.entity.*;
import com.example.repository.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@CrossOrigin
public class CartController {

    private final CartItemRepository cartRepo;
    private final ProductRepository productRepo;
    private final UserRepository userRepo;

    @PostMapping("/add")
    public CartItem addToCart(@RequestParam String username,
                              @RequestParam Long productId,
                              @RequestParam int quantity) {

        User user = userRepo.findByUsername(username).orElseThrow();
        Product product = productRepo.findById(productId).orElseThrow();

        CartItem item = new CartItem();
        item.setUser(user);
        item.setProduct(product);
        item.setQuantity(quantity);

        return cartRepo.save(item);
    }

    @GetMapping("/{username}")
    public List<CartItem> getCart(@PathVariable String username) {
        User user = userRepo.findByUsername(username).orElseThrow();
        return cartRepo.findByUser(user);
    }
}
