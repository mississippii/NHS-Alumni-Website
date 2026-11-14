package org.example.nhsbkend.controller;

import org.example.nhsbkend.entity.Counter;
import org.example.nhsbkend.repository.CounterRepository;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.regex.Pattern;

/**
 * Visitor count. The website posts once per browser per day (it remembers the day itself) and only reads on later
 * pages. Crawlers are skipped by User-Agent: Googlebot runs our JS but forgets localStorage, so it counted every page.
 * ponytail: anyone can post more or fake a UA; it's a footer number, not analytics.
 */
@RestController
@RequestMapping("/api/visits")
public class VisitController {

    static final String VISITS = "visits";
    static final Pattern BOT = Pattern.compile(
            "bot|crawl|spider|slurp|google|facebookexternalhit|headless|lighthouse|ptst|curl|wget|python|java/",
            Pattern.CASE_INSENSITIVE);

    private final CounterRepository counters;

    public VisitController(CounterRepository counters) {
        this.counters = counters;
    }

    @GetMapping
    public Map<String, Long> total() {
        return Map.of("total", counters.findById(VISITS).map(Counter::getTotal).orElse(0L));
    }

    @PostMapping
    @Transactional
    public Map<String, Long> visit(@RequestHeader(value = "User-Agent", required = false) String userAgent) {
        if (userAgent == null || BOT.matcher(userAgent).find()) return total();
        if (counters.bump(VISITS) == 0) counters.save(new Counter(VISITS, 1));
        return total();
    }
}
