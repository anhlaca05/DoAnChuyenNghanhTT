package vn.sanvui.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SanVuiApplication {
    public static void main(String[] args) {
        SpringApplication.run(SanVuiApplication.class, args);
    }
}
