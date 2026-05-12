package com.novasitebuilder.novasitebuilder.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardController {

    @GetMapping({
            "/",
            "/auth",
            "/dashboard",
            "/generator",
            "/editor/{projectId}",
            "/preview/{projectId}"
    })
    public String forwardSpaRoutes() {
        return "forward:/index.html";
    }
}
