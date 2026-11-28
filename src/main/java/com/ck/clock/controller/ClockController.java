package com.ck.clock.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ClockController {

    @GetMapping("/")
    public String clock() {
        return "index";
    }

}