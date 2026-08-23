package com.smartcareer.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartcareer.backend.entity.Student;
import com.smartcareer.backend.repository.StudentRepository;

@RestController
public class TestController {

    private final StudentRepository repository;

    public TestController(StudentRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/")
    public String home() {
        return "Smart Career Guidance Backend is Running!";
    }

    @GetMapping("/add-student")
    public String addStudent() {

        Student student = new Student();

        student.setName("Puja");
        student.setEmail("puja@gmail.com");
        student.setEducation("BSc Computer Science");
        student.setYear("Third Year");
        student.setInterests("Java, Web Development");

        repository.save(student);

        return "Student added successfully!";
    }
}