package com.resumebuilder.controller;

import com.resumebuilder.model.ResumeData;
import jakarta.validation.Valid;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
public class ResumeController {
    
    @GetMapping("/")
    public String index(Model model) {
        model.addAttribute("resumeData", new ResumeData());
        return "index";
    }
    
    @PostMapping("/save")
    public String saveResume(@Valid @ModelAttribute ResumeData resumeData, 
                            BindingResult bindingResult, 
                            Model model,
                            RedirectAttributes redirectAttributes) {
        
        if (bindingResult.hasErrors()) {
            model.addAttribute("resumeData", resumeData);
            model.addAttribute("errors", bindingResult.getAllErrors());
            return "index";
        }
        
        redirectAttributes.addFlashAttribute("resumeData", resumeData);
        redirectAttributes.addFlashAttribute("success", "Resume saved successfully!");
        return "redirect:/preview";
    }
    
    @GetMapping("/preview")
    public String preview(Model model) {
        if (!model.containsAttribute("resumeData")) {
            return "redirect:/";
        }
        return "preview";
    }
}

